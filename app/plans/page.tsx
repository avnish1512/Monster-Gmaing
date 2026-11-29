'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Zap, Gamepad2, Plus, Minus, ArrowRight } from 'lucide-react';
import { DEFAULT_SETTINGS, INITIAL_PLANS } from '../../lib/kolhapur-data';
import { useHydrated, useLanguage, useStorePlans, useStoreSettings } from '../../lib/use-store';

export default function PlansPage() {
  const hydrated = useHydrated();
  const lang = useLanguage();
  const settings = useStoreSettings();
  const plans = useStorePlans();

  const [selectedHours, setSelectedHours] = useState<number>(3);
  const [extraControllers, setExtraControllers] = useState<number>(0);

  const activeLang = hydrated ? lang : 'en';
  const ratePerHour = hydrated ? settings.price_per_hour_inr : DEFAULT_SETTINGS.price_per_hour_inr;
  const controllerFeePerUnit = hydrated
    ? settings.extra_controller_fee_inr
    : DEFAULT_SETTINGS.extra_controller_fee_inr;
  const deposit = hydrated ? settings.default_deposit_inr : DEFAULT_SETTINGS.default_deposit_inr;
  const activePlans = (hydrated ? plans : INITIAL_PLANS).filter((p) => p.is_active);

  const rentalTotal = selectedHours * ratePerHour;
  const controllerFee = extraControllers * controllerFeePerUnit;
  const grandTotal = rentalTotal + controllerFee + deposit;
  const balanceAtHandover = Math.max(0, grandTotal - 100);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 mb-3">
          <Zap className="w-3.5 h-3.5" />
          Flat ₹{ratePerHour} / Hour • Free Kolhapur Delivery
        </span>
        <h1 className="font-heading text-3xl sm:text-5xl font-extrabold text-white mb-4">
          {activeLang === 'mr' ? (
            <>
              सोपे तासांचे दर. <span className="text-[#FFB020]">कोणतेही छुपे शुल्क नाही.</span>
            </>
          ) : (
            <>
              Simple Hourly Rates. <span className="text-[#FFB020]">Zero Complicated Tiers.</span>
            </>
          )}
        </h1>
        <p className="text-[#BAC3D6] text-sm sm:text-base leading-relaxed">
          Base rental starts at 3 hours (₹{ratePerHour * 3}). Every booking includes PlayStation Plus Extra titles,
          100% Free Doorstep Delivery, and a ₹{deposit.toLocaleString('en-IN')} refundable deposit.
        </p>
      </div>

      {/* Live Calculator Card */}
      <div className="glass-panel p-6 sm:p-10 mb-16 max-w-3xl mx-auto border-[#FFB020]/35">
        <h2 className="font-heading text-xl font-extrabold text-white mb-1 text-center">
          Interactive Rental Calculator
        </h2>
        <p className="text-xs text-[#8E97AD] text-center mb-6">
          Adjust hours and extra controllers to lock your exact rate before picking a delivery slot.
        </p>

        {/* Preset Hour Chips */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
          {[3, 4, 6, 8, 12, 24].map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => setSelectedHours(h)}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
                selectedHours === h
                  ? 'bg-gradient-to-r from-[#FFB020] to-[#22E5FF] text-[#06070B] shadow-lg scale-105'
                  : 'bg-white/[0.04] hover:bg-white/[0.09] text-gray-300 border border-white/10'
              }`}
            >
              {h} Hours (₹{h * ratePerHour})
            </button>
          ))}
        </div>

        {/* Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between">
            <div>
              <span className="text-xs text-[#8E97AD] block">Playing Time</span>
              <span className="text-lg font-extrabold text-white">{selectedHours} Hours</span>
              <span className="text-[11px] font-mono text-[#22E5FF] block">
                ₹{rentalTotal.toLocaleString('en-IN')} (@ ₹{ratePerHour}/hr)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease hours"
                onClick={() => setSelectedHours((h) => Math.max(3, h - 1))}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-mono font-extrabold text-white text-base w-6 text-center">
                {selectedHours}
              </span>
              <button
                type="button"
                aria-label="Increase hours"
                onClick={() => setSelectedHours((h) => Math.min(72, h + 1))}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between">
            <div>
              <span className="text-xs text-[#8E97AD] block">Extra Wireless Controllers</span>
              <span className="text-lg font-extrabold text-white">
                {extraControllers === 0
                  ? '1 Included'
                  : `+${extraControllers} Extra (${extraControllers + 1} Total)`}
              </span>
              <span className="text-[11px] font-mono text-[#2EE59D] block">
                {extraControllers === 0
                  ? 'Free with console'
                  : `+₹${controllerFee} (₹${controllerFeePerUnit} each)`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease controllers"
                onClick={() => setExtraControllers((c) => Math.max(0, c - 1))}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-mono font-extrabold text-white text-base w-6 text-center">
                {extraControllers}
              </span>
              <button
                type="button"
                aria-label="Increase controllers"
                onClick={() => setExtraControllers((c) => Math.min(3, c + 1))}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Itemized summary */}
        <div className="p-5 rounded-2xl bg-[#06070B]/90 border border-white/10 space-y-2.5 text-xs mb-6 font-mono">
          <div className="flex justify-between text-gray-300">
            <span>{selectedHours} Hours PS5 Rental (@ ₹{ratePerHour}/hr):</span>
            <span className="font-bold text-white">₹{rentalTotal.toLocaleString('en-IN')}</span>
          </div>
          {extraControllers > 0 && (
            <div className="flex justify-between text-gray-300">
              <span>
                {extraControllers} Extra Controller(s) (@ ₹{controllerFeePerUnit} each):
              </span>
              <span className="font-bold text-white">₹{controllerFee.toLocaleString('en-IN')}</span>
            </div>
          )}
          <div className="flex justify-between text-gray-300">
            <span>Kolhapur Doorstep Delivery &amp; Setup:</span>
            <span className="font-bold text-[#2EE59D]">100% FREE</span>
          </div>
          <div className="flex justify-between text-gray-300">
            <span>Refundable Security Deposit:</span>
            <span className="font-bold text-[#FFB020]">
              ₹{deposit.toLocaleString('en-IN')} (Returned at pickup)
            </span>
          </div>
          <div className="pt-3 border-t border-white/10 flex justify-between items-baseline">
            <span className="text-sm font-sans font-extrabold text-white">Total Session Value:</span>
            <span className="text-2xl sm:text-3xl font-extrabold text-[#FFB020]">
              ₹{grandTotal.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="flex justify-between items-center text-[11px] text-[#22E5FF] pt-1">
            <span>Pay ₹100 online to lock slot</span>
            <span>₹{balanceAtHandover.toLocaleString('en-IN')} due at doorstep</span>
          </div>
        </div>

        <Link
          href={`/book?hours=${selectedHours}&controllers=${extraControllers}`}
          className="w-full py-3.5 rounded-xl text-center text-xs font-extrabold text-[#06070B] bg-gradient-to-r from-[#FFB020] to-[#22E5FF] shadow-lg shadow-[#FFB020]/20 hover:scale-[1.01] transition-transform flex items-center justify-center gap-2"
        >
          <span>
            Book {selectedHours} Hours (Pay ₹100 Advance Now)
          </span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Preset Duration Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
        {activePlans.slice(0, 6).map((plan) => {
          const planPrice = plan.hours * ratePerHour;
          return (
            <div
              key={plan.id}
              className="glass-panel p-6 sm:p-7 flex flex-col justify-between hover:border-[#22E5FF]/40 transition-all duration-300"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono font-extrabold uppercase px-2.5 py-1 rounded-md bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30">
                    {plan.hours} Hours
                  </span>
                  <span className="text-xs font-mono text-[#8E97AD]">₹{ratePerHour} / hr</span>
                </div>

                <h3 className="font-heading text-xl font-extrabold text-white">{plan.tagline}</h3>
                <p className="text-xs text-[#8E97AD] mt-1 mb-5">
                  Includes console, HDMI 2.1 cable, 1 controller, and full PS Plus access.
                </p>

                <div className="mb-5 p-4 rounded-xl bg-white/[0.04] border border-white/[0.06]">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-3xl font-extrabold text-white">
                      ₹{planPrice.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs text-[#8E97AD]">Rental fee</span>
                  </div>
                  <p className="text-[11px] text-[#2EE59D] mt-1 font-semibold">
                    + ₹{deposit.toLocaleString('en-IN')} Refundable Deposit • FREE Delivery
                  </p>
                </div>

                <ul className="space-y-2.5 mb-7">
                  {plan.features?.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-[#BAC3D6]">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#2EE59D]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={`/book?hours=${plan.hours}`}
                className="w-full py-3 rounded-xl text-center text-xs font-extrabold text-[#06070B] bg-gradient-to-r from-[#FFB020] to-[#22E5FF] shadow-md hover:scale-[1.02] transition-transform block"
              >
                Book {plan.hours} Hours
              </Link>
            </div>
          );
        })}
      </div>

      {/* Controller Addon Info */}
      <div className="glass-panel p-6 sm:p-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#FFB020]/15 border border-[#FFB020]/30 flex items-center justify-center text-[#FFB020] shrink-0">
              <Gamepad2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white mb-1">
                Need Extra Wireless Controllers? (₹{controllerFeePerUnit} each)
              </h3>
              <p className="text-xs text-[#8E97AD] leading-relaxed max-w-xl">
                1 controller is included free with every rental. Add up to 3 extra wireless controllers
                (₹{controllerFeePerUnit} each) during booking for 4-player battles in EA Sports FC, Tekken 8, and WWE 2K24.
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
