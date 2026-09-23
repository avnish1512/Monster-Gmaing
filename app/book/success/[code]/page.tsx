'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  Gamepad2,
  MapPin,
  ShieldCheck,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { AppStore } from '../../../../lib/store';
import { Booking } from '../../../../lib/types';
import { DEFAULT_SETTINGS } from '../../../../lib/kolhapur-data';

interface SuccessPageProps {
  params: Promise<{ code: string }>;
}

export default function SuccessPage({ params }: SuccessPageProps) {
  const { code } = use(params);
  const [booking, setBooking] = useState<Booking | null>(null);

  useEffect(() => {
    // Fire festive celebration confetti
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#2F6BFF', '#22E5FF', '#B24BFF', '#2EE59D'],
      });
    } catch {
      // ignore
    }

    const found = AppStore.getBookingByCode(code);
    if (found) {
      setBooking(found);
    }
  }, [code]);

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
  const whatsappMsg = `Hello OO7 Gaming Kolhapur! I have submitted payment proof for booking code: ${booking.code}. Please verify and confirm my slot.`;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Top Card */}
      <div className="glass-panel p-8 text-center relative overflow-hidden mb-8 border-[#2EE59D]/40 shadow-2xl">
        <div className="w-16 h-16 rounded-2xl bg-[#2EE59D]/15 border border-[#2EE59D]/40 flex items-center justify-center text-[#2EE59D] mx-auto mb-4">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider mb-2 bg-[#2EE59D]/15 text-[#2EE59D] border border-[#2EE59D]/30">
          {isConfirmed ? 'Booking Confirmed ✓' : 'Payment Proof Submitted'}
        </span>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">
          {isConfirmed ? 'Your PS5 Rental is Confirmed!' : 'Thank You for Your Booking!'}
        </h1>

        <p className="text-xs sm:text-sm text-gray-300 max-w-md mx-auto mb-6 leading-relaxed">
          {isConfirmed
            ? 'Your payment was successfully verified! Our technician will arrive at your scheduled start time with your console.'
            : 'We received your UTR reference and screenshot. Our owner is checking official bank records and will confirm your slot shortly (usually within 15-30 minutes).'}
        </p>

        {/* Big Code Pill */}
        <div className="inline-flex flex-col items-center p-4 rounded-2xl bg-white/5 border border-white/10 mb-6">
          <span className="text-[11px] text-gray-400 uppercase tracking-wider">Your Booking Code</span>
          <span className="text-3xl font-extrabold text-[#22E5FF] font-mono tracking-widest mt-1">
            {booking.code}
          </span>
        </div>

        {/* WhatsApp Fast Track Button */}
        <div>
          <a
            href={`https://wa.me/${DEFAULT_SETTINGS.whatsapp_number}?text=${encodeURIComponent(whatsappMsg)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-bold text-[#07090F] bg-[#2EE59D] hover:bg-[#28c78a] shadow-lg shadow-[#2EE59D]/30 transition-transform hover:scale-105"
          >
            <MessageCircle className="w-4 h-4" />
            Notify Admin on WhatsApp for Instant Confirmation
          </a>
        </div>
      </div>

      {/* Booking Details Card */}
      <div className="glass-panel p-6 sm:p-8 space-y-6">
        <h3 className="text-base font-bold text-white pb-3 border-b border-white/10 flex items-center justify-between">
          <span>Booking Summary</span>
          <span className="text-xs text-gray-400 capitalize">Status: {booking.status.replace('_', ' ')}</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5">
            <Calendar className="w-4 h-4 text-[#22E5FF] mt-0.5" />
            <div>
              <span className="text-gray-400 block">Scheduled Start:</span>
              <span className="font-bold text-white">
                {new Date(booking.start_at).toLocaleString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true,
                })}
              </span>
              <span className="text-[10px] text-gray-400 block mt-0.5">
                Duration: {booking.plan_hours} Hours
              </span>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5">
            <MapPin className="w-4 h-4 text-[#2EE59D] mt-0.5" />
            <div>
              <span className="text-gray-400 block">Kolhapur Delivery:</span>
              <span className="font-bold text-white">{booking.delivery_area}</span>
              <span className="text-[10px] text-gray-400 block mt-0.5 line-clamp-1">
                {booking.address}
              </span>
            </div>
          </div>
        </div>

        {/* Games list */}
        <div>
          <span className="text-xs font-semibold text-gray-400 block mb-2">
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

        {/* Security deposit note */}
        <div className="p-4 rounded-xl bg-[#2F6BFF]/10 border border-[#2F6BFF]/30 text-xs text-gray-300 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#22E5FF] shrink-0 mt-0.5" />
          <span>
            <strong>Refund Reminder:</strong> The ₹3,000 security deposit will be inspected and returned directly to your UPI ID or in cash upon equipment pickup by our technician.
          </span>
        </div>

        {/* Links */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10">
          <Link
            href={`/account/bookings/${booking.id}`}
            className="text-xs font-semibold text-[#22E5FF] hover:underline flex items-center gap-1"
          >
            View Live Booking Tracker <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/"
            className="text-xs text-gray-400 hover:text-white"
          >
            Return to Homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
