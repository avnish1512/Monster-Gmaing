'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  CreditCard,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AppStore } from '../../lib/store';
import { Booking, Payment } from '../../lib/types';

export default function AdminOverviewPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [cleanedCount, setCleanedCount] = useState<number | null>(null);

  useEffect(() => {
    setBookings(AppStore.getBookings());
    setPayments(AppStore.getPayments());
  }, []);

  const pendingPayments = payments.filter((p) => p.status === 'submitted');
  const activeRentals = bookings.filter((b) => b.status === 'delivered');
  const confirmedDeliveries = bookings.filter((b) => b.status === 'confirmed');

  const handleRunHoldCleaner = () => {
    const released = AppStore.releaseExpiredHolds();
    setCleanedCount(released);
    setBookings(AppStore.getBookings());
    setTimeout(() => setCleanedCount(null), 4000);
  };

  return (
    <div className="space-y-8">
      {/* Top Banner / Clean Alert */}
      {cleanedCount !== null && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-[#2EE59D]/40 text-[#2EE59D] text-xs font-semibold flex items-center justify-between">
          <span>Released {cleanedCount} expired unpaid slot holds (&gt;30 mins).</span>
        </div>
      )}

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Pending Verification */}
        <Link
          href="/admin/payments"
          className="glass-panel p-5 relative overflow-hidden group hover:border-[#FFB020]/50 transition-all"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-gray-400">Payment Verification</span>
            <div className="w-8 h-8 rounded-lg bg-[#FFB020]/15 flex items-center justify-center text-[#FFB020]">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">
              {pendingPayments.length}
            </span>
            <span className="text-xs text-[#FFB020] font-semibold">
              Proofs Waiting
            </span>
          </div>
          <p className="text-[11px] text-gray-400 mt-2 flex items-center gap-1 group-hover:text-white transition-colors">
            Inspect & Verify now <ArrowRight className="w-3 h-3" />
          </p>
        </Link>

        {/* Card 2: Upcoming Deliveries */}
        <div className="glass-panel p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-gray-400">Ready to Deliver</span>
            <div className="w-8 h-8 rounded-lg bg-[#2EE59D]/15 flex items-center justify-center text-[#2EE59D]">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">
              {confirmedDeliveries.length}
            </span>
            <span className="text-xs text-[#2EE59D] font-semibold">
              Confirmed
            </span>
          </div>
          <p className="text-[11px] text-gray-400 mt-2">
            Prepare console & cables
          </p>
        </div>

        {/* Card 3: Active Playing */}
        <div className="glass-panel p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-gray-400">Active Playing</span>
            <div className="w-8 h-8 rounded-lg bg-[#22E5FF]/15 flex items-center justify-center text-[#22E5FF]">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">
              {activeRentals.length}
            </span>
            <span className="text-xs text-[#22E5FF] font-semibold">
              Consoles with Customers
            </span>
          </div>
          <p className="text-[11px] text-gray-400 mt-2">
            Monitor return time
          </p>
        </div>

        {/* Card 4: Total Bookings */}
        <div className="glass-panel p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-gray-400">Total Bookings</span>
            <div className="w-8 h-8 rounded-lg bg-[#B24BFF]/15 flex items-center justify-center text-[#B24BFF]">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">
              {bookings.length}
            </span>
            <span className="text-xs text-gray-400">
              Lifetime sessions
            </span>
          </div>
          <p className="text-[11px] text-gray-400 mt-2">
            In Kolhapur City & Outskirts
          </p>
        </div>
      </div>

      {/* Verification Alert Banner */}
      {pendingPayments.length > 0 && (
        <div className="glass-panel p-5 border-[#FFB020]/40 bg-gradient-to-r from-[#FFB020]/10 to-transparent flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-[#FFB020] shrink-0" />
            <div>
              <h4 className="text-sm font-bold text-white">
                {pendingPayments.length} Payment Proof(s) Awaiting Review
              </h4>
              <p className="text-xs text-gray-300">
                Customers have submitted UTR and screenshots. Verify against your UPI app to confirm their slot holds.
              </p>
            </div>
          </div>
          <Link
            href="/admin/payments"
            className="px-5 py-2.5 rounded-xl bg-[#FFB020] text-[#07090F] font-bold text-xs shadow-md shrink-0 flex items-center gap-1.5"
          >
            Review Payments Now <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Active Console Sessions Widget */}
      {activeRentals.length > 0 && (
        <div className="glass-panel p-6 border-[#22E5FF]/30 bg-gradient-to-r from-[#22E5FF]/10 via-transparent to-transparent">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#22E5FF]/20 flex items-center justify-center text-[#22E5FF]">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">
                  Active Consoles with Customers ({activeRentals.length})
                </h3>
                <p className="text-[11px] text-gray-400">
                  Track live rental countdowns and coordinate return pickups.
                </p>
              </div>
            </div>
            <Link
              href="/admin/bookings"
              className="text-xs font-bold text-[#22E5FF] hover:underline flex items-center gap-1"
            >
              Manage in Bookings <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeRentals.map((r) => {
              const diffMs = r.session_ends_at ? new Date(r.session_ends_at).getTime() - Date.now() : 0;
              const isExpired = diffMs <= 0;
              const is15m = !isExpired && diffMs <= 15 * 60 * 1000;
              const mins = Math.max(0, Math.floor(diffMs / 60000));
              const hrs = Math.floor(mins / 60);
              const remMins = mins % 60;

              return (
                <div
                  key={r.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    isExpired
                      ? 'bg-red-950/20 border-red-500/30'
                      : is15m
                      ? 'bg-[#FFB020]/15 border-[#FFB020]/40 animate-pulse'
                      : 'bg-white/5 border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-white">
                      {r.code}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        isExpired
                          ? 'bg-red-500/20 text-[#FF4D6A]'
                          : is15m
                          ? 'bg-[#FFB020]/20 text-[#FFB020]'
                          : 'bg-[#2EE59D]/20 text-[#2EE59D]'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isExpired ? 'bg-[#FF4D6A]' : is15m ? 'bg-[#FFB020]' : 'bg-[#2EE59D]'
                        }`}
                      />
                      {isExpired ? 'Time Expired' : `${hrs > 0 ? `${hrs}h ` : ''}${remMins}m Left`}
                    </span>
                  </div>

                  <p className="text-xs text-white font-bold">{r.customer_name}</p>
                  <p className="text-[11px] text-gray-400">
                    {r.delivery_area} • Console: {r.console_id}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-[11px] text-gray-400 pt-2 border-t border-white/5">
                    <span>
                      Ends At:{' '}
                      {r.session_ends_at
                        ? new Date(r.session_ends_at).toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true,
                          })
                        : 'Scheduled'}
                    </span>
                    <Link
                      href="/admin/bookings"
                      className="text-[#2EE59D] hover:underline font-bold"
                    >
                      Extend / Actions →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Action Buttons Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="text-base font-bold text-white">Today&apos;s Rental Action Queue</h3>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRunHoldCleaner}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-gray-300 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#22E5FF]" />
            Release Expired Holds (&gt;30m)
          </button>
          <button
            onClick={() => {
              if (window.confirm('Are you sure you want to clear all client data (bookings, payments, and registered customer accounts)? Consoles, games, addons, and settings will remain preserved.')) {
                AppStore.clearAllClientData();
                setBookings([]);
                setPayments([]);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-red-950/20 hover:bg-red-950/40 border border-red-500/30 text-xs text-red-300 transition-colors"
            title="Purge all customer bookings, payments, and registered users"
          >
            <Trash2 className="w-3.5 h-3.5 text-red-400" />
            Clear Client Data
          </button>
        </div>
      </div>

      {/* Bookings Table Preview */}
      <div className="glass-panel overflow-hidden border-white/10">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/5 border-b border-white/10 text-gray-400 font-bold uppercase tracking-wider">
              <tr>
                <th className="p-3.5">Code</th>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Plan</th>
                <th className="p-3.5">Delivery Area</th>
                <th className="p-3.5">Time Slot</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-gray-300">
              {bookings.slice(0, 5).map((b) => (
                <tr key={b.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-3.5 font-mono font-bold text-white">{b.code}</td>
                  <td className="p-3.5">
                    <p className="font-semibold text-white">{b.customer_name}</p>
                    <p className="text-[10px] text-gray-500">{b.customer_phone}</p>
                  </td>
                  <td className="p-3.5">{b.plan_name}</td>
                  <td className="p-3.5">{b.delivery_area}</td>
                  <td className="p-3.5">
                    {new Date(b.start_at).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: true,
                    })}
                  </td>
                  <td className="p-3.5">
                    <span className="capitalize px-2 py-0.5 rounded text-[10px] font-bold bg-white/10 text-gray-200">
                      {b.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <Link
                      href={`/account/bookings/${b.id}`}
                      className="text-[#22E5FF] hover:underline"
                    >
                      Inspect →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
