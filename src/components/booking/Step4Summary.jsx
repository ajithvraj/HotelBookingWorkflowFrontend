import React from 'react';
import { useBooking } from '../../context/BookingContext';
import { formatCurrency, calculateNights } from '../../utils/formatters';
import NotificationBanner from '../common/NotificationBanner';
import { ArrowLeft, Send } from 'lucide-react';

export default function Step4Summary() {
  const {
    identity,
    searchParams,
    selectedRoom,
    specialRequests,
    setSpecialRequests,
    submittingBooking,
    submitError,
    setSubmitError,
    submitFinalBooking,
    setCurrentStep,
  } = useBooking();

  if (!selectedRoom) {
    return (
      <div className="max-w-md mx-auto py-12 text-center">
        <p className="text-slate-600 text-sm mb-4">No room selected. Please return to room selection.</p>
        <button onClick={() => setCurrentStep(3)} className="btn-primary text-xs">
          Select a Room
        </button>
      </div>
    );
  }

  const nights = calculateNights(searchParams.checkInDate, searchParams.checkOutDate);
  const roomSubtotal = (selectedRoom.pricePerNight || 0) * nights;
  const estimatedTaxes = Math.round(roomSubtotal * 0.12);
  const grandTotal = roomSubtotal + estimatedTaxes;

  const handleSubmit = (e) => {
    e.preventDefault();
    submitFinalBooking();
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-10 animate-fade-in">
      <div className="text-center mb-8">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
          Step 4 of 4
        </span>
        <h1 className="text-2xl font-bold text-slate-900">Confirm Reservation</h1>
        <p className="text-slate-500 text-sm mt-1">
          Review your reservation details before submitting.
        </p>
      </div>

      {submitError && (
        <NotificationBanner
          type="error"
          message={submitError}
          onClose={() => setSubmitError(null)}
        />
      )}

      <form onSubmit={handleSubmit} className="minimal-card p-6 space-y-6">
        {/* Guest info summary */}
        <div className="border-b border-slate-200 pb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">Guest Information</span>
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="text-xs text-slate-500 hover:text-slate-900 font-medium"
            >
              Edit
            </button>
          </div>
          <div className="text-xs space-y-1 text-slate-600">
            <div className="font-semibold text-slate-900 text-sm">{identity.name}</div>
            <div>{identity.email} • {identity.phone}</div>
          </div>
        </div>

        {/* Stay summary */}
        <div className="border-b border-slate-200 pb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">Suite & Dates</span>
            <button
              type="button"
              onClick={() => setCurrentStep(3)}
              className="text-xs text-slate-500 hover:text-slate-900 font-medium"
            >
              Edit
            </button>
          </div>
          <div className="text-xs space-y-1 text-slate-600">
            <div className="font-semibold text-slate-900 text-sm">{selectedRoom.name}</div>
            <div>{searchParams.checkInDate} to {searchParams.checkOutDate} ({nights} Nights, {searchParams.guests} Guests)</div>
          </div>
        </div>

        {/* Price Breakdown */}
        <div className="border-b border-slate-200 pb-4 space-y-2 text-xs text-slate-600">
          <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block mb-2">Price Breakdown</span>
          <div className="flex justify-between">
            <span>Room Subtotal ({formatCurrency(selectedRoom.pricePerNight)} × {nights} nights)</span>
            <span className="font-medium text-slate-900">{formatCurrency(roomSubtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Taxes & Fees (12%)</span>
            <span className="font-medium text-slate-900">{formatCurrency(estimatedTaxes)}</span>
          </div>
          <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-100">
            <span>Total Estimated</span>
            <span>{formatCurrency(grandTotal)}</span>
          </div>
        </div>

        {/* Special Requests */}
        <div>
          <label className="minimal-label">Special Requests (Optional)</label>
          <textarea
            rows="2"
            placeholder="e.g. Quiet room requested..."
            value={specialRequests}
            onChange={(e) => setSpecialRequests(e.target.value)}
            className="minimal-input text-xs"
          />
        </div>

        {/* Note */}
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs text-slate-600">
          <strong>Note:</strong> Your reservation status will be <code>Pending</code> until confirmed by admin review.
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => setCurrentStep(3)}
            className="btn-secondary py-2.5 px-4 text-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <button
            type="submit"
            disabled={submittingBooking}
            className="btn-primary py-2.5 px-6 text-sm flex-1"
          >
            {submittingBooking ? (
              <span>Submitting...</span>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Submit Booking Request</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
