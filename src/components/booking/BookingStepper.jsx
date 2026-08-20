import React from 'react';
import { useBooking } from '../../context/BookingContext';
import { Check } from 'lucide-react';

export default function BookingStepper() {
  const { currentStep, setCurrentStep } = useBooking();

  if (currentStep === 0) return null;

  const steps = [
    { number: 1, label: 'Identity' },
    { number: 2, label: 'Dates & Guests' },
    { number: 3, label: 'Rooms' },
    { number: 4, label: 'Summary' },
    { number: 5, label: 'Confirmation' },
  ];

  return (
    <div className="bg-white border-b border-slate-200 py-3">
      <div className="max-w-3xl mx-auto px-4">
        <div className="flex items-center justify-between">
          {steps.map((step) => {
            const isCompleted = currentStep > step.number;
            const isActive = currentStep === step.number;

            return (
              <button
                key={step.number}
                disabled={step.number >= currentStep || currentStep === 5}
                onClick={() => setCurrentStep(step.number)}
                className={`flex items-center gap-2 border-0 bg-transparent text-xs font-medium cursor-pointer transition-colors ${
                  step.number < currentStep ? 'hover:text-slate-900' : ''
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold transition-all ${
                    isActive
                      ? 'bg-slate-900 text-white'
                      : isCompleted
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-400 border border-slate-200'
                  }`}
                >
                  {isCompleted ? <Check className="w-3.5 h-3.5" /> : step.number}
                </div>
                <span
                  className={`hidden sm:inline ${
                    isActive
                      ? 'text-slate-900 font-semibold'
                      : isCompleted
                      ? 'text-slate-700'
                      : 'text-slate-400'
                  }`}
                >
                  {step.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
