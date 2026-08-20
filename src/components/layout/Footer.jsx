import React from 'react';
import { Crown, Phone, Mail, MapPin, ShieldCheck, Award } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#061A1E] text-teal-100/80 pt-16 pb-12 border-t border-[#D4AF37]/20 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-teal-800/50">
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#D4AF37] flex items-center justify-center">
                <Crown className="w-4 h-4 text-[#0A282D]" />
              </div>
              <span className="font-serif text-lg font-bold text-[#D4AF37] tracking-widest uppercase">
                Grand Horizon
              </span>
            </div>
            <p className="text-sm text-teal-200/60 leading-relaxed">
              Experience sanctuary, ocean breezes, and uncompromised luxury tailored to your every wish.
            </p>
            <div className="flex items-center gap-2 text-xs text-[#D4AF37]">
              <Award className="w-4 h-4" />
              <span>World Luxury Hotel Winner 2026</span>
            </div>
          </div>

          {/* Direct Contact */}
          <div>
            <h4 className="font-serif text-[#D4AF37] font-semibold text-base mb-4">Concierge & Bookings</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span>+1 (800) 555-HORIZON</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span>concierge@grandhorizonresort.com</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-1" />
                <span>700 Coastal Ocean Way, Paradise Bay, CA</span>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-serif text-[#D4AF37] font-semibold text-base mb-4">Guest Experience</h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#rooms" className="hover:text-[#D4AF37] transition-colors">Luxury Suites & Villas</a></li>
              <li><a href="#amenities" className="hover:text-[#D4AF37] transition-colors">Infinity Pool & Spa</a></li>
              <li><a href="#dining" className="hover:text-[#D4AF37] transition-colors">Michelin-Starred Dining</a></li>
              <li><a href="#faq" className="hover:text-[#D4AF37] transition-colors">Reservation FAQ</a></li>
            </ul>
          </div>

          {/* Policy & Trust */}
          <div>
            <h4 className="font-serif text-[#D4AF37] font-semibold text-base mb-4">Booking Guarantee</h4>
            <div className="bg-[#0A282D] p-4 rounded-xl border border-teal-700/50 space-y-2">
              <div className="flex items-center gap-2 text-white font-medium text-xs">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Direct Booking Protection</span>
              </div>
              <p className="text-xs text-teal-200/60 leading-normal">
                No hidden resort fees. Free cancellation up to 48 hours before check-in.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 text-center text-xs text-teal-400/50">
          © {new Date().getFullYear()} Grand Horizon Resort & Spa. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}
