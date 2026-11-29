'use client';

import React, { useEffect, useRef, use } from 'react';
import Link from 'next/link';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  MessageCircle,
  Gamepad2,
  MapPin,
  ShieldCheck,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { DEFAULT_SETTINGS } from '../../../../lib/kolhapur-data';
import { useHydrated, useStoreBookings } from '../../../../lib/use-store';

interface SuccessPageProps {
  params: Promise<{ code: string }>;
}

export default function SuccessPage({ params }: SuccessPageProps) {
  const { code } = use(params);
  const hydrated = useHydrated();
  const bookings = useStoreBookings();
  const firedRef = useRef(false);

  const booking = bookings.find((b) => b.code.toUpperCase() === code.toUpperCase()) || null;

  useEffect(() => {
    if (!hydrated || !booking || firedRef.current) return;
    firedRef.current = true;
    try {
      confetti({
        particleCount: 70,
        spread: 65,
        origin: { y: 0.6 },
        colors: ['#2F6BFF', '#22E5FF', '#FFB020', '#2EE59D'],
      });
    } catch {
      // ignore
    }
  }, [hydrated, booking]);

  if (!hydrated) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center text-xs text-[#8E97AD]">
        Loading booking confirmation...
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-white mb-2">Booking Not Found</h2>
        <Link href="/" className="px-6 py-2.5 rounded-xl bg-[#2F6BFF] text-white text-xs font-bold">
          Go Home
        </Link>
      </div>
    );
  }

  const isConfirmed = booking.status === 'confirmed';
  const depositAmount = booking.deposit_inr ?? DEFAULT_SETTINGS.default_deposit_inr;
  const advancePaid = booking.advance_inr ?? 100;
  const balanceOnDelivery =
    booking.balance_due_inr ?? Math.max(0, booking.total_inr + depositAmount - advancePaid);

  const whatsappMsg = `Hello OO7 Gaming Kolhapur! I have submitted ₹${advancePaid} advance payment proof for booking code: ${booking.code}. Please verify and confirm my slot.`;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="glass-panel p-8 text-center relative overflow-hidden mb-8 border-[#2EE59D]/40 shadow-2xl">
        <div className="w-16 h-16 rounded-2xl bg-[#2EE59D]/15 border border-[#2EE59D]/40 flex items-center justify-center text-[#2EE59D] mx-auto mb-4">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-extrabold uppercase tracking-wider mb-2 bg-[#2EE59D]/15 text-[#2EE59D] border border-[#2EE59D]/30">
          {isConfirmed ? 'Booking Confirmed ✓' : 'Payment Proof Submitted'}
        </span>

        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white mb-2">
          {isConfirmed ? 'Your PS5 Rental is Confirmed!' : 'Thank You for Your Booking!'}
        </h1>

        <p className="text-xs sm:text-sm text-[#BAC3D6] max-w-md mx-auto mb-6 leading-relaxed">
          {isConfirmed
            ? 'Your payment has been verified! Our technician will arrive at your scheduled start time with your console.'
            : 'We received your UTR reference and screenshot. Our owner is verifying the transaction and will confirm your slot shortly (usually within 15–30 minutes).'}
        </p>

        <div className="inline-flex flex-col items-center p-4 rounded-2xl bg-white/5 border border-white/10 mb-6">
          <span className="text-[11px] text-[#8E97AD] uppercase tracking-wider">
            Your Booking Code
          </span>
          <span className="text-3xl font-extrabold text-[#22E5FF] font-mono tracking-widest mt-1">
            {booking.code}
          </span>
        </div>

        <div>
          <a
            href={`https://wa.me/${DEFAULT_SETTINGS.whatsapp_number}?text=${encodeURIComponent(
              whatsappMsg
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-bold text-[#06070B] bg-[#2EE59D] hover:bg-[#28c78a] shadow-lg transition-transform hover:scale-105"
          >
            <MessageCircle className="w-4 h-4" />
            Notify Admin on WhatsApp for Instant Confirmation
          </a>
        </div>
      </div>

      <div className="glass-panel p-6 sm:p-8 space-y-6">
        <div className="pb-3 border-b border-white/10 flex items-center justify-between">
          <h2 className="text-base font-bold text-white">Booking Summary</h2>
          <span className="text-xs font-mono text-[#22E5FF] capitalize">
            Status: {booking.status.replace('_', ' ')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white/5">
            <Calendar className="w-4 h-4 text-[#22E5FF] mt-0.5" />
            <div>
              <span className="text-[#8E97AD] block">Scheduled Start:</span>
              <span className="font-bold text-white">
                {new Date(booking.start_at).toLocaleString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true,
                })}
              </span>
              <span className="text-[10px] text-[#8E97AD] block mt-0.5">
                Duration: {booking.plan_hours} Hours
              </span>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white/5">
            <MapPin className="w-4 h-4 text-[#2EE59D] mt-0.5" />
            <div>
              <span className="text-[#8E97AD] block">Kolhapur Delivery:</span>
              <span className="font-bold text-white">{booking.delivery_area}</span>
              <span className="text-[10px] text-[#8E97AD] block mt-0.5 line-clamp-1">
                {booking.address}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-[#06070B]/70 border border-white/10 text-xs font-mono">
          <div>
            <span className="text-[10px] font-sans text-[#8E97AD] block">Advance Paid</span>
            <span className="font-bold text-[#2EE59D]">₹{advancePaid}</span>
          </div>
          <div>
            <span className="text-[10px] font-sans text-[#8E97AD] block">Due at Handover</span>
            <span className="font-bold text-white">
              ₹{balanceOnDelivery.toLocaleString('en-IN')}
            </span>
          </div>
          <div>
            <span className="text-[10px] font-sans text-[#8E97AD] block">Refundable Deposit</span>
            <span className="font-bold text-[#FFB020]">
              ₹{depositAmount.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div>
          <span className="text-xs font-semibold text-[#8E97AD] block mb-2">
            Selected Games to Pre-Install:
          </span>
          <div className="flex flex-wrap gap-2">
            {booking.games.map((g) => (
              <span
                key={g.id}
                className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-medium text-white flex items-center gap-1.5"
              >
                <Gamepad2 className="w-3.5 h-3.5 text-[#22E5FF]" />
                {g.title}
              </span>
            ))}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#2F6BFF]/10 border border-[#2F6BFF]/30 text-xs text-[#BAC3D6] flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#22E5FF] shrink-0 mt-0.5" />
          <span>
            <strong>Deposit Refund Reminder:</strong> Your ₹{depositAmount.toLocaleString('en-IN')}{' '}
            security deposit is inspected and returned directly via UPI or cash upon pickup by our
            technician.
          </span>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10">
          <Link
            href={`/account/bookings/${booking.id}`}
            className="text-xs font-semibold text-[#22E5FF] hover:underline flex items-center gap-1"
          >
            View Live Booking Tracker <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link href="/" className="text-xs text-[#8E97AD] hover:text-white">
            Return to Homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
