// Email regex check
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(String(email).toLowerCase());
};

// Basic Phone regex check (allows numbers, spaces, plus, hyphens)
export const isValidPhone = (phone) => {
  const phoneRegex = /^[\d\s\+\-\(\)]{7,20}$/;
  return phoneRegex.test(String(phone).trim());
};

// Validate Step 1 Guest Identity
export const validateGuestIdentity = ({ name, email, phone }) => {
  const errors = {};

  if (!name || name.trim().length < 2) {
    errors.name = 'Full name is required (at least 2 characters)';
  }

  if (!email || !isValidEmail(email)) {
    errors.email = 'Please enter a valid email address';
  }

  if (!phone || !isValidPhone(phone)) {
    errors.phone = 'Please enter a valid contact phone number';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

// Validate Step 2 Stay Dates
export const validateStayDates = (checkIn, checkOut) => {
  const errors = {};
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (!checkIn) {
    errors.checkIn = 'Check-in date is required';
  } else {
    const cIn = new Date(checkIn);
    if (cIn < today) {
      errors.checkIn = 'Check-in date cannot be in the past';
    }
  }

  if (!checkOut) {
    errors.checkOut = 'Check-out date is required';
  } else if (checkIn) {
    const cIn = new Date(checkIn);
    const cOut = new Date(checkOut);
    if (cOut <= cIn) {
      errors.checkOut = 'Check-out date must be after check-in date';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
