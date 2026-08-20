import React from 'react';
import Modal from '../common/Modal';
import { formatCurrency } from '../../utils/formatters';
import { Users, Maximize2, Bed, Check, Sparkles } from 'lucide-react';

export default function RoomDetailModal({ room, isOpen, onClose, onSelect }) {
  if (!room) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={room.name || room.roomType}>
      <div className="space-y-6">
        {/* Room Header Banner */}
        <div className="relative h-64 rounded-xl overflow-hidden bg-[#0A282D]">
          <img
            src={room.image || '/images/deluxe-ocean-suite.jpg'}
            alt={room.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
            <div>
              <span className="text-xs text-[#D4AF37] font-semibold uppercase tracking-widest bg-black/60 px-3 py-1 rounded-full border border-[#D4AF37]/40 backdrop-blur-sm">
                Luxury Suite
              </span>
              <h3 className="text-2xl font-serif text-white font-bold mt-1">{room.name}</h3>
            </div>
            <div className="text-right bg-[#0A282D]/90 backdrop-blur-md px-4 py-2 rounded-xl border border-[#D4AF37]/30">
              <span className="text-xl font-bold font-serif text-[#D4AF37]">{formatCurrency(room.pricePerNight)}</span>
              <span className="text-xs text-teal-200 block">per night</span>
            </div>
          </div>
        </div>

        {/* Room Quick Stats Bar */}
        <div className="grid grid-cols-3 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-200 text-center">
          <div className="flex flex-col items-center justify-center">
            <Users className="w-5 h-5 text-[#C5A059] mb-1" />
            <span className="text-xs text-gray-500 font-medium">Max Occupancy</span>
            <span className="text-sm font-bold text-[#0A282D]">{room.capacity} Guests</span>
          </div>

          <div className="flex flex-col items-center justify-center border-x border-gray-200">
            <Bed className="w-5 h-5 text-[#C5A059] mb-1" />
            <span className="text-xs text-gray-500 font-medium">Bedding</span>
            <span className="text-sm font-bold text-[#0A282D]">{room.bedType || 'King Bed'}</span>
          </div>

          <div className="flex flex-col items-center justify-center">
            <Maximize2 className="w-5 h-5 text-[#C5A059] mb-1" />
            <span className="text-xs text-gray-500 font-medium">Room Size</span>
            <span className="text-sm font-bold text-[#0A282D]">{room.sizeSqFt || 480} sq. ft.</span>
          </div>
        </div>

        {/* Room Description */}
        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-[#0A282D] mb-2">Description</h4>
          <p className="text-gray-600 text-sm leading-relaxed">
            {room.description ||
              'Experience unparalleled tranquility with custom wood finishes, marble bath fittings, high-speed Wi-Fi, and 24/7 dedicated concierge service.'}
          </p>
        </div>

        {/* Room Amenities Grid */}
        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-[#0A282D] mb-3 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#C5A059]" />
            Suite Amenities & Features
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {(room.amenities || [
              'Ocean View',
              'King Bed',
              'Balcony',
              'Free Wi-Fi',
              'Nespresso Bar',
              'Marble Bathroom',
            ]).map((amenity, idx) => (
              <div key={idx} className="flex items-center gap-2 bg-teal-50/60 p-2.5 rounded-lg border border-teal-100/80 text-xs font-medium text-teal-900">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{amenity}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Modal Actions */}
        <div className="pt-4 border-t border-gray-200 flex justify-end gap-3">
          <button onClick={onClose} className="btn-outline py-2.5 px-5 text-sm">
            Close
          </button>
          <button
            onClick={() => {
              onSelect(room);
              onClose();
            }}
            className="btn-brass py-2.5 px-6 text-sm font-semibold rounded-lg"
          >
            Select This Suite
          </button>
        </div>
      </div>
    </Modal>
  );
}
