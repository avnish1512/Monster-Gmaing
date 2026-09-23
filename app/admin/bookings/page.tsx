'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  CalendarDays,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  MapPin,
  Eye,
  X,
  FileCheck,
  ChevronDown,
  Play,
  Plus,
  Timer,
  MessageCircle,
  AlertTriangle,
} from 'lucide-react';
import { AppStore } from '../../../lib/store';
import { Booking, BookingStatus } from '../../../lib/types';
import { DEFAULT_SETTINGS } from '../../../lib/kolhapur-data';

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [inspectBooking, setInspectBooking] = useState<Booking | null>(null);

  const reloadData = () => {
    const list = AppStore.getBookings();
    setBookings([...list]);
    if (inspectBooking) {
      const refreshed = list.find((b) => b.code === inspectBooking.code);
      if (refreshed) setInspectBooking(refreshed);
    }
  };

  useEffect(() => {
    reloadData();
    const interval = setInterval(() => {
      setBookings([...AppStore.getBookings()]);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleStatusChange = (code: string, newStatus: BookingStatus) => {
    AppStore.updateBookingStatus(code, newStatus);
    reloadData();
  };

  const handleStartTimer = (code: string, hours?: number) => {
    AppStore.startRentalSession(code, hours);
    reloadData();
  };

  const handleExtendTimer = (code: string, additionalHours: number) => {
    AppStore.extendRentalSession(code, additionalHours);
    reloadData();
  };

  const handleEndTimer = (code: string) => {
    AppStore.endRentalSession(code, 'returned', 'Console collected and session ended by admin');
    reloadData();
  };

  const getRemainingTimerBadge = (b: Booking) => {
    if (!b.session_ends_at) {
      if (b.status === 'confirmed') {
        return (
          <span className="text-[10px] font-medium text-emerald-400/80">Ready to Start</span>
        );
      }
      return null;
    }
    const diff = new Date(b.session_ends_at).getTime() - Date.now();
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
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            All Bookings Management
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Dispatch, track returns, and update delivery states for all Kolhapur console rentals.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search code, name, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-400 focus:outline-none focus:border-[#22E5FF]"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg text-xs bg-white/5 border border-white/10 text-gray-200 focus:outline-none focus:border-[#22E5FF]"
          >
            <option value="all" className="bg-[#07090F]">All Statuses</option>
            <option value="confirmed" className="bg-[#07090F]">Confirmed (Ready to Deliver)</option>
            <option value="delivered" className="bg-[#07090F]">Delivered (Currently Playing)</option>
            <option value="payment_submitted" className="bg-[#07090F]">Proof Submitted</option>
            <option value="pending_payment" className="bg-[#07090F]">Pending Payment Hold</option>
            <option value="returned" className="bg-[#07090F]">Returned / Inspection</option>
            <option value="completed" className="bg-[#07090F]">Completed</option>
            <option value="cancelled" className="bg-[#07090F]">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="glass-panel overflow-hidden border-white/10">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/5 border-b border-white/10 text-gray-400 font-bold uppercase tracking-wider">
              <tr>
                <th className="p-3.5">Code</th>
                <th className="p-3.5">Customer & Phone</th>
                <th className="p-3.5">Plan / Console</th>
                <th className="p-3.5">Delivery Area</th>
                <th className="p-3.5">Slot Timing</th>
                <th className="p-3.5">Current Status</th>
                <th className="p-3.5 text-right">Change Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-gray-300">
              {filteredBookings.map((b) => (
                <tr key={b.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-3.5 font-mono font-bold text-white">
                    <button
                      onClick={() => setInspectBooking(b)}
                      className="text-[#22E5FF] hover:underline"
                    >
                      {b.code}
                    </button>
                  </td>
                  <td className="p-3.5">
                    <p className="font-semibold text-white">{b.customer_name}</p>
                    <p className="text-[10px] text-gray-400 font-mono">
                      {b.customer_email ? `${b.customer_email} • ` : ''}{b.customer_phone}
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
                    <p className="text-[10px] text-gray-400 line-clamp-1">{b.address}</p>
                  </td>
                  <td className="p-3.5">
                    <p className="text-white">
                      {new Date(b.start_at).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true,
                      })}
                    </p>
                    <p className="text-[10px] text-gray-400">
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
                          onClick={() => handleExtendTimer(b.code, 1)}
                          title="Extend +1 Hour"
                          className="inline-flex items-center gap-0.5 px-2 py-1 rounded-lg text-xs font-bold text-[#22E5FF] bg-[#22E5FF]/10 hover:bg-[#22E5FF]/20 border border-[#22E5FF]/30 transition-all"
                        >
                          <Plus className="w-3 h-3" />
                          <span>1h</span>
                        </button>
                      )}
                      <select
                        value={b.status}
                        onChange={(e) => handleStatusChange(b.code, e.target.value as BookingStatus)}
                        className="px-2.5 py-1 rounded-lg text-xs bg-white/5 border border-white/15 text-gray-200 focus:outline-none focus:border-[#22E5FF]"
                      >
                        {allStatuses.map((st) => (
                          <option key={st} value={st} className="bg-[#07090F]">
                            {st.replace('_', ' ')}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inspect Detail Modal */}
      {inspectBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
          <div className="glass-panel bg-[#0D111D]/95 border-white/20 p-6 sm:p-8 max-w-lg w-full relative shadow-2xl my-8">
            <button
              onClick={() => setInspectBooking(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold text-white mb-1">
              Booking Inspection: {inspectBooking.code}
            </h3>
            <p className="text-xs text-gray-400 mb-4">
              Customer: {inspectBooking.customer_name} ({inspectBooking.customer_email ? `${inspectBooking.customer_email} • ` : ''}{inspectBooking.customer_phone})
            </p>

            {/* Handover & Live Session Timer Controller */}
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
                    Console ready for customer handover. Starting timer transitions status to <b className="text-[#22E5FF]">Delivered</b> and activates the customer countdown clock.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleStartTimer(inspectBooking.code, inspectBooking.plan_hours || 3)}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#2EE59D] to-[#22E5FF] text-black font-extrabold text-xs inline-flex items-center justify-center gap-1.5 hover:scale-[1.02] transition-transform shadow-md shadow-[#2EE59D]/20"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Start Plan Timer ({inspectBooking.plan_hours || 3} Hours)
                    </button>
                    <button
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
                      <span className="text-gray-400 block">Started At:</span>
                      <span className="text-white font-bold">
                        {new Date(inspectBooking.session_started_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Scheduled Ends At:</span>
                      <span className="text-white font-bold">
                        {inspectBooking.session_ends_at
                          ? new Date(inspectBooking.session_ends_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
                          : 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      onClick={() => handleExtendTimer(inspectBooking.code, 1)}
                      className="flex-1 py-2 px-3 rounded-xl bg-[#2EE59D]/20 text-[#2EE59D] border border-[#2EE59D]/30 font-bold text-xs hover:bg-[#2EE59D]/30 transition-colors inline-flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> +1 Hour (₹200)
                    </button>
                    <button
                      onClick={() => handleExtendTimer(inspectBooking.code, 2)}
                      className="flex-1 py-2 px-3 rounded-xl bg-[#22E5FF]/20 text-[#22E5FF] border border-[#22E5FF]/30 font-bold text-xs hover:bg-[#22E5FF]/30 transition-colors inline-flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> +2 Hours (₹400)
                    </button>
                    <button
                      onClick={() => handleEndTimer(inspectBooking.code)}
                      className="w-full py-2 px-3 rounded-xl bg-red-950/40 text-[#FF4D6A] border border-[#FF4D6A]/30 font-bold text-xs hover:bg-red-950/60 transition-colors"
                    >
                      Mark Console Returned (Stop Timer)
                    </button>
                  </div>

                  {/* Notify Customer WhatsApp Button */}
                  <a
                    href={`https://wa.me/${inspectBooking.customer_phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                      `Hello ${inspectBooking.customer_name}! Your OO7 Gaming PS5 rental timer is active. Your session is scheduled until ${inspectBooking.session_ends_at ? new Date(inspectBooking.session_ends_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }) : ''}. Enjoy your gaming session!`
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
              {/* Token & Balance Pill */}
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-gray-400 block text-[10px]">Booking Token Paid:</span>
                  <span className="text-[#2EE59D] font-extrabold text-sm">
                    ₹{inspectBooking.advance_inr || 100}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-gray-400 block text-[10px]">Collect on Delivery:</span>
                  <span className="text-[#22E5FF] font-extrabold text-sm">
                    ₹{inspectBooking.balance_due_inr !== undefined
                      ? inspectBooking.balance_due_inr
                      : Math.max(0, inspectBooking.total_inr + (inspectBooking.deposit_inr || 1000) - 100)}{' '}
                    (Cash/UPI)
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                <span className="text-gray-400 block mb-1">Address:</span>
                <span className="text-white font-medium">{inspectBooking.address}, {inspectBooking.delivery_area}</span>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                <span className="text-gray-400 block mb-1">Pre-Installed Games:</span>
                <span className="text-white font-medium">
                  {inspectBooking.games.map((g) => g.title).join(', ')}
                </span>
              </div>

              {inspectBooking.id_document_path && (
                <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <span className="text-gray-400 block mb-2">Customer ID Document Photo:</span>
                  <img
                    src={inspectBooking.id_document_path}
                    alt="ID Document"
                    className="max-h-40 object-contain rounded-lg border border-white/10"
                  />
                </div>
              )}
            </div>

            <button
              onClick={() => setInspectBooking(null)}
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
