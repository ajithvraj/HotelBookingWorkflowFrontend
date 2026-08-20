import React, { useState } from 'react';
import { BookingProvider, useBooking } from './context/BookingContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HeroBanner from './components/home/HeroBanner';
import Highlights from './components/home/Highlights';
import BookingStepper from './components/booking/BookingStepper';
import Step1Identity from './components/booking/Step1Identity';
import Step2Search from './components/booking/Step2Search';
import Step3RoomSelection from './components/booking/Step3RoomSelection';
import Step4Summary from './components/booking/Step4Summary';
import Step5Success from './components/booking/Step5Success';
import BookingAccessPay from './components/booking/BookingAccessPay';
import AdminLogin from './components/admin/AdminLogin';
import AdminDashboard from './components/admin/AdminDashboard';
import NotificationBanner from './components/common/NotificationBanner';

function MainContent() {
  const {
    viewMode,
    currentStep,
    notification,
    setNotification,
    isAdminAuthenticated,
  } = useBooking();
  const [accessToken, setAccessToken] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('token');
  });

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F8FAFC]">
      {/* Navbar Header */}
      <Navbar />

      {/* Global Notification Banner */}
      {notification && (
        <div className="max-w-5xl mx-auto px-4 w-full pt-4">
          <NotificationBanner
            type={notification.type}
            message={notification.message}
            onClose={() => setNotification(null)}
          />
        </div>
      )}

      {/* Main Body Switcher */}
      <main className="flex-1">
        {accessToken ? (
          <BookingAccessPay token={accessToken} onComplete={() => setAccessToken(null)} />
        ) : viewMode === 'admin' ? (
          isAdminAuthenticated ? (
            <AdminDashboard />
          ) : (
            <AdminLogin />
          )
        ) : (
          <>
            {/* Stepper indicator active for steps 1-5 */}
            <BookingStepper />

            {/* Step Switcher */}
            {currentStep === 0 && (
              <>
                <HeroBanner />
                <Highlights />
              </>
            )}

            {currentStep === 1 && <Step1Identity />}
            {currentStep === 2 && <Step2Search />}
            {currentStep === 3 && <Step3RoomSelection />}
            {currentStep === 4 && <Step4Summary />}
            {currentStep === 5 && <Step5Success />}
          </>
        )}
      </main>

      {/* Footer */}
      {viewMode === 'customer' && !accessToken && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <BookingProvider>
      <MainContent />
    </BookingProvider>
  );
}
