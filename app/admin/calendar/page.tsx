'use client';

import React, { useState, useEffect } from 'react';
import {
  CalendarDays,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Shield,
} from 'lucide-react';
import { AppStore } from '../../../lib/store';
import { Booking } from '../../../lib/types';

export default function AdminCalendarPage() {
  const [blockedDates, setBlockedDates] = useState<string[]>([]);
  const [newBlockDate, setNewBlockDate] = useState<string>('');
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    setBlockedDates(AppStore.getBlockedDates());
    setBookings(AppStore.getBookings());
  }, []);

  const handleAddBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlockDate) return;
    if (blockedDates.includes(newBlockDate)) return;

    const updated = [...blockedDates, newBlockDate];
    AppStore.setBlockedDates(updated);
    setBlockedDates(updated);
    setNewBlockDate('');
  };

  const handleRemoveBlock = (dateStr: string) => {
    const updated = blockedDates.filter((d) => d !== dateStr);
    AppStore.setBlockedDates(updated);
    setBlockedDates(updated);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          Schedule & Slot Blocking
        </h1>
        <p className="text-xs sm:text-sm text-gray-400 mt-1">
          Block dates for console maintenance, personal holidays, or festival bookings. Blocked dates immediately close on the public customer calendar.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Blocked Dates Manager */}
        <div className="md:col-span-5 glass-panel p-6">
          <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#FFB020]" />
            Block Full Dates
          </h3>
          <p className="text-xs text-gray-400 mb-4">
            Customers will see these dates marked as &apos;Closed&apos; on the month view.
          </p>

          <form onSubmit={handleAddBlock} className="flex gap-2 mb-6">
            <input
              type="date"
              required
              value={newBlockDate}
              onChange={(e) => setNewBlockDate(e.target.value)}
              className="flex-1 px-3 py-2 text-xs rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-[#22E5FF]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#2F6BFF] hover:bg-[#2558d4] transition-colors flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Block
            </button>
          </form>

          <div>
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
              Currently Blocked Dates ({blockedDates.length})
            </h4>
            {blockedDates.length === 0 ? (
              <p className="text-xs text-gray-500 italic">No dates currently blocked.</p>
            ) : (
              <div className="space-y-2">
                {blockedDates.map((d) => (
                  <div
                    key={d}
                    className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between text-xs text-white"
                  >
                    <span>{d}</span>
                    <button
                      onClick={() => handleRemoveBlock(d)}
                      className="text-red-400 hover:text-red-300 p-1"
                      title="Unblock"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Bookings Timeline */}
        <div className="md:col-span-7 glass-panel p-6">
          <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#22E5FF]" />
            Upcoming Scheduled Sessions
          </h3>
          <p className="text-xs text-gray-400 mb-4">
            Each active booking blocks its assigned console for 60 minutes before and after for setup.
          </p>

          <div className="space-y-3">
            {bookings
              .filter((b) => ['confirmed', 'delivered', 'payment_submitted'].includes(b.status))
              .map((b) => (
                <div
                  key={b.id}
                  className="p-3.5 rounded-xl bg-white/5 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono font-bold text-white">{b.code}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/10 text-gray-300 uppercase">
                        {b.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-gray-300">
                      {b.customer_name} ({b.delivery_area})
                    </p>
                    <p className="text-[11px] text-gray-500 font-mono">
                      Console: {b.console_id}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="font-bold text-[#22E5FF] block">
                      {new Date(b.start_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                      })}{' '}
                      at{' '}
                      {new Date(b.start_at).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true,
                      })}
                    </span>
                    <span className="text-[10px] text-gray-400 block">
                      Duration: {b.plan_hours} Hours
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
