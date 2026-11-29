'use client';

import React, { useState, use } from 'react';
import Link from 'next/link';
import {
  Gamepad2,
  AlertTriangle,
  ArrowLeft,
  X,
  CheckCircle2,
  CreditCard,
} from 'lucide-react';
import { AppStore } from '../../../../lib/store';
import { useHydrated, useNow, useStoreBookings } from '../../../../lib/use-store';
import { SessionCountdown } from '../../../../components/timer/session-countdown';

interface BookingDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function BookingDetailPage({ params }: BookingDetailPageProps) {
  const { id } = use(params);
  const hydrated = useHydrated();
  const bookings = useStoreBookings();
  const nowMs = useNow(60_000);

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelSuccessMsg, setCancelSuccessMsg] = useState('');

  const booking = bookings.find((b) => b.id === id) || null;

  if (!hydrated) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center text-xs text-[#8E97AD]">
        Loading booking tracker...
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-white mb-2">Booking Not Found</h2>
        <Link
          href="/account"
          className="px-5 py-2.5 rounded-xl bg-[#2F6BFF] text-white text-xs font-bold"
        >
          Back to Bookings
        </Link>
      </div>
    );
  }

  const startMs = new Date(booking.start_at).getTime();
  const diffHours = (startMs - nowMs) / (1000 * 60 * 60);

  let refundPct = 100;
  let cancellationPolicyNote = '';

  if (diffHours >= 6) {
    refundPct = 100;
    cancellationPolicyNote =
      'Eligible for 100% full refund of paid advance (cancelled more than 6 hours prior to delivery).';
  } else if (diffHours > 0) {
    refundPct = 50;
    cancellationPolicyNote =
      '50% deduction applies (cancelled under 6 hours before delivery start).';
  } else {
    refundPct = 0;
    cancellationPolicyNote =
      'Rental period has already started or no-show. Advance is non-refundable.';
  }

  const advancePaid = booking.advance_inr ?? 100;
  const depositAmount = booking.deposit_inr ?? 1000;
  const totalRefundEligible = Math.round((advancePaid * refundPct) / 100);

  const handleConfirmCancel = () => {
    AppStore.updateBookingStatus(
      booking.code,
      'cancelled',
      `Cancelled by customer. Eligible advance refund: ₹${totalRefundEligible} (${cancellationPolicyNote})`
    );
    setCancelModalOpen(false);
    setCancelSuccessMsg(
      `Booking cancelled. Eligible UPI refund on ₹${advancePaid} advance: ₹${totalRefundEligible}.`
    );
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
        className="inline-flex items-center gap-1.5 text-xs text-[#8E97AD] hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Bookings
      </Link>

      {cancelSuccessMsg && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-950/40 border border-[#2EE59D]/40 text-[#2EE59D] text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{cancelSuccessMsg}</span>
        </div>
      )}

      {(booking.status === 'delivered' || Boolean(booking.session_started_at)) && (
        <div className="mb-8">
          <SessionCountdown booking={booking} compact={false} />
        </div>
      )}

      <div className="glass-panel p-6 sm:p-8 mb-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-extrabold text-white font-mono">{booking.code}</span>
              <span className="text-xs px-2.5 py-1 rounded-full uppercase font-extrabold bg-[#22E5FF]/20 text-[#22E5FF] border border-[#22E5FF]/30">
                {booking.status.replace('_', ' ')}
              </span>
            </div>
            <p className="text-xs text-[#8E97AD] mt-1">
              Booked on{' '}
              {new Date(booking.created_at).toLocaleString('en-IN', {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {booking.status === 'pending_payment' && (
              <Link
                href={`/book/pay/${booking.code}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold text-[#06070B] bg-gradient-to-r from-[#FFB020] to-[#22E5FF]"
              >
                <CreditCard className="w-3.5 h-3.5" />
                Pay ₹{advancePaid} Advance
              </Link>
            )}
            {booking.status !== 'cancelled' && booking.status !== 'completed' && (
              <button
                type="button"
                onClick={() => setCancelModalOpen(true)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-red-400 hover:text-red-300 bg-red-950/20 hover:bg-red-950/40 border border-red-500/20 transition-colors"
              >
                Cancel Booking
              </button>
            )}
          </div>
        </div>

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
                          ? 'bg-[#2EE59D] text-[#06070B]'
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="glass-panel p-6 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#8E97AD]">
            Session &amp; Payment Details
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between">
              <span className="text-[#8E97AD]">Plan:</span>
              <span className="font-bold text-white">{booking.plan_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#8E97AD]">Scheduled Delivery:</span>
              <span className="font-mono font-semibold text-[#22E5FF]">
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
              <span className="text-[#8E97AD]">Scheduled Collection:</span>
              <span className="font-mono font-semibold text-gray-300">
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
              <span className="text-[#8E97AD]">Delivery Address:</span>
              <span className="font-semibold text-white text-right max-w-[200px]">
                {booking.address}, {booking.delivery_area}
              </span>
            </div>
            <div className="pt-2 border-t border-white/10 flex justify-between font-mono">
              <span className="text-[#8E97AD]">Advance Token:</span>
              <span className="text-[#2EE59D] font-bold">₹{advancePaid}</span>
            </div>
            <div className="flex justify-between font-mono">
              <span className="text-[#8E97AD]">Due on Handover (inc. ₹{depositAmount} dep.):</span>
              <span className="text-white font-bold">
                ₹{(booking.balance_due_inr ?? booking.total_inr + depositAmount - advancePaid).toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#8E97AD]">
            Installed Games &amp; Add-ons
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
                <span className="text-[10px] uppercase font-bold text-[#8E97AD]">{g.tier}</span>
              </div>
            ))}
          </div>

          {booking.addons.length > 0 && (
            <div className="pt-3 border-t border-white/5">
              <span className="text-xs text-[#8E97AD] block mb-2">Extras:</span>
              {booking.addons.map((a, i) => (
                <div key={i} className="flex justify-between text-xs text-gray-300">
                  <span>
                    {a.name} (x{a.qty})
                  </span>
                  <span className="font-mono">₹{a.price_inr}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {cancelModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass-panel bg-[#0B0E17]/95 border-white/20 p-6 sm:p-8 max-w-md w-full relative shadow-2xl">
            <button
              type="button"
              aria-label="Close modal"
              onClick={() => setCancelModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              Cancel Booking Confirmation
            </h3>
            <p className="text-xs text-[#8E97AD] mb-4 leading-relaxed">
              Review your refund eligibility according to our published cancellation policy:
            </p>

            <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2 text-xs mb-6">
              <div className="flex justify-between text-gray-300">
                <span>Advance Paid:</span>
                <span className="font-mono">₹{advancePaid}</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Security Deposit (Uncollected / Refundable):</span>
                <span className="font-mono text-[#2EE59D]">₹{depositAmount}</span>
              </div>
              <div className="flex justify-between font-bold text-white pt-2 border-t border-white/10">
                <span>Eligible Refund Rate:</span>
                <span>{refundPct}%</span>
              </div>
              <div className="flex justify-between font-extrabold text-[#22E5FF] text-sm pt-1">
                <span>Advance Refund Amount:</span>
                <span className="font-mono">₹{totalRefundEligible}</span>
              </div>
              <p className="text-[11px] text-amber-300/80 pt-2 border-t border-white/5">
                {cancellationPolicyNote}
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="flex-1 py-3 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-500 shadow-md transition-colors"
              >
                Confirm Cancellation
              </button>
              <button
                type="button"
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
