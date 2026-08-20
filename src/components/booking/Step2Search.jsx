import React from 'react';
import { useBooking } from '../../context/BookingContext';
import { validateStayDates } from '../../utils/validation';
import { calculateNights } from '../../utils/formatters';
import { ArrowRight, ArrowLeft } from 'lucide-react';

export default function Step2Search() {
  const {
    searchParams,
    setSearchParams,
    searchErrors,
    setSearchErrors,
    setCurrentStep,
    executeRoomSearch,
    loadingRooms,
  } = useBooking();

  const handleDateChange = (e) => {
    const { name, value } = e.target;
    setSearchParams((prev) => ({ ...prev, [name]: value }));
    if (searchErrors[name]) {
      setSearchErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleGuestChange = (delta) => {
    setSearchParams((prev) => ({
      ...prev,
      guests: Math.max(1, Math.min(8, prev.guests + delta)),
    }));
  };

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    const validation = validateStayDates(searchParams.checkInDate, searchParams.checkOutDate);
    if (!validation.isValid) {
      setSearchErrors(validation.errors);
      return;
    }
    setSearchErrors({});

    await executeRoomSearch(searchParams);
    setCurrentStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const nights = calculateNights(searchParams.checkInDate, searchParams.checkOutDate);

  return (
    <div className="max-w-lg mx-auto px-4 py-12 animate-fade-in">
      <div className="text-center mb-8">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
          Step 2 of 4
        </span>
        <h1 className="text-2xl font-bold text-slate-900">Dates & Guest Count</h1>
        <p className="text-slate-500 text-sm mt-1">
          Select check-in and check-out dates to view available suites.
        </p>
      </div>

      <form onSubmit={handleSearchSubmit} className="minimal-card p-6 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="minimal-label">Check-In Date</label>
            <input
              type="date"
              name="checkInDate"
              value={searchParams.checkInDate}
              onChange={handleDateChange}
              className={`minimal-input ${searchErrors.checkIn ? 'border-red-500' : ''}`}
              required
            />
            {searchErrors.checkIn && (
              <span className="text-xs text-red-500 mt-1 block">{searchErrors.checkIn}</span>
            )}
          </div>

          <div>
            <label className="minimal-label">Check-Out Date</label>
            <input
              type="date"
              name="checkOutDate"
              value={searchParams.checkOutDate}
              onChange={handleDateChange}
              className={`minimal-input ${searchErrors.checkOut ? 'border-red-500' : ''}`}
              required
            />
            {searchErrors.checkOut && (
              <span className="text-xs text-red-500 mt-1 block">{searchErrors.checkOut}</span>
            )}
          </div>
        </div>

        {/* Nights indicator */}
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs flex justify-between items-center text-slate-700">
          <span>Duration: <strong className="text-slate-900">{nights} {nights === 1 ? 'Night' : 'Nights'}</strong></span>
          <span className="text-slate-500">{searchParams.checkInDate} → {searchParams.checkOutDate}</span>
        </div>

        {/* Guest selector */}
        <div>
          <label className="minimal-label">Number of Guests</label>
          <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg bg-white">
            <span className="text-sm text-slate-700 font-medium">Guests</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleGuestChange(-1)}
                className="w-7 h-7 rounded bg-slate-100 text-slate-700 font-bold flex items-center justify-center hover:bg-slate-200 cursor-pointer"
              >
                -
              </button>
              <span className="font-semibold text-slate-900 w-4 text-center">{searchParams.guests}</span>
              <button
                type="button"
                onClick={() => handleGuestChange(1)}
                className="w-7 h-7 rounded bg-slate-100 text-slate-700 font-bold flex items-center justify-center hover:bg-slate-200 cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setCurrentStep(1)}
            className="btn-secondary py-2.5 px-4 text-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <button
            type="submit"
            disabled={loadingRooms}
            className="btn-primary py-2.5 px-6 text-sm flex-1"
          >
            {loadingRooms ? (
              <span>Searching...</span>
            ) : (
              <>
                <span>Search Available Rooms</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
