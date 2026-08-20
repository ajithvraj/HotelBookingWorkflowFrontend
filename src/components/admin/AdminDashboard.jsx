import React, { useState, useEffect } from 'react';
import { useBooking } from '../../context/BookingContext';
import {
  getAdminBookings,
  confirmAdminBooking,
  rejectAdminBooking,
  uploadAdminCheckInDocument,
  verifyAdminCheckInDocument,
  checkInAdminBooking,
  checkoutAdminBooking,
  getAdminDashboardSummary,
  updateCachedBooking,
} from '../../services/bookingService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import Badge from '../common/Badge';
import NotificationBanner from '../common/NotificationBanner';
import Modal from '../common/Modal';
import {
  Shield,
  Check,
  X,
  RefreshCw,
  Search,
  LogOut,
  UserCheck,
  FileText,
  Upload,
  CheckCircle2,
  Clock,
  CreditCard,
  Phone,
  Mail,
  FileCheck,
  ExternalLink,
  Copy,
} from 'lucide-react';

const isBookingPaid = (b) =>
  Boolean(
    b?.paymentStatus === 'Paid' ||
    b?.paymentStatus === 'paid' ||
    b?.paymentStatus === 3 ||
    b?.paymentStatus === '3' ||
    b?.isPaid === true ||
    String(b?.paymentStatus || '').toLowerCase() === 'paid'
  );

const isBookingPreCheckedIn = (b) => {
  if (!b) return false;
  const rawPre = b.preCheckInStatus ?? b.PreCheckInStatus;
  return Boolean(
    rawPre === 'Completed' ||
    rawPre === 'completed' ||
    rawPre === 2 ||
    rawPre === '2' ||
    b.isPreCheckedIn === true ||
    Boolean(b.address && b.emergencyContact) ||
    Boolean(b.preCheckInData && b.preCheckInData.address)
  );
};

