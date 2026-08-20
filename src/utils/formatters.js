// Format currency to Indian Rupee (INR / ₹) format
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

// Calculate total nights between two YYYY-MM-DD date strings
export const calculateNights = (checkIn, checkOut) => {
  if (!checkIn || !checkOut) return 0;
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diffTime = end - start;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
};

// Format date string nicely (e.g., "Aug 24, 2026")
export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
};

// Generate a random booking reference code (e.g. "GHR-84920")
export const generateBookingRef = () => {
  const randomNum = Math.floor(10000 + Math.random() * 90000);
  return `GHR-${randomNum}`;
};

// Default date helper: today's date formatted YYYY-MM-DD
export const getTodayStr = () => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

// Default date helper: date N days from today formatted YYYY-MM-DD
export const getDateNDaysFromNowStr = (days = 2) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};
