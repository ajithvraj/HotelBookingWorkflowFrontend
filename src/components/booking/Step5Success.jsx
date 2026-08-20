import React from 'react';
import { useBooking } from '../../context/BookingContext';
import Badge from '../common/Badge';
import { CheckCircle, ArrowRight } from 'lucide-react';

export default function Step5Success() {
  const { bookingResult, identity, selectedRoom, searchParams, resetBookingFlow } = useBooking();

  const refCode = bookingResult?.bookingReference || 'GHR-84920';

  return (
    <div className="max-w-lg mx-auto px-4 py-12 animate-fade-in">
      <div className="minimal-card p-8 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle className="w-8 h-8" />
        </div>

        <div>
          <div className="mb-2">
            <Badge status="Pending">Booking = Pending Admin Review</Badge>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Request Submitted!</h1>
          <p className="text-slate-500 text-sm mt-1">
            Thank you, <strong>{identity.name}</strong>. Your reservation reference is:
          </p>
        </div>

        <div className="bg-slate-900 text-white font-mono text-xl font-bold py-3 px-6 rounded-lg inline-block tracking-wider">
          {refCode}
        </div>

        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-left text-xs text-slate-600 space-y-2">
          <div className="font-bold text-slate-900 text-sm mb-1">What Happens Next?</div>
          <div>• <strong>Admin Review:</strong> Our team will review room availability for your dates ({searchParams.checkInDate} to {searchParams.checkOutDate}).</div>
          <div>• <strong>Email Confirmation:</strong> A confirmation & payment link will be sent to <strong>{identity.email}</strong> once approved.</div>
        </div>

        <div className="pt-2">
          <button onClick={resetBookingFlow} className="btn-primary w-full py-2.5 text-sm">
            <span>Make Another Reservation</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
