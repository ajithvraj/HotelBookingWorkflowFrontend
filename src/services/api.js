// Base API Configuration matching backend origin
export const API_BASE = import.meta.env.VITE_API_BASE || '';

// Token storage keys
export const ADMIN_TOKEN_KEY = 'ghr_admin_token';
export const ADMIN_USER_KEY = 'ghr_admin_user';

export function getAdminToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setAdminToken(token) {
  if (token) {
    localStorage.setItem(ADMIN_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
  }
}

export function getAdminUser() {
  try {
    const raw = localStorage.getItem(ADMIN_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setAdminUser(user) {
  if (user) {
    localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(ADMIN_USER_KEY);
  }
}

/**
 * Universal JSON response parser
 */
async function parseResponseBody(response) {
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }
  const text = await response.text();
  return text ? { message: text } : null;
}

/**
 * Generic fetch wrapper aligned with OpenAPI 3.0 ASP.NET Core contracts
 * Supports direct backend call and automatic fallback to Vite proxy if dev certificate is untrusted
 */
export async function apiRequest(endpoint, options = {}) {
  const primaryUrl = API_BASE ? `${API_BASE}${endpoint}` : endpoint;
  
  const headers = {
    Accept: 'application/json',
    ...options.headers,
  };

  // If not sending FormData and Content-Type isn't already set, default to application/json
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  // Add Bearer JWT if available
  const token = getAdminToken();
  if (token && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(primaryUrl, config);
    const data = await parseResponseBody(response);

    if (!response.ok) {
      const errMsg =
        (data && (data.message || data.title || data.error || data.detail)) ||
        `HTTP Error ${response.status}`;
      const error = new Error(errMsg);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (err) {
    // If direct call to https://localhost:7002 had SSL or network fetch issue, retry automatically via Vite proxy (/api/...)
    if (API_BASE && (err.name === 'TypeError' || err.message?.includes('Fetch'))) {
      try {
        console.warn(`Direct fetch to ${primaryUrl} failed, attempting via local Vite proxy: ${endpoint}`);
        const proxyResponse = await fetch(endpoint, config);
        const proxyData = await parseResponseBody(proxyResponse);

        if (!proxyResponse.ok) {
          const errMsg =
            (proxyData && (proxyData.message || proxyData.title || proxyData.error)) ||
            `HTTP Error ${proxyResponse.status}`;
          const proxyError = new Error(errMsg);
          proxyError.status = proxyResponse.status;
          proxyError.data = proxyData;
          throw proxyError;
        }

        return proxyData;
      } catch (retryErr) {
        console.error('Vite proxy retry failed:', retryErr.message);
        throw retryErr;
      }
    }
    throw err;
  }
}
