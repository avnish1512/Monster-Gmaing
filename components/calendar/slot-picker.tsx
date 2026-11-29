'use client';

import React from 'react';
import { Clock } from 'lucide-react';
import { DaySlot } from '../../lib/availability';

interface SlotPickerProps {
  slots: DaySlot[];
  selectedSlot: DaySlot | null;
  onSelectSlot: (slot: DaySlot) => void;
  planHours: number;
  startHour?: number;
  endHour?: number;
  bufferMinutes?: number;
}

export default function SlotPicker({
  slots,
  selectedSlot,
  onSelectSlot,
  planHours,
  startHour = 10,
  endHour = 20,
  bufferMinutes = 60,
}: SlotPickerProps) {
  const fmtHour = (h: number) => {
    const suffix = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${hour12}:00 ${suffix}`;
  };

  return (
    <div className="glass-panel p-5 sm:p-6 w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-[#22E5FF]" />
          <h3 className="text-base font-bold text-white">Select Delivery Start Time</h3>
        </div>
        <span className="text-xs font-mono text-[#8E97AD]">
          Window: {fmtHour(startHour)} – {fmtHour(endHour)}
        </span>
      </div>

      <p className="text-xs text-[#8E97AD] mb-5">
        Our technician delivers and sets up the console at your chosen start time. Rental duration
        is <strong className="text-white">{planHours} hours</strong> with a {bufferMinutes}-minute
        cleaning &amp; transit buffer.
      </p>

      {slots.length === 0 ? (
        <div className="p-6 text-center text-[#8E97AD] text-xs bg-white/5 rounded-xl border border-white/5">
          No delivery slots are available for the selected date. Please choose another day on the
          calendar.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {slots.map((slot) => {
            const isSelected =
              selectedSlot !== null &&
              selectedSlot.startDate.getTime() === slot.startDate.getTime();

            return (
              <button
                key={slot.timeStr}
                type="button"
                disabled={!slot.isAvailable}
                aria-pressed={isSelected}
                onClick={() => onSelectSlot(slot)}
                title={slot.reason || 'Available for delivery'}
                className={`py-3 px-3 rounded-xl text-xs font-semibold flex flex-col items-center justify-center transition-all ${
                  isSelected
                    ? 'bg-gradient-to-r from-[#2F6BFF] to-[#22E5FF] text-white shadow-lg shadow-[#2F6BFF]/40 ring-2 ring-white scale-[1.03]'
                    : !slot.isAvailable
                    ? 'bg-white/[0.03] opacity-35 cursor-not-allowed text-gray-500 border border-white/5'
                    : 'bg-white/[0.05] hover:bg-white/10 text-gray-200 border border-white/10 hover:border-[#22E5FF]/40'
                }`}
              >
                <span className="font-mono text-sm font-bold">{slot.timeStr}</span>
                <span
                  className={`text-[10px] mt-0.5 ${
                    isSelected
                      ? 'text-white/90'
                      : slot.isAvailable
                      ? 'text-[#2EE59D]'
                      : 'text-gray-500'
                  }`}
                >
                  {!slot.isAvailable ? 'Unavailable' : 'Free Slot'}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {selectedSlot && (
        <div className="mt-5 p-3.5 rounded-xl bg-[#2F6BFF]/10 border border-[#2F6BFF]/30 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#2EE59D]" />
            <span className="text-white">
              Delivery Start: <strong className="font-mono">{selectedSlot.timeStr}</strong>
            </span>
          </div>
          <span className="text-[#BAC3D6] font-mono">
            Pickup ({planHours}h): ~
            {selectedSlot.endDate.toLocaleTimeString('en-IN', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: true,
            })}
          </span>
        </div>
      )}
    </div>
  );
}