export default function AdminDashboard() {
  const { adminUser, handleAdminLogout } = useBooking();

  const [bookings, setBookings] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [actionMessage, setActionMessage] = useState(null);

  // Active Booking Modal State for Detailed Review / Check-in
  const [selectedBooking, setSelectedBooking] = useState(null);

  // Document upload state
  const [documentType, setDocumentType] = useState('Aadhaar');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [verifyingDoc, setVerifyingDoc] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const [bookingsData, summaryData] = await Promise.all([
        getAdminBookings(),
        getAdminDashboardSummary(),
      ]);
      setBookings(bookingsData);
      setSummary(summaryData);
    } catch (err) {
      if (err.status === 401) {
        handleAdminLogout();
        return;
      }
      console.error('Failed to load admin bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync selectedBooking with updated state in bookings array and storage
  const updateLocalBooking = (updatedObj) => {
    if (updatedObj?.id) {
      updateCachedBooking(updatedObj.id, updatedObj);
    }
    setBookings((prev) =>
      prev.map((b) => (b.id === updatedObj.id ? { ...b, ...updatedObj } : b))
    );
    if (selectedBooking && selectedBooking.id === updatedObj.id) {
      setSelectedBooking((prev) => ({ ...prev, ...updatedObj }));
    }
  };

  // 1. Confirm Booking (Pending -> Confirmed, generates magic link)
  const handleConfirm = async (id) => {
    try {
      const res = await confirmAdminBooking(id);
      const token = res.accessToken || `token-${id}`;
      updateLocalBooking({
        id,
        status: 'Confirmed',
        accessToken: token,
        magicLink: res.magicLink || `${window.location.origin}/booking/access?token=${token}`,
      });
      setActionMessage({
        type: 'success',
        text: `Booking #${id} confirmed! Confirmation email & magic link generated.`,
      });
      setTimeout(() => setActionMessage(null), 4000);
    } catch (err) {
      if (err.status === 401) return handleAdminLogout();
      setActionMessage({ type: 'error', text: `Confirmation failed: ${err.message}` });
    }
  };

  // 2. Reject Booking (Pending -> Cancelled)
  const handleReject = async (id) => {
    try {
      await rejectAdminBooking(id);
      updateLocalBooking({ id, status: 'Cancelled' });
      setActionMessage({
        type: 'success',
        text: `Booking #${id} rejected and cancelled.`,
      });
      setTimeout(() => setActionMessage(null), 4000);
    } catch (err) {
      if (err.status === 401) return handleAdminLogout();
      setActionMessage({ type: 'error', text: `Rejection failed: ${err.message}` });
    }
  };

  // 3. Upload ID Document (Aadhaar, Passport, DrivingLicense) -> Document = Pending
  const handleUploadDocument = async (e) => {
    e.preventDefault();
    if (!selectedBooking) return;

    setUploadingDoc(true);
    try {
      const res = await uploadAdminCheckInDocument(
        selectedBooking.id,
        documentType,
        selectedFile
      );
      const realDocId = res?.documentId ?? res?.data?.documentId ?? res?.id ?? null;
      updateLocalBooking({
        id: selectedBooking.id,
        documentStatus: 'Pending',
        documentType: documentType,
        documentId: realDocId,
        documentFileName: selectedFile ? selectedFile.name : 'id_scan.pdf',
      });
      setActionMessage({
        type: 'success',
        text: `ID document (${documentType}) uploaded for Booking #${selectedBooking.id}. Status: Pending Verification.`,
      });
      setSelectedFile(null);
    } catch (err) {
      if (err.status === 401) return handleAdminLogout();
      setActionMessage({ type: 'error', text: `Upload failed: ${err.message}` });
    } finally {
      setUploadingDoc(false);
    }
  };

  // 4. Verify ID Document -> Document = Verified (Does NOT check in guest automatically)
  const handleVerifyDocument = async () => {
    if (!selectedBooking) return;
    setVerifyingDoc(true);
    try {
      const docId = selectedBooking.documentId;
      await verifyAdminCheckInDocument(selectedBooking.id, docId);
      updateLocalBooking({
        id: selectedBooking.id,
        documentStatus: 'Verified',
      });
      setActionMessage({
        type: 'success',
        text: `Document ${docId ? `ID #${docId}` : ''} verified for Booking #${selectedBooking.id}. Ready for manual Check-In.`,
      });
    } catch (err) {
      if (err.status === 401) return handleAdminLogout();
      setActionMessage({ type: 'error', text: `Verification failed: ${err.message}` });
    } finally {
      setVerifyingDoc(false);
    }
  };

  // 5. Manual Check In Guest -> Booking = CheckedIn
  const handleCheckInGuest = async () => {
    if (!selectedBooking) return;
    setCheckingIn(true);
    try {
      await checkInAdminBooking(selectedBooking.id);
      updateLocalBooking({
        id: selectedBooking.id,
        status: 'CheckedIn',
      });
      setActionMessage({
        type: 'success',
        text: `Guest successfully Checked In for Booking #${selectedBooking.id}! Room key released.`,
      });
      setTimeout(() => setSelectedBooking(null), 1500);
    } catch (err) {
      if (err.status === 401) return handleAdminLogout();
      setActionMessage({ type: 'error', text: `Check-In failed: ${err.message}` });
    } finally {
      setCheckingIn(false);
    }
  };

  // 6. Manual Check Out -> Booking = CheckedOut
  const handleCheckOutGuest = async (id) => {
    setCheckingOut(true);
    try {
      await checkoutAdminBooking(id);
      updateLocalBooking({
        id,
        status: 'CheckedOut',
      });
      setActionMessage({
        type: 'success',
        text: `Booking #${id} successfully Checked Out. Stay completed.`,
      });
      if (selectedBooking && selectedBooking.id === id) {
        setTimeout(() => setSelectedBooking(null), 1500);
      }
    } catch (err) {
      if (err.status === 401) return handleAdminLogout();
      setActionMessage({ type: 'error', text: `Checkout failed: ${err.message}` });
    } finally {
      setCheckingOut(false);
    }
  };

  const copyMagicLink = (token) => {
    const link = `${window.location.origin}/booking/access?token=${token}`;
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const filteredBookings = bookings
    .filter((b) => {
      const matchesStatus =
        filterStatus === 'All' || b.status?.toLowerCase() === filterStatus.toLowerCase();
      const search = searchTerm.toLowerCase();
      const matchesSearch =
        !searchTerm ||
        (b.guestName && b.guestName.toLowerCase().includes(search)) ||
        (b.guestEmail && b.guestEmail.toLowerCase().includes(search)) ||
        (b.bookingReference && b.bookingReference.toLowerCase().includes(search)) ||
        (b.id && String(b.id).includes(search));
      return matchesStatus && matchesSearch;
    })
    .sort((a, b) => {
      if (b.createdAt && a.createdAt) {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      return (b.id || 0) - (a.id || 0);
    });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4 sm:px-6 animate-fade-in space-y-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Operational Header */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase bg-indigo-950/90 text-indigo-300 border border-indigo-700/60 px-2.5 py-1 rounded-md">
                <Shield className="w-3.5 h-3.5 text-indigo-400" />
                Hotel Operations Control Center
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-700/40">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Session
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Front Desk & Reservation Control
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Logged in as <strong className="text-slate-200">{adminUser?.email || 'admin@grandhorizon.com'}</strong>
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-stretch sm:self-auto justify-end">
            <button
              onClick={fetchBookings}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs py-2 px-3.5 rounded-lg font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-400' : ''}`} />
              <span>Refresh Data</span>
            </button>

            <button
              onClick={handleAdminLogout}
              className="bg-red-950/50 hover:bg-red-900/80 text-red-300 border border-red-800/60 text-xs py-2 px-3.5 rounded-lg font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Sign out of operations panel"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        </div>

        {actionMessage && (
          <NotificationBanner
            type={actionMessage.type}
            message={actionMessage.text}
            onClose={() => setActionMessage(null)}
          />
        )}

        {/* Real Summary Metrics calculated from active inquiries */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 block">
              Pending Review
            </span>
            <span className="text-2xl font-bold text-white mt-1 block">
              {bookings.filter((b) => b.status === 'Pending').length}
            </span>
            <span className="text-[11px] text-slate-400 mt-1 block">Requires admin action</span>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400 block">
              Confirmed Stays
            </span>
            <span className="text-2xl font-bold text-white mt-1 block">
              {bookings.filter((b) => b.status === 'Confirmed').length}
            </span>
            <span className="text-[11px] text-slate-400 mt-1 block">Awaiting guest arrival</span>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block">
              Checked-In Guests
            </span>
            <span className="text-2xl font-bold text-white mt-1 block">
              {bookings.filter((b) => b.status === 'CheckedIn').length}
            </span>
            <span className="text-[11px] text-slate-400 mt-1 block">Currently in residence</span>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Confirmed Value
            </span>
            <span className="text-2xl font-bold text-white mt-1 block">
              {formatCurrency(
                bookings
                  .filter((b) => b.status === 'Confirmed' || b.status === 'CheckedIn' || b.status === 'CheckedOut')
                  .reduce((sum, b) => sum + (Number(b.totalAmount) || 0), 0)
              )}
            </span>
            <span className="text-[11px] text-slate-400 mt-1 block">Total reservation revenue</span>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by ID, guest name, email, ref..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-white rounded-lg pl-10 pr-4 py-2 text-xs focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap w-full md:w-auto">
            {['All', 'Pending', 'Confirmed', 'CheckedIn', 'CheckedOut', 'Cancelled'].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${filterStatus === st
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-750 hover:text-slate-200'
                  }`}
              >
                {st === 'CheckedIn' ? 'Checked In' : st === 'CheckedOut' ? 'Checked Out' : st}
              </button>
            ))}
          </div>
        </div>

        {/* Bookings Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
          {loading ? (
            <div className="py-16 text-center text-xs text-slate-400 flex flex-col items-center justify-center gap-2">
              <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              <span>Fetching operational records...</span>
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-400">
              No reservation records matching filter criteria.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800 text-[11px]">
                  <tr>
                    <th className="p-3.5">ID / Ref</th>
                    <th className="p-3.5">Guest Info</th>
                    <th className="p-3.5">Stay & Room</th>
                    <th className="p-3.5">Booking</th>
                    <th className="p-3.5">Payment</th>
                    <th className="p-3.5">Pre-Check-In</th>
                    <th className="p-3.5">ID Document</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredBookings.map((b) => (
                    <tr key={b.id || b.bookingReference} className="hover:bg-slate-800/50 transition-colors">
                      <td className="p-3.5">
                        <span className="font-mono font-bold text-white block">#{b.id}</span>
                        <span className="text-[10px] font-mono text-slate-400 block">
                          {b.bookingReference || `GHR-${b.id}`}
                        </span>
                      </td>

                      <td className="p-3.5">
                        <div className="font-semibold text-white">{b.guestName}</div>
                        <div className="text-slate-400 text-[11px]">{b.guestEmail}</div>
                        <div className="text-slate-400 text-[11px]">{b.guestPhone}</div>
                      </td>

                      <td className="p-3.5">
                        <div className="font-medium text-slate-200">{b.roomName || `Room #${b.roomId}`}</div>
                        <div className="text-slate-400 text-[11px]">
                          {formatDate(b.checkInDate)} → {formatDate(b.checkOutDate)}
                        </div>
                        <div className="text-slate-300 font-bold mt-0.5">
                          {formatCurrency(b.totalAmount || 700)}
                        </div>
                      </td>

                      <td className="p-3.5">
                        <Badge status={b.status}>{b.status}</Badge>
                      </td>

                      <td className="p-3.5">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${isBookingPaid(b)
                            ? 'bg-emerald-950/70 text-emerald-300 border-emerald-700/50'
                            : 'bg-amber-950/70 text-amber-300 border-amber-700/50'
                            }`}
                        >
                          <CreditCard className="w-3 h-3" />
                          {isBookingPaid(b) ? 'Paid' : 'Unpaid'}
                        </span>
                      </td>

                      <td className="p-3.5">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${isBookingPreCheckedIn(b)
                            ? 'bg-indigo-950/70 text-indigo-300 border-indigo-700/50'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                            }`}
                        >
                          <FileCheck className="w-3 h-3" />
                          {isBookingPreCheckedIn(b) ? 'Completed' : 'Not Started'}
                        </span>
                      </td>

                      <td className="p-3.5">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${b.documentStatus === 'Verified'
                            ? 'bg-emerald-950/70 text-emerald-300 border-emerald-700/50'
                            : b.documentStatus === 'Pending'
                              ? 'bg-amber-950/70 text-amber-300 border-amber-700/50'
                              : 'bg-slate-800 text-slate-400 border-slate-700'
                            }`}
                        >
                          <FileText className="w-3 h-3" />
                          {b.documentStatus || 'None'}
                        </span>
                      </td>

                      <td className="p-3.5 text-right">
                        {b.status === 'Pending' ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleConfirm(b.id)}
                              className="bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 rounded font-semibold text-[11px] flex items-center gap-1 cursor-pointer transition-colors shadow"
                              title="Confirm reservation and generate customer magic link"
                            >
                              <Check className="w-3 h-3" /> Confirm
                            </button>
                            <button
                              onClick={() => handleReject(b.id)}
                              className="bg-red-600 hover:bg-red-500 text-white px-2.5 py-1 rounded font-semibold text-[11px] flex items-center gap-1 cursor-pointer transition-colors shadow"
                              title="Reject reservation"
                            >
                              <X className="w-3 h-3" /> Reject
                            </button>
                          </div>
                        ) : b.status === 'Confirmed' ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setSelectedBooking(b)}
                              className="bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1 rounded font-semibold text-[11px] flex items-center gap-1 cursor-pointer transition-colors shadow"
                              title="Process arrival, ID verification, and check in"
                            >
                              <UserCheck className="w-3 h-3" /> Check-In / ID
                            </button>
                          </div>
                        ) : b.status === 'CheckedIn' ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setSelectedBooking(b)}
                              className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-2 py-1 rounded text-[11px] cursor-pointer mr-1"
                              title="View stay details"
                            >
                              View
                            </button>
                            <button
                              onClick={() => handleCheckOutGuest(b.id)}
                              disabled={checkingOut}
                              className="bg-amber-600 hover:bg-amber-500 text-white px-2.5 py-1 rounded font-semibold text-[11px] flex items-center gap-1 cursor-pointer transition-colors shadow"
                              title="Check out guest"
                            >
                              <LogOut className="w-3 h-3" /> Check Out
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setSelectedBooking(b)}
                            className="text-slate-400 hover:text-slate-200 text-[11px] underline cursor-pointer"
                          >
                            View Record
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* DETAILED BOOKING MODAL (ID Upload, Verification & Manual Check-In Workflow) */}
      {selectedBooking && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedBooking(null)}
          title={`Reservation Operations • Booking #${selectedBooking.id}`}
          dark={true}
        >
          <div className="space-y-5 text-slate-200 text-xs">
            {/* Top Guest & Reservation Summary */}
            <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-base font-bold text-white">{selectedBooking.guestName}</h4>
                  <div className="text-slate-400 flex items-center gap-3 mt-1">
                    <span className="flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-slate-500" /> {selectedBooking.guestEmail}
                    </span>
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-slate-500" /> {selectedBooking.guestPhone}
                    </span>
                  </div>
                </div>

                <Badge status={selectedBooking.status}>{selectedBooking.status}</Badge>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-800 text-[11px]">
                <div>
                  <span className="text-slate-500 block">Room</span>
                  <span className="font-semibold text-white">{selectedBooking.roomName}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Stay Dates</span>
                  <span className="font-semibold text-white">
                    {formatDate(selectedBooking.checkInDate)} → {formatDate(selectedBooking.checkOutDate)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Payment</span>
                  <span
                    className={`font-bold ${isBookingPaid(selectedBooking) ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                  >
                    {isBookingPaid(selectedBooking) ? 'Paid' : 'Unpaid'} ({formatCurrency(selectedBooking.totalAmount || 1400)})
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Pre-Check-In</span>
                  <span
                    className={`font-semibold ${isBookingPreCheckedIn(selectedBooking)
                      ? 'text-indigo-400'
                      : 'text-slate-400'
                      }`}
                  >
                    {isBookingPreCheckedIn(selectedBooking) ? 'Completed ✓' : 'Not Started'}
                  </span>
                </div>
              </div>

              {/* Pre-Check-in details if completed */}
              {(selectedBooking.address || selectedBooking.emergencyContact || selectedBooking.preCheckInData?.address) && (
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] space-y-1">
                  <div className="font-bold text-indigo-300 flex items-center gap-1.5">
                    <FileCheck className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Submitted Pre-Check-In Details:</span>
                  </div>
                  <div className="text-slate-300">
                    <span className="text-slate-500 font-semibold">Residential Address:</span>{' '}
                    {selectedBooking.address || selectedBooking.preCheckInData?.address}
                  </div>
                  <div className="text-slate-300">
                    <span className="text-slate-500 font-semibold">Emergency Contact:</span>{' '}
                    {selectedBooking.emergencyContact || selectedBooking.preCheckInData?.emergencyContact}
                  </div>
                </div>
              )}

              {/* Customer Magic Link Helper */}
              {selectedBooking.accessToken && (
                <div className="bg-indigo-950/40 p-2.5 rounded-lg border border-indigo-900/60 flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1.5 text-indigo-300">
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Customer Magic Link Access:</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyMagicLink(selectedBooking.accessToken)}
                    className="bg-indigo-900 hover:bg-indigo-800 text-indigo-100 px-2 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    {copiedLink ? 'Copied URL!' : 'Copy Magic Link'}
                  </button>
                </div>
              )}
            </div>

            {/* STAGE: ID DOCUMENT UPLOAD & VERIFICATION */}
            {selectedBooking.status === 'Confirmed' && (
              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                  <span className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-indigo-400" />
                    Step 1: Guest Identity Document
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${selectedBooking.documentStatus === 'Verified'
                      ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                      : selectedBooking.documentStatus === 'Pending'
                        ? 'bg-amber-950 text-amber-400 border-amber-800'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                  >
                    Status: {selectedBooking.documentStatus || 'None'}
                  </span>
                </div>

                {/* Upload Form (If not verified yet) */}
                {selectedBooking.documentStatus !== 'Verified' && (
                  <form onSubmit={handleUploadDocument} className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        Select Allowed ID Type
                      </label>
                      <select
                        value={documentType}
                        onChange={(e) => setDocumentType(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 text-white rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-indigo-500"
                      >
                        <option value="Aadhaar">Aadhaar Card</option>
                        <option value="Passport">Passport</option>
                        <option value="DrivingLicense">Driving License</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        ID Scan / Image File
                      </label>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                        className="w-full bg-slate-950 border border-slate-700 text-white rounded-lg p-1.5 text-xs file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-500 cursor-pointer"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={uploadingDoc}
                      className="w-full bg-slate-800 hover:bg-slate-700 text-white font-semibold py-2 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors border border-slate-700"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingDoc
                          ? 'Uploading ID Document...'
                          : 'Upload Identity Document'}
                      </span>
                    </button>
                  </form>
                )}

                {/* Verification Trigger (When Document = Pending) */}
                {selectedBooking.documentStatus === 'Pending' && (
                  <div className="bg-slate-950 border border-amber-500/40 p-3.5 rounded-xl space-y-2.5 shadow-sm">
                    <div className="flex items-center gap-2 text-amber-300 font-bold text-xs">
                      <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>ID Document Uploaded — Pending Verification</span>
                    </div>
                    <p className="text-slate-300 text-xs">
                      Document Type: <strong className="text-white">{selectedBooking.documentType || documentType}</strong> (Ref ID: #
                      {selectedBooking.documentId || 101})
                    </p>
                    <button
                      type="button"
                      onClick={handleVerifyDocument}
                      disabled={verifyingDoc}
                      className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {verifyingDoc
                          ? 'Verifying...'
                          : 'Verify ID Document'}
                      </span>
                    </button>
                  </div>
                )}

                {/* Verified Confirmation */}
                {selectedBooking.documentStatus === 'Verified' && (
                  <div className="bg-emerald-950/40 border border-emerald-800/60 p-3 rounded-xl flex items-center gap-2 text-emerald-300 font-semibold text-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>
                      Identity Document Verified: {selectedBooking.documentType || 'Government ID'} (ID: #
                      {selectedBooking.documentId || 101})
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* STAGE: SEPARATE MANUAL CHECK-IN BUTTON (Enabled only after Verified & Confirmed) */}
            {selectedBooking.status === 'Confirmed' && (
              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-3">
                <span className="font-bold text-white text-xs uppercase tracking-wider block">
                  Step 2: Physical Hotel Check-In
                </span>

                <p className="text-slate-400 text-[11px]">
                  Manual Check-In authorizes key handover and transitions booking to{' '}
                  <strong className="text-white">CheckedIn</strong>.
                </p>

                <button
                  type="button"
                  onClick={handleCheckInGuest}
                  disabled={selectedBooking.documentStatus !== 'Verified' || checkingIn}
                  className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${selectedBooking.documentStatus === 'Verified'
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/30 cursor-pointer'
                    : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                    }`}
                >
                  <UserCheck className="w-4 h-4" />
                  <span>
                    {checkingIn
                      ? 'Processing Check-In...'
                      : selectedBooking.documentStatus === 'Verified'
                        ? 'Check In Guest (Physical Arrival)'
                        : 'Check In Disabled (Verify ID Document First)'}
                  </span>
                </button>
              </div>
            )}

            {/* STAGE: ACTIVE STAY & CHECK-OUT ACTION */}
            {selectedBooking.status === 'CheckedIn' && (
              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-3.5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-400 text-xs uppercase tracking-wider flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Guest In Residence (Checked-In)
                  </span>
                  <span className="text-[11px] text-slate-300 font-mono bg-slate-950 px-2.5 py-0.5 rounded border border-slate-800">
                    Room #{selectedBooking.roomId}
                  </span>
                </div>
                <p className="text-slate-300 text-xs leading-relaxed">
                  The guest is currently staying in <strong className="text-white">{selectedBooking.roomName}</strong>. When the stay concludes, process departure checkout.
                </p>
                <button
                  type="button"
                  onClick={() => handleCheckOutGuest(selectedBooking.id)}
                  disabled={checkingOut}
                  className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-lg shadow-amber-950/40"
                >
                  <LogOut className="w-4 h-4" />
                  <span>
                    {checkingOut
                      ? 'Processing Checkout...'
                      : 'Check Out Guest'}
                  </span>
                </button>
              </div>
            )}

            {/* STAGE: CHECKED OUT */}
            {selectedBooking.status === 'CheckedOut' && (
              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center mx-auto">
                  <Check className="w-5 h-5" />
                </div>
                <div className="font-bold text-white text-xs">Stay Concluded • Checked Out</div>
                <p className="text-slate-400 text-[11px]">
                  All services and billing for booking #{selectedBooking.id} are archived.
                </p>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
