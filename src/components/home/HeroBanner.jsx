import React from 'react';
import { useBooking } from '../../context/BookingContext';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

export default function HeroBanner() {
  const { startBooking } = useBooking();

  return (
    <div className="bg-slate-900 text-white py-16 sm:py-24 border-b border-slate-800">
      <div className="max-w-4xl mx-auto px-4 text-center">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 bg-slate-800 px-3 py-1 rounded-full border border-slate-700 inline-block mb-4">
          Luxury Oceanfront Stay
        </span>

        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white mb-4 leading-tight">
          Grand Horizon Hotel & Suites
        </h1>

        <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto mb-8 font-normal leading-relaxed">
          Capture identity once upfront, browse available room suites, and submit your reservation request directly for admin review.
        </p>

        <div>
          <button
            onClick={startBooking}
            className="bg-white text-slate-900 font-semibold px-6 py-3 rounded-lg hover:bg-slate-100 transition-colors inline-flex items-center gap-2 text-sm shadow-md cursor-pointer"
          >
            <span>Book Your Stay</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto mt-12 pt-8 border-t border-slate-800 text-xs text-slate-400">
          <div className="flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Upfront Identity Capture</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Real-time Room Search</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Direct Admin Approval</span>
          </div>
        </div>
      </div>
    </div>
  );
}
