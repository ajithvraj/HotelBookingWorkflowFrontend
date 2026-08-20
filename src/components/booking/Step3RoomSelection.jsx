import React, { useState } from 'react';
import { useBooking } from '../../context/BookingContext';
import { formatCurrency, calculateNights } from '../../utils/formatters';
import RoomDetailModal from './RoomDetailModal';
import { ArrowRight, ArrowLeft, Eye, Users } from 'lucide-react';

export default function Step3RoomSelection() {
  const {
    rooms,
    loadingRooms,
    searchParams,
    selectedRoom,
    setSelectedRoom,
    setCurrentStep,
  } = useBooking();

  const [modalRoom, setModalRoom] = useState(null);
  const totalNights = calculateNights(searchParams.checkInDate, searchParams.checkOutDate);

  const handleSelectRoom = (room) => {
    setSelectedRoom(room);
    setCurrentStep(4);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 animate-fade-in">
      <div className="text-center mb-8">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
          Step 3 of 4
        </span>
        <h1 className="text-2xl font-bold text-slate-900">Select Your Room</h1>
        <p className="text-slate-500 text-sm mt-1">
          Available accommodations for {totalNights} nights ({searchParams.checkInDate} to {searchParams.checkOutDate})
        </p>
      </div>

      {loadingRooms ? (
        <div className="py-12 text-center text-slate-500 text-sm">Searching available rooms...</div>
      ) : rooms.length === 0 ? (
        <div className="minimal-card p-8 text-center max-w-md mx-auto">
          <p className="text-slate-600 text-sm mb-4">No rooms available for your requested parameters.</p>
          <button onClick={() => setCurrentStep(2)} className="btn-primary text-xs">
            Modify Search Dates
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {rooms.map((room) => {
            const isSelected = selectedRoom?.id === room.id;
            const estimatedTotal = (room.pricePerNight || 0) * (totalNights || 1);

            return (
              <div
                key={room.id}
                className={`minimal-card overflow-hidden flex flex-col justify-between transition-all ${
                  isSelected ? 'ring-2 ring-slate-900 border-slate-900' : ''
                }`}
              >
                {/* Room Image */}
                <div className="relative h-48 bg-slate-100 overflow-hidden">
                  <img
                    src={room.image || '/images/deluxe-ocean-suite.jpg'}
                    alt={room.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 right-3 bg-slate-900 text-white text-xs font-bold px-2.5 py-1 rounded">
                    {formatCurrency(room.pricePerNight)} / night
                  </div>
                </div>

                {/* Details */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                      <span>Max {room.capacity} Guests</span>
                      <span>{room.bedType || 'King Bed'}</span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-lg mb-1">{room.name || room.roomType}</h3>
                    <p className="text-slate-600 text-xs line-clamp-2 leading-relaxed">
                      {room.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-slate-400 block uppercase font-medium">Estimated Total</span>
                      <span className="text-base font-bold text-slate-900">{formatCurrency(estimatedTotal)}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setModalRoom(room)}
                        className="btn-secondary py-2 px-3 text-xs"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Details</span>
                      </button>

                      <button
                        onClick={() => handleSelectRoom(room)}
                        className={`btn-primary py-2 px-4 text-xs ${
                          isSelected ? 'bg-emerald-700' : ''
                        }`}
                      >
                        <span>{isSelected ? 'Selected' : 'Select'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer Nav */}
      <div className="mt-8 flex justify-between">
        <button onClick={() => setCurrentStep(2)} className="btn-secondary py-2 px-4 text-xs">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dates</span>
        </button>
      </div>

      {/* Modal */}
      <RoomDetailModal
        room={modalRoom}
        isOpen={!!modalRoom}
        onClose={() => setModalRoom(null)}
        onSelect={(rm) => handleSelectRoom(rm)}
      />
    </div>
  );
}
