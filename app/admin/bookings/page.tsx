'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  Search,
  Filter,
  X,
  Play,
  Plus,
  Timer,
  MessageCircle,
  MapPin,
  Download,
} from 'lucide-react';
import { AppStore } from '../../../lib/store';
import { Booking, BookingStatus } from '../../../lib/types';
import { useNow, useStoreBookings } from '../../../lib/use-store';

export default function AdminBookingsPage() {
  const bookings = useStoreBookings();
  const nowMs = useNow(10_000);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [inspectCode, setInspectCode] = useState<string | null>(null);

  const inspectBooking =
    (inspectCode && bookings.find((b) => b.code === inspectCode)) || null;

  const handleStatusChange = (code: string, newStatus: BookingStatus) => {
    AppStore.updateBookingStatus(code, newStatus);
  };

  const handleStartTimer = (code: string, hours?: number) => {
    AppStore.startRentalSession(code, hours);
  };

  const handleExtendTimer = (code: string, additionalHours: number) => {
    AppStore.extendRentalSession(code, additionalHours);
  };

  const handleEndTimer = (code: string) => {
    AppStore.endRentalSession(code, 'returned', 'Console collected and session ended by admin');
  };

  const getRemainingTimerBadge = (b: Booking) => {
    if (!b.session_ends_at) {
      if (b.status === 'confirmed') {
        return <span className="text-[10px] font-medium text-emerald-400/80">Ready to Start</span>;
      }
      return null;
    }
    const diff = new Date(b.session_ends_at).getTime() - nowMs;
    if (diff <= 0) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-red-500/20 text-[#FF4D6A] border border-red-500/30">
          <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D6A]" /> Expired
        </span>
      );
    }
    const mins = Math.floor(diff / 60000);
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    const is15m = diff <= 15 * 60 * 1000;
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold ${
          is15m
            ? 'bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/40 animate-pulse'
            : 'bg-[#2EE59D]/20 text-[#2EE59D] border border-[#2EE59D]/30'
        }`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${is15m ? 'bg-[#FFB020]' : 'bg-[#2EE59D]'}`} />
        {hrs > 0 ? `${hrs}h ${remMins}m` : `${remMins}m`} left
      </span>
    );
  };

  const filteredBookings = bookings.filter((b) => {
    if (statusFilter !== 'all' && b.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      const matchCode = b.code.toLowerCase().includes(q);
      const matchName = b.customer_name.toLowerCase().includes(q);
      const matchPhone = b.customer_phone?.toLowerCase().includes(q);
      const matchEmail = b.customer_email?.toLowerCase().includes(q);
      if (!matchCode && !matchName && !matchPhone && !matchEmail) return false;
    }
    return true;
  });

  const handleExportCsv = () => {
    if (filteredBookings.length === 0) return;
    const headers = ['Code', 'Customer', 'Phone', 'Area', 'Start', 'Hours', 'Status', 'Total INR'];
    const rows = filteredBookings.map((b) => [
      b.code,
      `"${(b.customer_name || '').replace(/"/g, '""')}"`,
      b.customer_phone || '',
      `"${(b.delivery_area || '').replace(/"/g, '""')}"`,
      b.start_at,
      b.plan_hours,
      b.status,
      b.total_inr,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `oo7-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const allStatuses: BookingStatus[] = [
    'pending_payment',
    'payment_submitted',
    'confirmed',
    'delivered',
    'returned',
    'completed',
    'cancelled',
    'no_show',
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white">
            All Bookings Management
          </h1>
          <p className="text-xs sm:text-sm text-[#8E97AD] mt-1">
            Dispatch consoles, verify GPS coordinates, manage timers, and update delivery states.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filteredBookings.length === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white disabled:opacity-40 self-start sm:self-auto"
        >
          <Download className="w-4 h-4 text-[#2EE59D]" />
          Export CSV ({filteredBookings.length})
        </button>
      </div>

      <div className="glass-panel p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search code, name, phone, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-400 focus:outline-none focus:border-[#22E5FF]"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            aria-label="Filter bookings by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg text-xs bg-white/5 border border-white/10 text-gray-200 focus:outline-none focus:border-[#22E5FF]"
          >
            <option value="all" className="bg-[#06070B]">
              All Statuses
            </option>
            <option value="confirmed" className="bg-[#06070B]">
              Confirmed (Ready to Deliver)
            </option>
            <option value="delivered" className="bg-[#06070B]">
              Delivered (Currently Playing)
            </option>
            <option value="payment_submitted" className="bg-[#06070B]">
              Proof Submitted
            </option>
            <option value="pending_payment" className="bg-[#06070B]">
              Pending Payment Hold
            </option>
            <option value="returned" className="bg-[#06070B]">
              Returned / Inspection
            </option>
            <option value="completed" className="bg-[#06070B]">
              Completed
            </option>
            <option value="cancelled" className="bg-[#06070B]">
              Cancelled
            </option>
          </select>
        </div>
      </div>

      <div className="glass-panel overflow-hidden border-white/10">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/5 border-b border-white/10 text-[#8E97AD] font-bold uppercase tracking-wider">
              <tr>
                <th className="p-3.5">Code</th>
                <th className="p-3.5">Customer &amp; Phone</th>
                <th className="p-3.5">Plan / Console</th>
                <th className="p-3.5">Delivery Area</th>
                <th className="p-3.5">Slot Timing</th>
                <th className="p-3.5">Current Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-gray-300">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-[#8E97AD]">
                    No matching bookings found.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-white">
                      <button
                        type="button"
                        onClick={() => setInspectCode(b.code)}
                        className="text-[#22E5FF] hover:underline"
                      >
                        {b.code}
                      </button>
                    </td>
                    <td className="p-3.5">
                      <p className="font-semibold text-white">{b.customer_name}</p>
                      <p className="text-[10px] text-[#8E97AD] font-mono">
                        {b.customer_email ? `${b.customer_email} • ` : ''}
                        {b.customer_phone}
                      </p>
                    </td>
                    <td className="p-3.5">
                      <p className="text-white">{b.plan_name}</p>
                      <p className="text-[10px] text-[#2EE59D] font-mono">
                        Console: {b.console_id}
                      </p>
                    </td>
                    <td className="p-3.5">
                      <p className="text-white">{b.delivery_area}</p>
                      <p className="text-[10px] text-[#8E97AD] line-clamp-1">{b.address}</p>
                    </td>
                    <td className="p-3.5 font-mono">
                      <p className="text-white">
                        {new Date(b.start_at).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true,
                        })}
                      </p>
                      <p className="text-[10px] text-[#8E97AD]">
                        {new Date(b.start_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </p>
                    </td>
                    <td className="p-3.5">
                      <div className="flex flex-col gap-1 items-start">
                        <span
                          className={`capitalize px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                            b.status === 'confirmed'
                              ? 'bg-[#2EE59D]/20 text-[#2EE59D] border border-[#2EE59D]/40'
                              : b.status === 'delivered'
                              ? 'bg-[#22E5FF]/20 text-[#22E5FF] border border-[#22E5FF]/40'
                              : b.status === 'payment_submitted'
                              ? 'bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/40'
                              : b.status === 'cancelled'
                              ? 'bg-red-950/40 text-[#FF4D6A] border border-[#FF4D6A]/30'
                              : 'bg-white/10 text-gray-300'
                          }`}
                        >
                          {b.status.replace('_', ' ')}
                        </span>
                        {getRemainingTimerBadge(b)}
                      </div>
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {b.status === 'confirmed' && (
                          <button
                            type="button"
                            onClick={() => handleStartTimer(b.code, b.plan_hours)}
                            title="Handover & Start Timer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-black text-black bg-[#2EE59D] hover:bg-[#2EE59D]/90 transition-all shadow-sm"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span>Start Timer</span>
                          </button>
                        )}
                        {b.status === 'delivered' && (
                          <button
                            type="button"
                            onClick={() => handleExtendTimer(b.code, 1)}
                            title="Extend +1 Hour"
                            className="inline-flex items-center gap-0.5 px-2 py-1 rounded-lg text-xs font-bold text-[#22E5FF] bg-[#22E5FF]/10 hover:bg-[#22E5FF]/20 border border-[#22E5FF]/30 transition-all"
                          >
                            <Plus className="w-3 h-3" />
                            <span>1h</span>
                          </button>
                        )}
                        <select
                          aria-label={`Change status for ${b.code}`}
                          value={b.status}
                          onChange={(e) =>
                            handleStatusChange(b.code, e.target.value as BookingStatus)
                          }
                          className="px-2.5 py-1 rounded-lg text-xs bg-white/5 border border-white/15 text-gray-200 focus:outline-none focus:border-[#22E5FF]"
                        >
                          {allStatuses.map((st) => (
                            <option key={st} value={st} className="bg-[#06070B]">
                              {st.replace('_', ' ')}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {inspectBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass-panel bg-[#0B0E17]/95 border-white/20 p-6 sm:p-8 max-w-lg w-full relative shadow-2xl my-8">
            <button
              type="button"
              aria-label="Close booking inspection"
              onClick={() => setInspectCode(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold text-white mb-1">
              Booking Inspection: <span className="font-mono">{inspectBooking.code}</span>
            </h3>
            <p className="text-xs text-[#8E97AD] mb-4">
              Customer: {inspectBooking.customer_name} (
              {inspectBooking.customer_email ? `${inspectBooking.customer_email} • ` : ''}
              {inspectBooking.customer_phone})
            </p>

            <div className="p-4 rounded-2xl bg-black/50 border border-white/10 mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Timer className="w-4 h-4 text-[#22E5FF]" /> Live Session Controller
                </span>
                {getRemainingTimerBadge(inspectBooking)}
              </div>

              {!inspectBooking.session_started_at ? (
                <div className="space-y-3 mt-3">
                  <p className="text-xs text-gray-300">
                    Console ready for customer handover. Starting timer transitions status to{' '}
                    <b className="text-[#22E5FF]">Delivered</b> and starts the customer countdown.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleStartTimer(inspectBooking.code, inspectBooking.plan_hours || 3)
                      }
                      className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#2EE59D] to-[#22E5FF] text-black font-extrabold text-xs inline-flex items-center justify-center gap-1.5 hover:scale-[1.02] transition-transform shadow-md"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Start Plan Timer ({inspectBooking.plan_hours || 3} Hours)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartTimer(inspectBooking.code, 1)}
                      className="py-2.5 px-3 rounded-xl bg-white/10 text-white font-bold text-xs hover:bg-white/15"
                    >
                      Quick 1h Test
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 mt-3">
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono bg-white/5 p-2.5 rounded-xl border border-white/5">
                    <div>
                      <span className="text-[#8E97AD] block">Started At:</span>
                      <span className="text-white font-bold">
                        {new Date(inspectBooking.session_started_at).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true,
                        })}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#8E97AD] block">Scheduled Ends At:</span>
                      <span className="text-white font-bold">
                        {inspectBooking.session_ends_at
                          ? new Date(inspectBooking.session_ends_at).toLocaleTimeString('en-IN', {
                              hour: '2-digit',
                              minute: '2-digit',
                              hour12: true,
                            })
                          : 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleExtendTimer(inspectBooking.code, 1)}
                      className="flex-1 py-2 px-3 rounded-xl bg-[#2EE59D]/20 text-[#2EE59D] border border-[#2EE59D]/30 font-bold text-xs hover:bg-[#2EE59D]/30 transition-colors inline-flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> +1 Hour (₹200)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExtendTimer(inspectBooking.code, 2)}
                      className="flex-1 py-2 px-3 rounded-xl bg-[#22E5FF]/20 text-[#22E5FF] border border-[#22E5FF]/30 font-bold text-xs hover:bg-[#22E5FF]/30 transition-colors inline-flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> +2 Hours (₹400)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEndTimer(inspectBooking.code)}
                      className="w-full py-2 px-3 rounded-xl bg-red-950/40 text-[#FF4D6A] border border-[#FF4D6A]/30 font-bold text-xs hover:bg-red-950/60 transition-colors"
                    >
                      Mark Console Returned (Stop Timer)
                    </button>
                  </div>

                  <a
                    href={`https://wa.me/${inspectBooking.customer_phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                      `Hello ${inspectBooking.customer_name}! Your OO7 Gaming PS5 rental timer is active until ${
                        inspectBooking.session_ends_at
                          ? new Date(inspectBooking.session_ends_at).toLocaleTimeString('en-IN', {
                              hour: '2-digit',
                              minute: '2-digit',
                              hour12: true,
                            })
                          : ''
                      }. Enjoy!`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2 px-3 rounded-xl bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-bold text-xs inline-flex items-center justify-center gap-1.5 hover:bg-emerald-500/20 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Send Timer Notification on WhatsApp
                  </a>
                </div>
              )}
            </div>

            <div className="space-y-3 text-xs mb-6">
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between font-mono">
                <div>
                  <span className="text-[#8E97AD] font-sans block text-[10px]">
                    Booking Token Paid:
                  </span>
                  <span className="text-[#2EE59D] font-extrabold text-sm">
                    ₹{inspectBooking.advance_inr || 100}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[#8E97AD] font-sans block text-[10px]">
                    Collect on Delivery:
                  </span>
                  <span className="text-[#22E5FF] font-extrabold text-sm">
                    ₹
                    {(inspectBooking.balance_due_inr !== undefined
                      ? inspectBooking.balance_due_inr
                      : Math.max(
                          0,
                          inspectBooking.total_inr + (inspectBooking.deposit_inr || 1000) - 100
                        )
                    ).toLocaleString('en-IN')}{' '}
                    (Cash/UPI)
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-start justify-between gap-3">
                <div>
                  <span className="text-[#8E97AD] block mb-1">Address:</span>
                  <span className="text-white font-medium">
                    {inspectBooking.address}, {inspectBooking.delivery_area}
                  </span>
                </div>
                {inspectBooking.gps_location && (
                  <a
                    href={inspectBooking.gps_location.maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#22E5FF]/15 text-[#22E5FF] border border-[#22E5FF]/30 text-[11px] font-bold shrink-0"
                  >
                    <MapPin className="w-3.5 h-3.5" /> Maps ↗
                  </a>
                )}
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                <span className="text-[#8E97AD] block mb-1">Pre-Installed Games:</span>
                <span className="text-white font-medium">
                  {inspectBooking.games.map((g) => g.title).join(', ')}
                </span>
              </div>

              {inspectBooking.id_document_path && (
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <span className="text-[#8E97AD] block mb-2">Customer ID Document Photo:</span>
                  <Image
                    src={inspectBooking.id_document_path}
                    alt="ID Document"
                    width={320}
                    height={160}
                    unoptimized
                    className="max-h-40 w-auto object-contain rounded-lg border border-white/10"
                  />
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setInspectCode(null)}
              className="w-full py-2.5 rounded-xl bg-white/10 text-xs font-bold text-white hover:bg-white/15"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
