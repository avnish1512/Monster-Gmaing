'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Gamepad2,
  Calendar,
  Clock,
  MapPin,
  ArrowRight,
  ChevronRight,
  Sparkles,
  Phone,
  Mail,
  LogOut,
  CheckCircle2,
} from 'lucide-react';
import { AppStore, normalizeEmail, normalizePhone } from '../../lib/store';
import { Booking, CustomerUser } from '../../lib/types';
import { GamerAvatar } from '../../components/profile-menu';
import { SessionCountdown } from '../../components/timer/session-countdown';

export default function AccountPage() {
  const [currentUser, setCurrentUser] = useState<CustomerUser | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadData = () => {
    const user = AppStore.getCurrentUser();
    setCurrentUser(user);
    if (user) {
      const allBookings = AppStore.getBookings();
      const userEmail = normalizeEmail(user.email);
      const userPhone = user.phone ? normalizePhone(user.phone) : '';
      const userBookings = allBookings.filter(
        (b) =>
          b.customer_id === user.id ||
          (userEmail && b.customer_email && normalizeEmail(b.customer_email) === userEmail) ||
          (userPhone && b.customer_phone && normalizePhone(b.customer_phone) === userPhone)
      );
      setBookings(userBookings);
    } else {
      setBookings([]);
    }
  };

  useEffect(() => {
    loadData();
    setIsLoading(false);

    const handleAuthChange = () => loadData();
    const handleTimerChange = () => loadData();
    window.addEventListener('auth_change' as any, handleAuthChange);
    window.addEventListener('session_timer_updated' as any, handleTimerChange);

    return () => {
      window.removeEventListener('auth_change' as any, handleAuthChange);
      window.removeEventListener('session_timer_updated' as any, handleTimerChange);
    };
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-[#2EE59D]/15 text-[#2EE59D] border border-[#2EE59D]/30">
            Confirmed
          </span>
        );
      case 'payment_submitted':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30">
            Verifying Proof
          </span>
        );
      case 'delivered':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-[#22E5FF]/15 text-[#22E5FF] border border-[#22E5FF]/30">
            Active Playing
          </span>
        );
      case 'returned':
      case 'completed':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-white/10 text-gray-300 border border-white/15">
            Completed
          </span>
        );
      case 'cancelled':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-red-950/40 text-[#FF4D6A] border border-[#FF4D6A]/30">
            Cancelled
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-blue-950/40 text-[#2F6BFF] border border-[#2F6BFF]/30">
            Pending Payment
          </span>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-gray-400 text-xs">
        Loading customer account...
      </div>
    );
  }

  // Not logged in gate
  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="glass-panel p-8 border-white/15 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-[#22E5FF]/20 text-[#22E5FF] flex items-center justify-center mx-auto mb-4">
            <Mail className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-extrabold text-white mb-2">Customer Login Required</h2>
          <p className="text-xs text-gray-400 mb-6 leading-relaxed">
            Please log in with your email address to view and track your active PS5 console bookings in Kolhapur.
          </p>
          <Link
            href="/login?redirect=/account"
            className="w-full py-3.5 rounded-xl text-xs font-bold text-[#07090F] bg-gradient-to-r from-[#2EE59D] to-[#22E5FF] shadow-lg shadow-[#2EE59D]/30 inline-flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform"
          >
            Sign In with Email <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Customer Account Banner */}
      <div className="glass-panel p-6 sm:p-8 mb-8 border-[#22E5FF]/30 bg-gradient-to-r from-white/5 via-white/5 to-transparent flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <GamerAvatar
            name={currentUser.name}
            size="lg"
            showRing
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-white">
                {currentUser.name}
              </h1>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#2EE59D]/15 text-[#2EE59D] border border-[#2EE59D]/30">
                <CheckCircle2 className="w-3 h-3" /> Verified Member
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-1 flex flex-wrap items-center gap-3">
              <span className="font-mono text-gray-300">✉️ {currentUser.email}</span>
              {currentUser.phone && (
                <span className="font-mono text-gray-300">📱 +91 {currentUser.phone}</span>
              )}
              {currentUser.preferred_area && (
                <span className="flex items-center gap-1 text-[#22E5FF]">
                  <MapPin className="w-3 h-3" /> {currentUser.preferred_area}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            onClick={() => AppStore.logout()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-gray-400 hover:text-red-400 hover:bg-red-950/20 border border-white/10 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
          <Link
            href="/book"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-[#07090F] bg-gradient-to-r from-[#2EE59D] to-[#22E5FF] shadow-md shadow-[#2EE59D]/20 hover:scale-[1.02] transition-transform"
          >
            <Sparkles className="w-3.5 h-3.5" /> Book Session
          </Link>
        </div>
      </div>

      {/* Active Session Live Countdown HUD Banner */}
      {(() => {
        const activeSessionBooking = bookings.find(
          (b) => b.status === 'delivered' || (b.session_started_at && b.timer_status !== 'ended')
        );
        if (!activeSessionBooking) return null;
        return (
          <div className="mb-8">
            <SessionCountdown booking={activeSessionBooking} compact={true} />
          </div>
        );
      })()}

      {/* Bookings Section Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Gamepad2 className="w-4 h-4 text-[#22E5FF]" /> My Rental Sessions ({bookings.length})
        </h2>
      </div>

      {/* Bookings List */}
      {bookings.length === 0 ? (
        <div className="glass-panel p-12 text-center">
          <Gamepad2 className="w-12 h-12 text-gray-500 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white mb-1">No Bookings Yet</h3>
          <p className="text-xs text-gray-400 mb-6">
            You don&apos;t have any active or past PS5 rental sessions in Kolhapur.
          </p>
          <Link
            href="/book"
            className="px-6 py-3 rounded-xl bg-[#2F6BFF] text-white text-xs font-bold shadow"
          >
            Book Your First Session
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="glass-panel p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-white/20 transition-all"
            >
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-sm font-extrabold text-white font-mono">
                    {b.code}
                  </span>
                  {getStatusBadge(b.status)}
                  <span className="text-xs text-gray-400 capitalize">
                    {b.plan_name || `${b.plan_tier} ${b.plan_hours}H`}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-xs text-gray-300">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#22E5FF]" />
                    <span>
                      {new Date(b.start_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#FFB020]" />
                    <span>
                      {new Date(b.start_at).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      -{' '}
                      {new Date(b.end_at).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#2EE59D]" />
                    <span className="truncate max-w-[200px] sm:max-w-[280px]">
                      {b.delivery_area} (Free Delivery)
                    </span>
                  </div>
                  <div className="text-gray-400 font-mono">
                    Total: ₹{b.total_inr} + ₹{b.deposit_inr} dep.
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                {b.status === 'pending_payment' && (
                  <Link
                    href={`/book/pay/${b.code}`}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-[#07090F] bg-gradient-to-r from-[#FFB020] to-[#22E5FF] shadow hover:scale-[1.02] transition-transform"
                  >
                    Submit UTR Proof
                  </Link>
                )}
                <Link
                  href={`/account/bookings/${b.id}`}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 inline-flex items-center gap-1 transition-colors"
                >
                  View Details <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
