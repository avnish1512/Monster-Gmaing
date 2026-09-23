'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Sparkles,
  Zap,
  ShieldCheck,
  Gamepad2,
  Info,
  MapPin,
  ArrowRight,
  Clock,
  Plus,
  Minus,
} from 'lucide-react';
import { INITIAL_PLANS, INITIAL_ADDONS, KOLHAPUR_AREAS } from '../../lib/kolhapur-data';

export default function PlansPage() {
  const [selectedHours, setSelectedHours] = useState<number>(3);
  const [extraControllers, setExtraControllers] = useState<number>(0);

  const ratePerHour = 200;
  const rentalTotal = selectedHours * ratePerHour;
  const controllerFee = extraControllers * 100;
  const deposit = 1000;
  const grandTotal = rentalTotal + controllerFee + deposit;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 mb-3">
          <Zap className="w-3.5 h-3.5" />
          Flat ₹200 / Hour • Free Delivery
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-white mb-4">
          Simple Hourly Rates. <span className="text-[#FFB020]">Zero Complicated Tiers.</span>
        </h1>
        <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
          At OO7 Gaming, you simply choose the hours you want to play. Base rental starts at 3 hours (₹600).
          Includes full access to our PlayStation Plus catalogue and 100% Free Doorstep Delivery.
        </p>
      </div>

      {/* Live Calculator Card */}
      <div className="glass-panel p-6 sm:p-10 mb-16 max-w-3xl mx-auto border-[#FFB020]/40 shadow-2xl">
        <h3 className="text-xl font-extrabold text-white mb-2 text-center">
          Interactive Rental Calculator
        </h3>
        <p className="text-xs text-gray-400 text-center mb-6">
          Adjust hours and controllers below to see your exact session breakdown.
        </p>

        {/* Preset Hour Chips */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
          {[3, 4, 6, 8, 12, 24].map((h) => (
            <button
              key={h}
              onClick={() => setSelectedHours(h)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                selectedHours === h
                  ? 'bg-gradient-to-r from-[#FFB020] to-[#22E5FF] text-[#07090F] shadow-lg scale-105'
                  : 'bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10'
              }`}
            >
              {h} Hours (₹{h * 200})
            </button>
          ))}
        </div>

        {/* Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
            <div>
              <span className="text-xs text-gray-400 block">Playing Time:</span>
              <span className="text-lg font-black text-white">{selectedHours} Hours</span>
              <span className="text-[11px] text-[#22E5FF] block">
                ₹{rentalTotal} (@ ₹200/hr)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedHours((h) => Math.max(3, h - 1))}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-extrabold text-white text-base w-6 text-center">
                {selectedHours}
              </span>
              <button
                onClick={() => setSelectedHours((h) => Math.min(72, h + 1))}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
            <div>
              <span className="text-xs text-gray-400 block">Extra DualSense Controllers:</span>
              <span className="text-lg font-black text-white">
                {extraControllers === 0 ? '1 Controller (Included)' : `+${extraControllers} Extra (Total ${extraControllers + 1})`}
              </span>
              <span className="text-[11px] text-[#2EE59D] block">
                {extraControllers === 0 ? 'Free with console' : `+₹${controllerFee} (₹100 each)`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setExtraControllers((c) => Math.max(0, c - 1))}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-extrabold text-white text-base w-6 text-center">
                {extraControllers}
              </span>
              <button
                onClick={() => setExtraControllers((c) => Math.min(3, c + 1))}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Itemized summary */}
        <div className="p-5 rounded-2xl bg-[#07090F]/90 border border-white/10 space-y-2.5 text-xs mb-6">
          <div className="flex justify-between text-gray-300">
            <span>{selectedHours} Hours PS5 Rental (@ ₹200/hr):</span>
            <span className="font-bold text-white">₹{rentalTotal}</span>
          </div>
          {extraControllers > 0 && (
            <div className="flex justify-between text-gray-300">
              <span>{extraControllers} Extra Controller(s) (@ ₹100 each):</span>
              <span className="font-bold text-white">₹{controllerFee}</span>
            </div>
          )}
          <div className="flex justify-between text-gray-300">
            <span>Kolhapur Doorstep Delivery & Setup:</span>
            <span className="font-bold text-[#2EE59D]">100% FREE</span>
          </div>
          <div className="flex justify-between text-gray-300">
            <span>Refundable Security Deposit:</span>
            <span className="font-bold text-[#FFB020]">₹{deposit} (Returned at collection)</span>
          </div>
          <div className="pt-3 border-t border-white/10 flex justify-between items-baseline">
            <span className="text-sm font-extrabold text-white">Total Amount Due:</span>
            <span className="text-2xl sm:text-3xl font-black text-[#FFB020]">₹{grandTotal}</span>
          </div>
        </div>

        <Link
          href={`/book?hours=${selectedHours}`}
          className="w-full py-3.5 rounded-xl text-center text-xs font-black text-[#07090F] bg-gradient-to-r from-[#FFB020] to-[#22E5FF] shadow-lg shadow-[#FFB020]/20 hover:scale-[1.01] transition-transform block"
        >
          Book {selectedHours} Hours for ₹{grandTotal} (Includes ₹1,000 Deposit) →
        </Link>
      </div>

      {/* Preset Duration Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
        {INITIAL_PLANS.slice(0, 3).map((plan) => (
          <div
            key={plan.id}
            className="glass-panel p-6 sm:p-8 flex flex-col justify-between hover:border-[#FFB020]/40 transition-all duration-300"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-extrabold uppercase px-2.5 py-1 rounded-md bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30">
                  {plan.hours} Hours
                </span>
                <span className="text-xs text-gray-400 font-medium">₹200 / hr</span>
              </div>

              <h3 className="text-2xl font-extrabold text-white">{plan.tagline}</h3>
              <p className="text-xs text-gray-400 mt-1 mb-6">
                Includes PS5 console, cables, 1 controller, and full PS Plus game access.
              </p>

              <div className="mb-6 p-4 rounded-xl bg-white/5 border border-white/5">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-black text-white">₹{plan.price_inr}</span>
                  <span className="text-xs text-gray-400">Rental fee</span>
                </div>
                <p className="text-[11px] text-[#2EE59D] mt-1 font-semibold">
                  + ₹1,000 Refundable Deposit • FREE Delivery
                </p>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features?.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-gray-300">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#2EE59D]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={`/book?hours=${plan.hours}`}
              className="w-full py-3.5 rounded-xl text-center text-xs font-black text-[#07090F] bg-gradient-to-r from-[#FFB020] to-[#22E5FF] shadow-md hover:scale-[1.02] transition-transform"
            >
              Book {plan.hours} Hours
            </Link>
          </div>
        ))}
      </div>

      {/* Controller Addon Info */}
      <div className="glass-panel p-6 sm:p-8 mb-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#FFB020]/15 border border-[#FFB020]/30 flex items-center justify-center text-[#FFB020] shrink-0">
              <Gamepad2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white mb-1">
                Need Extra DualSense Controllers? (₹100 each)
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed max-w-xl">
                1 controller is included free with every rental. Add up to 3 extra wireless controllers (₹100 each) during booking to enjoy 4-player battles in FIFA, Tekken, and Mortal Kombat.
              </p>
            </div>
          </div>
          <Link
            href="/book"
            className="shrink-0 px-6 py-3 rounded-xl text-xs font-bold text-white bg-white/10 hover:bg-white/15 border border-white/15 transition-colors"
          >
            Start Booking →
          </Link>
        </div>
      </div>
    </div>
  );
}
