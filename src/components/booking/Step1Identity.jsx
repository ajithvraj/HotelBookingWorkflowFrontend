import React from 'react';
import { useBooking } from '../../context/BookingContext';
import { validateGuestIdentity } from '../../utils/validation';
import { registerCustomer } from '../../services/bookingService';
import { ArrowRight } from 'lucide-react';

export default function Step1Identity() {
  const { identity, setIdentity, identityErrors, setIdentityErrors, setCurrentStep } = useBooking();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setIdentity((prev) => ({ ...prev, [name]: value }));
    if (identityErrors[name]) {
      setIdentityErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleNext = async (e) => {
    e.preventDefault();
    const validation = validateGuestIdentity(identity);
    if (!validation.isValid) {
      setIdentityErrors(validation.errors);
      return;
    }
    setIdentityErrors({});

    // Register customer with backend /api/auth/register (non-blocking)
    registerCustomer(identity).catch((err) => console.warn('Customer registration notice:', err));

    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12 animate-fade-in">
      <div className="text-center mb-8">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
          Step 1 of 4
        </span>
        <h1 className="text-2xl font-bold text-slate-900">Guest Information</h1>
        <p className="text-slate-500 text-sm mt-1">
          Enter your contact details to begin your room reservation.
        </p>
      </div>

      <form onSubmit={handleNext} className="minimal-card p-6 sm:p-8 space-y-5">
        <div>
          <label className="minimal-label">
            Full Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="name"
            placeholder="John Doe"
            value={identity.name}
            onChange={handleChange}
            className={`minimal-input ${identityErrors.name ? 'border-red-500' : ''}`}
            required
          />
          {identityErrors.name && (
            <span className="text-xs text-red-500 mt-1 block">{identityErrors.name}</span>
          )}
        </div>

        <div>
          <label className="minimal-label">
            Email Address <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            name="email"
            placeholder="john@example.com"
            value={identity.email}
            onChange={handleChange}
            className={`minimal-input ${identityErrors.email ? 'border-red-500' : ''}`}
            required
          />
          {identityErrors.email && (
            <span className="text-xs text-red-500 mt-1 block">{identityErrors.email}</span>
          )}
        </div>

        <div>
          <label className="minimal-label">
            Phone Number <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            name="phone"
            placeholder="+1 (555) 000-0000"
            value={identity.phone}
            onChange={handleChange}
            className={`minimal-input ${identityErrors.phone ? 'border-red-500' : ''}`}
            required
          />
          {identityErrors.phone && (
            <span className="text-xs text-red-500 mt-1 block">{identityErrors.phone}</span>
          )}
        </div>

        <div className="pt-2">
          <button type="submit" className="btn-primary w-full py-2.5 text-sm">
            <span>Continue to Stay Dates</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
