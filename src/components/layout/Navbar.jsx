import React from 'react';
import { useBooking } from '../../context/BookingContext';
import { ArrowRight, Lock, LogOut, Shield } from 'lucide-react';

export default function Navbar() {
  const {
    viewMode,
    setViewMode,
    currentStep,
    startBooking,
    setCurrentStep,
    isAdminAuthenticated,
    adminUser,
    handleAdminLogout,
  } = useBooking();

  const isAdminView = viewMode === 'admin';

  // If inside Authenticated Admin View: Render Dark Operational Control Header
  if (isAdminView && isAdminAuthenticated) {
    return (
      <header className="bg-slate-950/95 backdrop-blur-md border-b border-slate-800 sticky top-0 z-40 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Admin Brand Logo - Stays in Admin, Does NOT navigate to customer site */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-xs tracking-wider shadow-md shadow-indigo-600/30">
              GH
            </div>
            <div>
              <span className="font-semibold text-sm tracking-tight text-white block leading-tight">
                Grand Horizon Operations
              </span>
              <span className="text-[10px] text-indigo-400 font-semibold block tracking-wider uppercase">
                Admin Control Panel
              </span>
            </div>
          </div>

          {/* Admin User Info & Logout */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-300 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-medium">{adminUser?.email || 'admin@grandhorizon.com'}</span>
            </div>

            <button
              onClick={handleAdminLogout}
              className="bg-red-950/60 hover:bg-red-900/80 text-red-300 border border-red-800/70 text-xs py-1.5 px-3 rounded-lg font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Sign out of operations"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </header>
    );
  }

  // Customer / Public Website Header
  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <button
          onClick={() => {
            setViewMode('customer');
            setCurrentStep(0);
          }}
          className="flex items-center gap-2.5 cursor-pointer border-0 bg-transparent text-left group"
        >
          <div className="w-8 h-8 rounded-lg bg-slate-900 text-white font-bold flex items-center justify-center text-xs tracking-wider shadow-sm group-hover:bg-slate-800 transition-colors">
            GH
          </div>
          <div>
            <span className="font-semibold text-sm tracking-tight text-slate-900 block leading-tight">
              Grand Horizon
            </span>
            <span className="text-[10px] text-slate-400 font-medium block tracking-wider uppercase">
              Hotel & Suites
            </span>
          </div>
        </button>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          {/* Admin Portal Toggle */}
          <button
            onClick={() => setViewMode('admin')}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
          >
            {isAdminAuthenticated ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <Shield className="w-3.5 h-3.5 text-slate-600" />
                <span>Admin Portal</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 text-slate-500" />
                <span>Admin Login</span>
              </>
            )}
          </button>

          {/* Book Now button in customer view */}
          {currentStep === 0 && (
            <button
              onClick={startBooking}
              className="btn-primary text-xs py-1.5 px-3.5 rounded-lg"
            >
              <span>Book a Room</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
