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
} from 'lucide-react';
import { AppStore } from '../../../lib/store';
import { Booking, BookingStatus } from '../../../lib/types';

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [inspectBooking, setInspectBooking] = useState<Booking | null>(null);

  const reloadData = () => {
    setBookings([...AppStore.getBookings()]);
  };

  useEffect(() => {
    reloadData();
  }, []);

  const handleStatusChange = (code: string, newStatus: BookingStatus) => {
    AppStore.updateBookingStatus(code, newStatus);
    reloadData();
  };

  const filteredBookings = bookings.filter((b) => {
    if (statusFilter !== 'all' && b.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      const matchCode = b.code.toLowerCase().includes(q);
      const matchName = b.customer_name.toLowerCase().includes(q);
      const matchPhone = b.customer_phone.toLowerCase().includes(q);
      if (!matchCode && !matchName && !matchPhone) return false;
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
                    <p className="text-[10px] text-gray-400 font-mono">{b.customer_phone}</p>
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
                    <span
                      className={`capitalize px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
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
                  </td>
                  <td className="p-3.5 text-right">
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inspect Detail Modal */}
      {inspectBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="glass-panel bg-[#0D111D]/95 border-white/20 p-6 sm:p-8 max-w-lg w-full relative shadow-2xl">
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
              Customer: {inspectBooking.customer_name} ({inspectBooking.customer_phone})
            </p>

            <div className="space-y-3 text-xs mb-6">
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
