'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { MonthDayStatus } from '../../lib/availability';

interface MonthCalendarProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  monthOverview: Record<string, MonthDayStatus>;
  onMonthChange?: (year: number, month: number) => void;
}

export default function MonthCalendar({
  selectedDate,
  onSelectDate,
  monthOverview,
  onMonthChange,
}: MonthCalendarProps) {
  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(
    () => new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
  );

  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const handlePrevMonth = () => {
    const prev = new Date(year, month - 1, 1);
    setCurrentMonthDate(prev);
    onMonthChange?.(prev.getFullYear(), prev.getMonth());
  };

  const handleNextMonth = () => {
    const next = new Date(year, month + 1, 1);
    setCurrentMonthDate(next);
    onMonthChange?.(next.getFullYear(), next.getMonth());
  };

  const monthName = currentMonthDate.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="glass-panel p-5 sm:p-6 w-full max-w-md mx-auto">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-5 h-5 text-[#22E5FF]" />
          <h3 className="text-base font-bold text-white">{monthName}</h3>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Previous Month"
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Next Month"
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center mb-2">
        {daysOfWeek.map((d) => (
          <div key={d} className="text-[11px] font-bold text-[#8E97AD] py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: firstDayIndex }).map((_, i) => (
          <div key={`blank-${i}`} className="h-11 sm:h-12" />
        ))}

        {Array.from({ length: daysInMonth }).map((_, i) => {
          const dayNum = i + 1;
          const dayDate = new Date(year, month, dayNum);
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(
            2,
            '0'
          )}`;

          const isSelected =
            selectedDate.getFullYear() === year &&
            selectedDate.getMonth() === month &&
            selectedDate.getDate() === dayNum;

          const dayInfo = monthOverview[dateStr];
          const status = dayInfo ? dayInfo.status : 'available';

          const isClosed = status === 'closed';
          const isFullyBooked = status === 'fully_booked';
          const isLimited = status === 'limited';

          const statusLabel = isClosed
            ? 'Closed'
            : isFullyBooked
            ? 'Fully Booked'
            : isLimited
            ? `Limited (${dayInfo?.availableSlotCount || 0} slots)`
            : `Available (${dayInfo?.availableSlotCount || 0} slots)`;

          return (
            <button
              key={`day-${dayNum}`}
              type="button"
              disabled={isClosed || isFullyBooked}
              onClick={() => onSelectDate(dayDate)}
              aria-label={`${dayDate.toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'long',
              })} — ${statusLabel}`}
              aria-pressed={isSelected}
              title={statusLabel}
              className={`h-11 sm:h-12 rounded-xl flex flex-col items-center justify-center relative transition-all duration-200 ${
                isSelected
                  ? 'bg-[#2F6BFF] text-white font-bold shadow-lg shadow-[#2F6BFF]/40 ring-2 ring-[#22E5FF]'
                  : isClosed
                  ? 'opacity-30 cursor-not-allowed text-gray-500'
                  : isFullyBooked
                  ? 'opacity-45 cursor-not-allowed bg-red-950/25 text-red-300 border border-red-500/20'
                  : 'bg-white/[0.04] hover:bg-white/10 text-gray-200 hover:scale-105 border border-white/5'
              }`}
            >
              <span className="text-xs sm:text-sm font-mono">{dayNum}</span>

              {!isClosed && (
                <span className="flex items-center gap-0.5 mt-0.5 text-[8px] font-bold leading-none">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isFullyBooked
                        ? 'bg-[#FF4D6A]'
                        : isLimited
                        ? 'bg-[#FFB020]'
                        : 'bg-[#2EE59D]'
                    }`}
                  />
                  {isLimited && <span className="text-[#FFB020]">LOW</span>}
                  {isFullyBooked && <span className="text-[#FF4D6A]">FULL</span>}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 mt-5 pt-4 border-t border-white/10 text-[11px] text-[#8E97AD]">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#2EE59D]" />
          <span>Available</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#FFB020]" />
          <span>Limited</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#FF4D6A]" />
          <span>Booked</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-gray-600" />
          <span>Closed</span>
        </div>
      </div>
    </div>
  );
}
