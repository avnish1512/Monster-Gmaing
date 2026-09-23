'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Gamepad2,
  Calendar,
  Clock,
  MapPin,
  ShieldCheck,
  AlertTriangle,
  ArrowLeft,
  X,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import { AppStore } from '../../../../lib/store';
import { Booking } from '../../../../lib/types';
import { SessionCountdown } from '../../../../components/timer/session-countdown';

interface BookingDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function BookingDetailPage({ params }: BookingDetailPageProps) {
  const { id } = use(params);
  const router = useRouter();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelSuccessMsg, setCancelSuccessMsg] = useState('');

  const reloadBooking = () => {
    const found = AppStore.getBookingById(id);
    if (found) {
      setBooking({ ...found });
    }
  };

  useEffect(() => {
    reloadBooking();

    const handleTimerUpdate = () => reloadBooking();
    window.addEventListener('session_timer_updated' as any, handleTimerUpdate);

    return () => {
      window.removeEventListener('session_timer_updated' as any, handleTimerUpdate);
    };
  }, [id]);

  if (!booking) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-white mb-2">Booking Not Found</h2>
        <Link href="/account" className="px-5 py-2.5 rounded-xl bg-[#2F6BFF] text-white text-xs font-bold">
          Back to Bookings
        </Link>
      </div>
    );
  }

  // Calculate cancellation refund according to policy
  const now = Date.now();
  const startMs = new Date(booking.start_at).getTime();
  const diffHours = (startMs - now) / (1000 * 60 * 60);

  let refundRentalPct = 100;
  let cancellationPolicyNote = '';

  if (diffHours >= 6) {
    refundRentalPct = 100;
    cancellationPolicyNote = 'Eligible for 100% full refund (cancelled more than 6 hours prior to delivery).';
  } else if (diffHours > 0) {
    refundRentalPct = 50;
    cancellationPolicyNote = '50% rental fee deducted (cancelled under 6 hours before delivery start).';
  } else {
    refundRentalPct = 0;
    cancellationPolicyNote = 'Rental period has already started or no-show. 100% of rental fee is non-refundable.';
  }

  const rentalRefundAmount = Math.round((booking.total_inr * refundRentalPct) / 100);
  const depositRefundAmount = booking.deposit_inr !== undefined ? booking.deposit_inr : 1000;
  const totalRefundEligible = rentalRefundAmount + depositRefundAmount;

  const handleConfirmCancel = () => {
    AppStore.updateBookingStatus(
      booking.code,
      'cancelled',
      `Cancelled by customer. Eligible refund: ₹${totalRefundEligible} (${cancellationPolicyNote})`
    );
    setBooking({ ...booking, status: 'cancelled' });
    setCancelModalOpen(false);
    setCancelSuccessMsg(`Booking cancelled successfully. Total refundable amount: ₹${totalRefundEligible}. Admin will process UPI refund.`);
  };

  const steps = [
    { key: 'pending_payment', label: 'Payment Pending' },
    { key: 'payment_submitted', label: 'Proof Submitted' },
    { key: 'confirmed', label: 'Confirmed' },
    { key: 'delivered', label: 'Delivered / Playing' },
    { key: 'returned', label: 'Returned' },
    { key: 'completed', label: 'Completed' },
  ];

  const currentStepIndex = steps.findIndex((s) => s.key === booking.status);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        href="/account"
        className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Bookings
      </Link>

      {/* Success Notification */}
      {cancelSuccessMsg && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-950/40 border border-[#2EE59D]/40 text-[#2EE59D] text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{cancelSuccessMsg}</span>
        </div>
      )}

      {/* Live Session Timer HUD */}
      {(booking.status === 'delivered' || Boolean(booking.session_started_at)) && (
        <div className="mb-8">
          <SessionCountdown booking={booking} compact={false} />
        </div>
      )}

      {/* Booking Header Card */}
      <div className="glass-panel p-6 sm:p-8 mb-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-extrabold text-white font-mono">
                {booking.code}
              </span>
              <span className="text-xs px-2.5 py-1 rounded-full uppercase font-extrabold bg-[#22E5FF]/20 text-[#22E5FF] border border-[#22E5FF]/30">
                {booking.status.replace('_', ' ')}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Booked on {new Date(booking.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
            </p>
          </div>

          {booking.status !== 'cancelled' && booking.status !== 'completed' && (
            <button
              onClick={() => setCancelModalOpen(true)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-red-400 hover:text-red-300 bg-red-950/20 hover:bg-red-950/40 border border-red-500/20 transition-colors"
            >
              Cancel Rental Booking
            </button>
          )}
        </div>

        {/* Status Pipeline Tracker */}
        {booking.status !== 'cancelled' ? (
          <div className="mt-8">
            <div className="flex items-center justify-between relative">
              {steps.map((st, idx) => {
                const isPassed = currentStepIndex >= idx;
                const isCurrent = currentStepIndex === idx;

                return (
                  <div key={st.key} className="flex flex-col items-center z-10 flex-1">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                        isPassed
                          ? 'bg-[#2EE59D] text-[#07090F]'
                          : 'bg-white/10 text-gray-500 border border-white/10'
                      }`}
                    >
                      {isPassed ? '✓' : idx + 1}
                    </div>
                    <span
                      className={`text-[10px] mt-1.5 text-center hidden sm:block ${
                        isCurrent
                          ? 'text-[#22E5FF] font-bold'
                          : isPassed
                          ? 'text-white'
                          : 'text-gray-500'
                      }`}
                    >
                      {st.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mt-6 p-4 rounded-xl bg-red-950/30 border border-red-500/30 text-xs text-red-300">
            This booking is cancelled. Notes: {booking.notes || 'Cancelled as requested.'}
          </div>
        )}
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Session Info */}
        <div className="glass-panel p-6 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider text-gray-400">
            Session Details
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-400">Plan:</span>
              <span className="font-bold text-white">{booking.plan_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Duration:</span>
              <span className="font-semibold text-white">{booking.plan_hours} Hours</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Scheduled Delivery:</span>
              <span className="font-semibold text-[#22E5FF]">
                {new Date(booking.start_at).toLocaleString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true,
                })}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Scheduled Collection:</span>
              <span className="font-semibold text-gray-300">
                {new Date(booking.end_at).toLocaleString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true,
                })}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Delivery Address:</span>
              <span className="font-semibold text-white text-right max-w-[200px]">
                {booking.address}, {booking.delivery_area}
              </span>
            </div>
          </div>
        </div>

        {/* Games & Equipment */}
        <div className="glass-panel p-6 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider text-gray-400">
            Installed Games & Add-ons
          </h3>
          <div className="space-y-2">
            {booking.games.map((g) => (
              <div
                key={g.id}
                className="p-2.5 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2">
                  <Gamepad2 className="w-4 h-4 text-[#22E5FF]" />
                  <span className="text-white font-medium">{g.title}</span>
                </div>
                <span className="text-[10px] uppercase font-bold text-gray-400">
                  {g.tier}
                </span>
              </div>
            ))}
          </div>

          {booking.addons.length > 0 && (
            <div className="pt-3 border-t border-white/5">
              <span className="text-xs text-gray-400 block mb-2">Extras:</span>
              {booking.addons.map((a, i) => (
                <div key={i} className="flex justify-between text-xs text-gray-300">
                  <span>{a.name} (x{a.qty})</span>
                  <span>₹{a.price_inr}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Cancel Modal */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="glass-panel bg-[#0D111D]/95 border-white/20 p-6 sm:p-8 max-w-md w-full relative shadow-2xl">
            <button
              onClick={() => setCancelModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              Cancel Booking Confirmation
            </h3>
            <p className="text-xs text-gray-400 mb-4 leading-relaxed">
              Please review the cancellation fee and refund calculation according to our published policy:
            </p>

            <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2 text-xs mb-6">
              <div className="flex justify-between text-gray-300">
                <span>Rental Paid:</span>
                <span>₹{booking.total_inr}</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Security Deposit:</span>
                <span className="text-[#2EE59D]">₹{depositRefundAmount} (100% Refundable)</span>
              </div>
              <div className="flex justify-between font-bold text-white pt-2 border-t border-white/10">
                <span>Eligible Refund Rate:</span>
                <span>{refundRentalPct}% of rental</span>
              </div>
              <div className="flex justify-between font-extrabold text-[#22E5FF] text-sm pt-1">
                <span>Total Refund Amount:</span>
                <span>₹{totalRefundEligible}</span>
              </div>
              <p className="text-[11px] text-amber-300/80 pt-2 border-t border-white/5">
                {cancellationPolicyNote}
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleConfirmCancel}
                className="flex-1 py-3 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-500 shadow-md transition-colors"
              >
                Confirm Cancellation
              </button>
              <button
                onClick={() => setCancelModalOpen(false)}
                className="px-4 py-3 rounded-xl text-xs text-gray-300 bg-white/5 hover:bg-white/10"
              >
                Keep Booking
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
