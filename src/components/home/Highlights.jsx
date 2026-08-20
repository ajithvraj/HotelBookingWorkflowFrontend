import React from 'react';
import { useBooking } from '../../context/BookingContext';
import { MOCK_ROOMS } from '../../services/roomService';
import { formatCurrency } from '../../utils/formatters';
import { ArrowRight } from 'lucide-react';

export default function Highlights() {
  const { setSelectedRoom, setCurrentStep } = useBooking();

  const handleSelectRoom = (room) => {
    setSelectedRoom(room);
    setCurrentStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="py-12 max-w-5xl mx-auto px-4">
      <div className="text-center mb-10">
        <h2 className="text-2xl font-bold text-slate-900">Featured Accommodations</h2>
        <p className="text-slate-500 text-sm mt-1">Select a suite to begin your booking process.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {MOCK_ROOMS.slice(0, 3).map((room) => (
          <div key={room.id} className="minimal-card overflow-hidden flex flex-col justify-between">
            <div className="h-44 bg-slate-100 overflow-hidden relative">
              <img src={room.image} alt={room.name} className="w-full h-full object-cover" />
              <div className="absolute top-2.5 right-2.5 bg-slate-900 text-white text-xs font-bold px-2.5 py-1 rounded">
                {formatCurrency(room.pricePerNight)} / night
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-xs text-slate-400 block mb-1">Max {room.capacity} Guests • {room.bedType}</span>
                <h3 className="font-bold text-slate-900 text-base mb-1">{room.name}</h3>
                <p className="text-slate-600 text-xs line-clamp-2">{room.description}</p>
              </div>

              <button
                onClick={() => handleSelectRoom(room)}
                className="btn-secondary w-full py-2 text-xs flex justify-center items-center gap-1.5"
              >
                <span>Book This Room</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
