import React, { useState, useEffect } from 'react';
import { getBookingByAccessLink, payViaLink, submitPreCheckIn } from '../../services/bookingService';
import { formatCurrency, formatDate, calculateNights } from '../../utils/formatters';
import Badge from '../common/Badge';
import NotificationBanner from '../common/NotificationBanner';
import {
  CreditCard,
  CheckCircle,
  Lock,
  ShieldCheck,
  Building2,
  Calendar,
  User,
  Phone,
  Mail,
  FileCheck2,
  ArrowRight,
  Sparkles,
  MapPin,
  AlertCircle,
  Clock,
} from 'lucide-react';      

export default function BookingAccessPay({ token, onComplete }) {
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [paying, setPaying] = useState(false);

  // Pre-check-in form state
  const [address, setAddress] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [submittingPreCheckIn, setSubmittingPreCheckIn] = useState(false);
  const [preCheckInErrors, setPreCheckInErrors] = useState({});

  useEffect(() => {
    async function loadBooking() {
      if (!token) {
        setLoading(false);
        setError('No access token provided in link. Please use the link sent to your email.');
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const data = await getBookingByAccessLink(token);
        setBooking(data);
        if (data?.address || data?.preCheckInData?.address) {
          setAddress(data.address || data.preCheckInData?.address || '');
        }
        if (data?.emergencyContact || data?.preCheckInData?.emergencyContact) {
          setEmergencyContact(data.emergencyContact || data.preCheckInData?.emergencyContact || '');
        }
      } catch (err) {
        if (err.status === 401 || err.status === 404) {
          setError('This booking access link is invalid or has expired. Please check your email or contact hotel support.');
        } else {
          setError(err.message || 'Unable to load booking details.');
        }
      } finally {
        setLoading(false);
      }
    }

    loadBooking();
  }, [token]);

  // Handle Mock Payment submission
  const handlePay = async (e) => {
    e.preventDefault();
    setPaying(true);
    setNotification(null);

    try {
      const res = await payViaLink(token, paymentMethod);
      
      // Update local state immediately so UI updates to Paid & unlocks pre-check-in
      setBooking((prev) => ({
        ...prev,
        paymentStatus: 'Paid',
        paymentMethod: res?.paymentMethod || paymentMethod,
      }));

      // Re-fetch latest booking state from backend in background to sync any other fields
      try {
        const fresh = await getBookingByAccessLink(token);
        if (fresh) {
          setBooking((prev) => ({
            ...prev,
            ...fresh,
            paymentStatus: 'Paid', // enforce Paid status
          }));
        }
      } catch (syncErr) {
        console.warn('Sync re-fetch notice:', syncErr);
      }

      setNotification({
        type: 'success',
        message: 'Payment of ' + formatCurrency(booking?.totalAmount || 1400) + ' processed successfully! Pre-check-in is now unlocked.',
      });
    } catch (err) {
      setNotification({
        type: 'error',
        message: err.message || 'Payment processing failed. Please try again.',
      });
    } finally {
      setPaying(false);
    }
  };

  // Handle Pre-check-in submission
  const handlePreCheckIn = async (e) => {
    e.preventDefault();
    const errs = {};
    const cleanAddress = address.trim();
    const cleanEmergencyContact = emergencyContact.trim();

    if (!cleanAddress) errs.address = 'Residential address is required.';
    if (!cleanEmergencyContact) errs.emergencyContact = 'Emergency contact person and phone are required.';

    if (Object.keys(errs).length > 0) {
      setPreCheckInErrors(errs);
      return;
    }
    setPreCheckInErrors({});
    setSubmittingPreCheckIn(true);
    setNotification(null);

    try {
      await submitPreCheckIn(token, cleanAddress, cleanEmergencyContact);

      // Optimistically update local booking state so UI immediately flips to Scenario C (Completed)
      setBooking((prev) => ({
        ...prev,
        preCheckInStatus: 'Completed',
        isPreCheckedIn: true,
        address: cleanAddress,
        emergencyContact: cleanEmergencyContact,
        preCheckInData: {
          address: cleanAddress,
          emergencyContact: cleanEmergencyContact,
        },
      }));

      // Background re-fetch from backend to sync fresh server state
      try {
        const fresh = await getBookingByAccessLink(token);
        if (fresh) {
          setBooking((prev) => ({
            ...prev,
            ...fresh,
            preCheckInStatus: 'Completed',
            isPreCheckedIn: true,
            address: cleanAddress || fresh.address,
            emergencyContact: cleanEmergencyContact || fresh.emergencyContact,
            preCheckInData: {
              address: cleanAddress || fresh.address,
              emergencyContact: cleanEmergencyContact || fresh.emergencyContact,
            },
          }));
        }
      } catch (syncErr) {
        console.warn('Sync re-fetch notice:', syncErr);
      }

      setNotification({
        type: 'success',
        message: 'Pre-check-in details submitted successfully! Your arrival is registered.',
      });
    } catch (err) {
      setNotification({
        type: 'error',
        message: err.message || 'Failed to submit pre-check-in information.',
      });
    } finally {
      setSubmittingPreCheckIn(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center">
        <div className="w-8 h-8 border-2 border-slate-900 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs text-slate-500 font-medium">Retrieving confirmed reservation details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto py-16 px-4 animate-fade-in">
        <div className="minimal-card p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Access Link Issue</h2>
          <p className="text-xs text-slate-600 leading-relaxed">{error}</p>
        </div>
      </div>
    );
  }

  const isPaid = Boolean(
    booking?.paymentStatus === 'Paid' ||
    booking?.paymentStatus === 'paid' ||
    booking?.paymentStatus === 3 ||
    booking?.paymentStatus === '3' ||
    booking?.isPaid === true ||
    String(booking?.paymentStatus || '').toLowerCase() === 'paid'
  );

  const isPreCheckInComplete = Boolean(
    booking?.preCheckInStatus === 'Completed' ||
    booking?.preCheckInStatus === 'completed' ||
    booking?.preCheckInStatus === 2 ||
    booking?.preCheckInStatus === '2' ||
    booking?.isPreCheckedIn === true ||
    String(booking?.preCheckInStatus || '').toLowerCase() === 'completed' ||
    Boolean(
      (booking?.address && booking?.emergencyContact) ||
      (booking?.preCheckInData?.address && booking?.preCheckInData?.emergencyContact)
    )
  );

  const nights = calculateNights(booking?.checkInDate, booking?.checkOutDate);

  return (
    <div className="max-w-3xl mx-auto py-10 px-4 animate-fade-in space-y-6">
      {/* Header Banner */}
      <div className="text-center">
        <div className="inline-flex items-center gap-1.5 text-xs text-slate-500 font-semibold uppercase tracking-wider bg-slate-100 px-3 py-1 rounded-full border border-slate-200 mb-2">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          <span>Guest Reservation Portal</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Manage Your Grand Horizon Stay
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-lg mx-auto">
          Complete your secure advance payment and submit pre-check-in details prior to arrival.
        </p>
      </div>

      {notification && (
        <NotificationBanner
          type={notification.type}
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}

      {/* Booking Summary Card */}
      {booking && (
        <div className="minimal-card p-6 border-slate-200/90 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <span className="text-[11px] font-semibold uppercase text-slate-400 block tracking-wider">
                Confirmed Reservation
              </span>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <span>{booking.roomName || 'Luxury Suite'}</span>
                <span className="text-xs font-mono font-normal text-slate-400">
                  (Ref: #{booking.bookingReference || booking.id})
                </span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge status={booking.status}>{booking.status}</Badge>
              <span
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${isPaid
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
              >
                Payment: {isPaid ? 'Paid' : 'Unpaid'}
              </span>
              <span
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${isPreCheckInComplete
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}
              >
                Pre-Check-In: {isPreCheckInComplete ? 'Completed' : 'Not Started'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div className="flex items-start gap-2.5">
              <User className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-slate-400 block font-medium">Guest</span>
                <span className="font-semibold text-slate-900 block">{booking.guestName}</span>
                <span className="text-slate-500 text-[11px] block">{booking.guestEmail}</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Calendar className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-slate-400 block font-medium">Dates & Duration</span>
                <span className="font-semibold text-slate-900 block">
                  {formatDate(booking.checkInDate)} → {formatDate(booking.checkOutDate)}
                </span>
                <span className="text-slate-500 text-[11px] block">
                  {nights || 1} {nights === 1 ? 'Night' : 'Nights'} • {booking.numberOfGuests || 2} Guests
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Building2 className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-slate-400 block font-medium">Room Assigned</span>
                <span className="font-semibold text-slate-900 block">
                  {booking.roomName || 'Deluxe Ocean Suite'}
                </span>
                <span className="text-slate-500 text-[11px] block">Room #{booking.roomId || 1}</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 sm:col-span-1">
              <CreditCard className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-slate-400 block font-medium">Total Amount</span>
                <span className="text-base font-bold text-slate-900 block">
                  {formatCurrency(booking.totalAmount || 1400)}
                </span>
                <span className="text-slate-500 text-[11px] block">Taxes & fees included</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stepper Progress for Magic Link Flow */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Stage 1: Payment */}
        <div
          className={`p-4 rounded-xl border transition-all ${isPaid
              ? 'bg-emerald-50/60 border-emerald-200'
              : 'bg-white border-slate-900/40 shadow-md ring-1 ring-slate-900/10'
            }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <CreditCard className={`w-4 h-4 ${isPaid ? 'text-emerald-600' : 'text-slate-900'}`} />
              Stage 1: Advance Payment
            </span>
            {isPaid ? (
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> Completed
              </span>
            ) : (
              <span className="text-[11px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Clock className="w-3 h-3" /> Required
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            {isPaid
              ? 'Your reservation payment has been verified. Pre-check-in is active.'
              : 'Payment must be settled before you can submit digital pre-check-in.'}
          </p>
        </div>

        {/* Stage 2: Pre-check-in */}
        <div
          className={`p-4 rounded-xl border transition-all ${isPreCheckInComplete
              ? 'bg-emerald-50/60 border-emerald-200'
              : isPaid
                ? 'bg-white border-slate-900/40 shadow-md ring-1 ring-slate-900/10'
                : 'bg-slate-50 border-slate-200 opacity-60'
            }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <FileCheck2
                className={`w-4 h-4 ${isPreCheckInComplete ? 'text-emerald-600' : 'text-slate-900'}`}
              />
              Stage 2: Pre-Check-In
            </span>
            {isPreCheckInComplete ? (
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> Completed
              </span>
            ) : isPaid ? (
              <span className="text-[11px] font-bold text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                <ArrowRight className="w-3 h-3" /> Ready
              </span>
            ) : (
              <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                <Lock className="w-3 h-3" /> Locked
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            {isPreCheckInComplete
              ? 'Pre-check-in submitted. Physical ID will be verified upon arrival.'
              : isPaid
                ? 'Unlocked: Provide your residential address and emergency contact.'
                : 'Locked: Available immediately after completing payment.'}
          </p>
        </div>
      </div>

      {/* Action Content Area */}

      {/* SCENARIO A: Unpaid -> Payment Form */}
      {!isPaid && (
        <div className="minimal-card p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-lg font-bold text-slate-900">Complete Payment</h3>
            <p className="text-xs text-slate-500 mt-1">
              Select your payment method to finalize your booking balance of{' '}
              <strong className="text-slate-900">{formatCurrency(booking?.totalAmount || 1400)}</strong>.
            </p>
          </div>

          <form onSubmit={handlePay} className="space-y-4">
            <div>
              <label className="minimal-label">Choose Payment Gateway / Method</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'Credit Card', title: 'Credit / Debit Card', desc: 'Visa, MasterCard, Amex' },
                  { id: 'UPI / Net Banking', title: 'UPI / Net Banking', desc: 'Instant QR / Bank wire' },
                  { id: 'Apple Pay', title: 'Apple / Google Pay', desc: 'Digital Wallets' },
                ].map((pm) => (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`p-3.5 rounded-xl text-left border cursor-pointer transition-all ${paymentMethod === pm.id
                        ? 'border-slate-900 bg-slate-900 text-white shadow-md'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                  >
                    <span className="font-bold text-xs block">{pm.title}</span>
                    <span
                      className={`text-[11px] block mt-0.5 ${paymentMethod === pm.id ? 'text-slate-300' : 'text-slate-400'
                        }`}
                    >
                      {pm.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-slate-600">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>256-Bit SSL Encrypted Payment</span>
              </div>
              <span className="font-bold text-slate-900">
                {formatCurrency(booking?.totalAmount || 1400)}
              </span>
            </div>

            <button
              type="submit"
              disabled={paying}
              className="btn-primary w-full py-3 rounded-xl text-sm font-semibold cursor-pointer flex items-center justify-center gap-2"
            >
              {paying ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Processing Payment...</span>
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4" />
                  <span>Pay Now ({formatCurrency(booking?.totalAmount || 1400)})</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* SCENARIO B: Paid & Pre-Check-in Not Complete -> Pre-Check-in Form */}
      {isPaid && !isPreCheckInComplete && (
        <div className="minimal-card p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2 text-indigo-600 text-xs font-semibold uppercase tracking-wider mb-1">
              <FileCheck2 className="w-4 h-4" />
              <span>Step 2 of 2: Arrival Details</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900">Guest Pre-Check-In Form</h3>
            <p className="text-xs text-slate-500 mt-1">
              Please submit your residential address and emergency contact details to speed up front desk registration upon arrival.
            </p>
          </div>

          <form onSubmit={handlePreCheckIn} className="space-y-4">
            <div>
              <label className="minimal-label">Residential Address</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. 742 Evergreen Terrace, Apt 4B, Springfield, IL 62704"
                  className={`minimal-input pl-10 text-xs py-2.5 ${preCheckInErrors.address ? 'border-red-500' : ''
                    }`}
                  required
                />
              </div>
              {preCheckInErrors.address && (
                <span className="text-xs text-red-500 mt-1 block">{preCheckInErrors.address}</span>
              )}
            </div>

            <div>
              <label className="minimal-label">Emergency Contact Name & Phone</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  placeholder="e.g. Sarah Sterling (+1 555-987-6543) - Spouse"
                  className={`minimal-input pl-10 text-xs ${preCheckInErrors.emergencyContact ? 'border-red-500' : ''
                    }`}
                  required
                />
              </div>
              {preCheckInErrors.emergencyContact && (
                <span className="text-xs text-red-500 mt-1 block">
                  {preCheckInErrors.emergencyContact}
                </span>
              )}
            </div>

            <div className="bg-indigo-50 p-3.5 rounded-xl border border-indigo-100 text-xs text-indigo-900 leading-relaxed">
              <strong>Note:</strong> Pre-check-in registers your arrival data ahead of time. Physical check-in and key handover take place at the hotel reception.
            </div>

            <button
              type="submit"
              disabled={submittingPreCheckIn}
              className="btn-primary w-full py-3 rounded-xl text-sm font-semibold cursor-pointer flex items-center justify-center gap-2"
            >
              {submittingPreCheckIn ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Submitting Pre-Check-In...</span>
                </>
              ) : (
                <>
                  <FileCheck2 className="w-4 h-4" />
                  <span>Submit Pre-Check-In Details</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* SCENARIO C: Both Paid & Pre-Check-in Completed -> Final Arrival Instructions */}
      {isPaid && isPreCheckInComplete && (
        <div className="minimal-card p-6 sm:p-8 space-y-6 animate-fade-in border-emerald-200">
          <div className="text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              You're All Set for Grand Horizon!
            </h3>
            <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
              Your advance payment has been received and your pre-check-in record is registered with our reception desk.
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 text-xs">
            <div className="font-bold text-slate-900 text-sm border-b border-slate-200 pb-2">
              Next Steps Upon Hotel Arrival:
            </div>
            <ul className="space-y-2 text-slate-600">
              <li className="flex items-start gap-2">
                <span className="font-bold text-slate-900 shrink-0">1.</span>
                <span>
                  Present your booking reference <strong>#{booking.bookingReference || booking.id}</strong> at the Front Desk.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-slate-900 shrink-0">2.</span>
                <span>
                  Provide a valid government ID (<strong>Aadhaar</strong>, <strong>Passport</strong>, or <strong>Driver's License</strong>) for digital scan verification.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-slate-900 shrink-0">3.</span>
                <span>
                  Our staff will complete your room key check-in and escort you to your{' '}
                  <strong>{booking.roomName}</strong>.
                </span>
              </li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <Mail className="w-4 h-4 text-slate-400" />
              Confirmation sent to {booking.guestEmail}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => window.print()}
                className="btn-secondary text-xs py-2 px-4 rounded-lg cursor-pointer"
              >
                Print Stay Voucher
              </button>
              {onComplete && (
                <button
                  type="button"
                  onClick={() => {
                    const url = new URL(window.location.href);
                    url.searchParams.delete('token');
                    window.history.pushState({}, '', url.pathname);
                    onComplete();
                  }}
                  className="bg-slate-900 text-white font-semibold text-xs py-2 px-4 rounded-lg cursor-pointer hover:bg-slate-800 transition-colors"
                >
                  Return to Homepage
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
