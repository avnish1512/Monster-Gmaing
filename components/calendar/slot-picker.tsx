'use client';

import React from 'react';
import { Clock, AlertCircle } from 'lucide-react';
import { DaySlot } from '../../lib/availability';

interface SlotPickerProps {
  slots: DaySlot[];
  selectedSlot: DaySlot | null;
  onSelectSlot: (slot: DaySlot) => void;
  planHours: number;
}

export default function SlotPicker({
  slots,
  selectedSlot,
  onSelectSlot,
  planHours,
}: SlotPickerProps) {
  return (
    <div className="glass-panel p-5 sm:p-6 w-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-[#22E5FF]" />
          <h3 className="text-base font-bold text-white">Select Delivery Start Time</h3>
        </div>
        <span className="text-xs text-gray-400">
          Delivery Window: 10:00 AM – 8:00 PM
        </span>
      </div>

      <p className="text-xs text-gray-400 mb-5">
        Our technician will deliver and set up the console at your chosen start time.
        Rental duration is <strong>{planHours} hours</strong>. A 60-minute buffer is automatically reserved for setup and cleaning.
      </p>

      {slots.length === 0 ? (
        <div className="p-6 text-center text-gray-400 text-xs bg-white/5 rounded-xl border border-white/5">
          No delivery slots are available for the selected date. Please choose another day on the calendar.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {slots.map((slot) => {
            const isSelected =
              selectedSlot &&
              selectedSlot.startDate.getTime() === slot.startDate.getTime();

            return (
              <button
                key={slot.timeStr}
                disabled={!slot.isAvailable}
                onClick={() => onSelectSlot(slot)}
                title={slot.reason || 'Available for delivery'}
                className={`py-3 px-3 rounded-xl text-xs font-semibold flex flex-col items-center justify-center transition-all ${
                  isSelected
                    ? 'bg-gradient-to-r from-[#2F6BFF] to-[#22E5FF] text-white shadow-lg shadow-[#2F6BFF]/40 ring-2 ring-white scale-105'
                    : !slot.isAvailable
                    ? 'bg-white/5 opacity-35 cursor-not-allowed text-gray-500 border border-white/5'
                    : 'bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10 hover:border-white/20'
                }`}
              >
                <span className="text-sm font-bold">{slot.timeStr}</span>
                <span className="text-[10px] mt-0.5 opacity-80">
                  {!slot.isAvailable ? 'Unavailable' : 'Free Slot'}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {selectedSlot && (
        <div className="mt-5 p-3 rounded-xl bg-[#2F6BFF]/10 border border-[#2F6BFF]/30 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#2EE59D]" />
            <span className="text-white">
              Scheduled Start: <strong>{selectedSlot.timeStr}</strong>
            </span>
          </div>
          <span className="text-gray-400">
            Pickup after {planHours} hours: ~{selectedSlot.endDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}
          </span>
        </div>
      )}
    </div>
  );
}
