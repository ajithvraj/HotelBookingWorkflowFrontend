import React, { createContext, useContext, useState } from 'react';
import { getTodayStr, getDateNDaysFromNowStr } from '../utils/formatters';
import { getAvailableRooms } from '../services/roomService';
import { createBooking, adminLogin, adminLogout } from '../services/bookingService';
import { getAdminToken, getAdminUser } from '../services/api';

const BookingContext = createContext();

export function BookingProvider({ children }) {
  // Navigation / View mode: 'customer' or 'admin'
  const [viewMode, setViewMode] = useState('customer');

  // Admin Authentication State
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => Boolean(getAdminToken()));
  const [adminUser, setAdminUser] = useState(() => getAdminUser());

  // Customer Step: 0 (Landing), 1 (Identity), 2 (Search), 3 (Room Selection), 4 (Summary), 5 (Success)
  const [currentStep, setCurrentStep] = useState(0);

  // Step 1: Guest Identity State
  const [identity, setIdentity] = useState({
    name: '',
    email: '',
    phone: '',
  });
  const [identityErrors, setIdentityErrors] = useState({});

  // Step 2: Search Parameters State
  const [searchParams, setSearchParams] = useState({
    checkInDate: getTodayStr(),
    checkOutDate: getDateNDaysFromNowStr(3),
    guests: 2,
  });
  const [searchErrors, setSearchErrors] = useState({});

  // Available Rooms State
  const [rooms, setRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [roomError, setRoomError] = useState(null);

  // Step 3 & 4: Selected Room & Booking Details
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [specialRequests, setSpecialRequests] = useState('');
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  // Step 5: Final Submission Result
  const [bookingResult, setBookingResult] = useState(null);

  // Notification Toast Banner
  const [notification, setNotification] = useState(null);

  const showNotification = (message, type = 'info', duration = 5000) => {
    setNotification({ message, type });
    if (duration > 0) {
      setTimeout(() => {
        setNotification(null);
      }, duration);
    }
  };

  // Helper to start booking from landing page
  const startBooking = () => {
    setCurrentStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Search rooms handler
  const executeRoomSearch = async (params = searchParams) => {
    setLoadingRooms(true);
    setRoomError(null);
    try {
      const data = await getAvailableRooms(params);
      setRooms(data);
    } catch (err) {
      setRoomError(err.message || 'Failed to search available rooms.');
      showNotification('Error fetching rooms. Using offline catalog.', 'warning');
    } finally {
      setLoadingRooms(false);
    }
  };

  // Submit booking handler (Step 4 -> 5)
  const submitFinalBooking = async () => {
    if (!selectedRoom) {
      setSubmitError('Please select a room before submitting.');
      return;
    }

    setSubmittingBooking(true);
    setSubmitError(null);

    const payload = {
      guestName: identity.name,
      guestEmail: identity.email,
      guestPhone: identity.phone,
      roomId: selectedRoom.id,
      roomName: selectedRoom.name || selectedRoom.roomType,
      checkInDate: searchParams.checkInDate,
      checkOutDate: searchParams.checkOutDate,
      numberOfGuests: searchParams.guests,
      specialRequests: specialRequests,
    };

    try {
      const result = await createBooking(payload);
      setBookingResult(result);
      setCurrentStep(5); // Advance to Success Screen
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(err.message || 'Failed to submit booking. Please try again.');
    } finally {
      setSubmittingBooking(false);
    }
  };

  // Admin Login Handler
  const handleAdminLogin = async (email, password) => {
    const result = await adminLogin(email, password);
    setIsAdminAuthenticated(true);
    setAdminUser(result.user || { email, role: 'Administrator' });
    showNotification('Authenticated as Administrator. Welcome back.', 'success');
    return result;
  };

  // Admin Logout Handler
  const handleAdminLogout = () => {
    adminLogout();
    setIsAdminAuthenticated(false);
    setAdminUser(null);
    showNotification('Logged out from Admin Portal.', 'info');
  };

  // Reset booking state for new reservation
  const resetBookingFlow = () => {
    setSelectedRoom(null);
    setSpecialRequests('');
    setBookingResult(null);
    setSubmitError(null);
    setCurrentStep(1); // Return to identity step or landing page
  };

  return (
    <BookingContext.Provider
      value={{
        viewMode,
        setViewMode,
        isAdminAuthenticated,
        setIsAdminAuthenticated,
        adminUser,
        handleAdminLogin,
        handleAdminLogout,
        currentStep,
        setCurrentStep,
        identity,
        setIdentity,
        identityErrors,
        setIdentityErrors,
        searchParams,
        setSearchParams,
        searchErrors,
        setSearchErrors,
        rooms,
        loadingRooms,
        roomError,
        executeRoomSearch,
        selectedRoom,
        setSelectedRoom,
        specialRequests,
        setSpecialRequests,
        submittingBooking,
        submitError,
        setSubmitError,
        bookingResult,
        submitFinalBooking,
        startBooking,
        resetBookingFlow,
        notification,
        setNotification,
        showNotification,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return context;
}
