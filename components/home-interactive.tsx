'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ChevronRight,
  Users,
  ChevronDown,
  MessageCircle,
  Plus,
  Minus,
  Crown,
  Zap,
  MapPin,
  CalendarDays,
  ArrowRight,
  Clock,
} from 'lucide-react';
import {
  DEFAULT_SETTINGS,
  INITIAL_GAMES,
  KOLHAPUR_AREAS,
  TRANSLATIONS,
} from '../lib/kolhapur-data';
import { calculateDaySlots } from '../lib/availability';
import {
  useBlockedDates,
  useHydrated,
  useLanguage,
  useNow,
  useStoreBookings,
  useStoreConsoles,
  useStoreGames,
  useStoreSettings,
} from '../lib/use-store';
import type { Plan } from '../lib/types';

export default function HomeInteractive() {
  const hydrated = useHydrated();
  const lang = useLanguage();
  const settings = useStoreSettings();
  const bookings = useStoreBookings();
  const consoles = useStoreConsoles();
  const games = useStoreGames();
  const blockedDates = useBlockedDates();
  const nowMs = useNow(60_000);

  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [calcHours, setCalcHours] = useState<number>(3);
  const [calcControllers, setCalcControllers] = useState<number>(0);
  const [slotPreviewDay, setSlotPreviewDay] = useState<'today' | 'tomorrow'>('tomorrow');

  const activeLang = hydrated ? lang : 'en';
  const t = TRANSLATIONS[activeLang];

  const hourlyRate = hydrated ? settings.price_per_hour_inr : DEFAULT_SETTINGS.price_per_hour_inr;
  const extraCtrlFee = hydrated
    ? settings.extra_controller_fee_inr
    : DEFAULT_SETTINGS.extra_controller_fee_inr;
  const deposit = hydrated ? settings.default_deposit_inr : DEFAULT_SETTINGS.default_deposit_inr;

  const rentalFee = calcHours * hourlyRate;
  const controllersFee = calcControllers * extraCtrlFee;
  const totalDue = rentalFee + controllersFee + deposit;
  const balanceAtHandover = Math.max(0, totalDue - 100);

  // Live availability preview for Today or Tomorrow
  const previewSlots = useMemo(() => {
    if (nowMs <= 0) return [];
    const baseDate = new Date(nowMs);
    if (slotPreviewDay === 'tomorrow') {
      baseDate.setDate(baseDate.getDate() + 1);
    }
    const plan: Plan = {
      id: `hours-${calcHours}`,
      tier: 'standard',
      hours: calcHours,
      price_inr: calcHours * hourlyRate,
      is_active: true,
    };
    return calculateDaySlots(
      baseDate,
      plan,
      bookings,
      consoles,
      settings.buffer_minutes,
      settings.opening_hours_start,
      settings.opening_hours_end,
      new Date(nowMs),
      blockedDates
    );
  }, [
    nowMs,
    slotPreviewDay,
    calcHours,
    hourlyRate,
    bookings,
    consoles,
    settings.buffer_minutes,
    settings.opening_hours_start,
    settings.opening_hours_end,
    blockedDates,
  ]);

  const availablePreviewSlots = previewSlots.filter((s) => s.isAvailable);
  const catalogGames = (hydrated ? games : INITIAL_GAMES).filter((g) => g.is_available);
  const psPlusGames = catalogGames.filter((g) => g.is_ps_plus);

  const faqs = [
    {
      q: 'How much does it cost to rent a PS5 from OO7 Gaming?',
      qMr: 'OO7 Gaming कडून PS5 भाड्याने घेण्याचे दर काय आहेत?',
      a: `Rental is flat ₹${hourlyRate} per hour (minimum 3 hours = ₹${hourlyRate * 3}). Doorstep delivery across Kolhapur is 100% FREE. Only ₹100 UPI advance locks your slot, and the ₹${deposit.toLocaleString('en-IN')} security deposit is fully refunded at pickup.`,
      aMr: `भाडे दर फक्त ₹${hourlyRate} प्रति तास आहे (किमान ३ तास = ₹${hourlyRate * 3}). संपूर्ण कोल्हापुरात होम डिलिव्हरी १००% मोफत आहे! स्लॉट बुक करण्यासाठी फक्त ₹१०० अ‍ॅडव्हान्स द्यावा लागतो आणि ₹${deposit.toLocaleString('en-IN')} अनामत रक्कम लगेच परत मिळते.`,
    },
    {
      q: `When is the ₹${deposit.toLocaleString('en-IN')} security deposit refunded?`,
      qMr: 'सुरक्षा अनामत रक्कम कधी परत मिळते?',
      a: `The ₹${deposit.toLocaleString('en-IN')} security deposit is refunded immediately via UPI or cash as soon as our technician inspects the console and accessories at collection time.`,
      aMr: 'खेळ संपल्यावर कॉन्सोल आणि कंट्रोलरची जागेवर तपासणी करून अनामत रक्कम त्वरित UPI द्वारे किंवा रोख परत दिली जाते.',
    },
    {
      q: 'Are PlayStation Plus Extra games included?',
      qMr: 'PlayStation Plus चे गेम्स समाविष्ट आहेत का?',
      a: 'Yes! Top PS Plus titles — including Ghost of Tsushima, Horizon Forbidden West, Demon’s Souls, Spider-Man: Miles Morales, Returnal, and EA Sports FC — are pre-installed and ready to play.',
      aMr: 'होय! Ghost of Tsushima, Horizon Forbidden West, Demon’s Souls, Spider-Man आणि EA Sports FC यांसारखे सर्व प्रसिद्ध गेम्स आधीच इन्स्टॉल केलेले असतात.',
    },
    {
      q: 'How much are extra controllers?',
      qMr: 'अतिरिक्त कंट्रोलरचे शुल्क किती आहे?',
      a: `1 wireless controller is included free with every rental. Additional controllers for 2 to 4 player couch battles are ₹${extraCtrlFee} each for the full session.`,
      aMr: `१ कंट्रोलर मोफत मिळतो. २ ते ४ मित्रांसोबत खेळण्यासाठी अतिरिक्त कंट्रोलर संपूर्ण सत्रासाठी फक्त ₹${extraCtrlFee} प्रत्येकी आहे.`,
    },
    {
      q: 'Is delivery really free anywhere in Kolhapur?',
      qMr: 'डिलिव्हरी खरंच संपूर्ण कोल्हापुरात मोफत आहे का?',
      a: 'Yes! 100% FREE doorstep delivery and return pickup across Rajarampuri, Shahupuri, Tarabai Park, Rankala, Kasba Bawada, Vidyanagar, and outskirts like Atigre and Shiroli MIDC.',
      aMr: 'होय! राजारामपुरी, शाहूपुरी, ताराबाई पार्क, रंकाळा, कसबा बावडा आणि अतिग्रेपर्यंत संपूर्ण कोल्हापुरात मोफत डिलिव्हरी आणि पिकअप उपलब्ध आहे.',
    },
  ];

  return (
    <>
      {/* LIVE HOURLY ESTIMATOR & SLOT AVAILABILITY PREVIEW */}
      <section className="py-16 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Interactive Rental Calculator (7 cols) */}
            <div className="lg:col-span-7 glass-panel p-6 sm:p-8 border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-bold uppercase bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30">
                  <Zap className="w-3.5 h-3.5" /> Live Session Calculator
                </span>
                <span className="text-xs font-mono text-[#2EE59D]">
                  Flat ₹{hourlyRate}/hr • Free Kolhapur Delivery
                </span>
              </div>

              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-white mb-2">
                {activeLang === 'mr'
                  ? 'तुम्हाला किती तास खेळायचे आहे?'
                  : 'Configure Your Session'}
              </h2>
              <p className="text-xs sm:text-sm text-[#8E97AD] mb-6">
                Pick duration and extra controllers. Reserve your slot with ₹100 UPI advance today.
              </p>

              {/* Quick Hour Pills */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-6">
                {[3, 4, 6, 8, 12, 24].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setCalcHours(h)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-mono font-bold transition-all ${
                      calcHours === h
                        ? 'bg-gradient-to-r from-[#FFB020] to-[#22E5FF] text-[#06070B] shadow-lg shadow-[#FFB020]/20'
                        : 'bg-white/[0.04] hover:bg-white/[0.09] text-[#BAC3D6] border border-white/10'
                    }`}
                  >
                    {h}h • ₹{h * hourlyRate}
                  </button>
                ))}
              </div>

              {/* Steppers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-mono uppercase text-[#8E97AD] block">
                      Duration
                    </span>
                    <span className="text-lg font-extrabold text-white">{calcHours} Hours</span>
                    <span className="text-xs font-mono text-[#22E5FF] block">
                      ₹{rentalFee.toLocaleString('en-IN')} (@ ₹{hourlyRate}/hr)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCalcHours((h) => Math.max(3, h - 1))}
                      aria-label="Decrease rental hours"
                      className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="font-mono font-bold text-white text-base w-7 text-center">
                      {calcHours}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCalcHours((h) => Math.min(72, h + 1))}
                      aria-label="Increase rental hours"
                      className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-mono uppercase text-[#8E97AD] block">
                      Controllers
                    </span>
                    <span className="text-lg font-extrabold text-white">
                      {calcControllers + 1} Total
                    </span>
                    <span className="text-xs font-mono text-[#2EE59D] block">
                      {calcControllers === 0
                        ? '1 Included Free'
                        : `+${calcControllers} Extra (+₹${controllersFee})`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCalcControllers((c) => Math.max(0, c - 1))}
                      aria-label="Decrease extra controllers"
                      className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="font-mono font-bold text-white text-base w-7 text-center">
                      {calcControllers}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCalcControllers((c) => Math.min(3, c + 1))}
                      aria-label="Increase extra controllers"
                      className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Price Summary Footer */}
              <div className="p-5 rounded-2xl bg-[#06070B]/90 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#8E97AD] font-mono">
                    <span>Rental: ₹{rentalFee}</span>
                    <span>•</span>
                    <span>Controllers: ₹{controllersFee}</span>
                    <span>•</span>
                    <span className="text-[#2EE59D]">Delivery: FREE</span>
                  </div>
                  <div className="flex items-baseline gap-3 mt-1.5">
                    <span className="text-2xl sm:text-3xl font-heading font-extrabold text-white font-mono">
                      ₹{totalDue.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs text-[#FFB020]">
                      (inc. ₹{deposit.toLocaleString('en-IN')} refundable deposit)
                    </span>
                  </div>
                  <p className="text-[11px] text-[#22E5FF] mt-1 font-mono">
                    Pay ₹100 advance online • ₹{balanceAtHandover.toLocaleString('en-IN')} at doorstep
                  </p>
                </div>

                <Link
                  href={`/book?hours=${calcHours}&controllers=${calcControllers}`}
                  className="px-6 py-3.5 rounded-xl text-xs font-extrabold text-[#06070B] bg-gradient-to-r from-[#FFB020] to-[#22E5FF] shadow-lg hover:scale-[1.02] transition-transform text-center shrink-0 inline-flex items-center justify-center gap-1.5"
                >
                  Book {calcHours} Hours <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Right: Live Instant Slot Availability Preview (5 cols) */}
            <div className="lg:col-span-5 glass-panel p-6 sm:p-7 border-[#22E5FF]/20">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-[#22E5FF]" />
                  <h3 className="text-base font-extrabold text-white">
                    Live Delivery Slots
                  </h3>
                </div>
                <div className="flex items-center p-1 rounded-xl bg-white/[0.04] border border-white/10">
                  <button
                    type="button"
                    onClick={() => setSlotPreviewDay('today')}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all ${
                      slotPreviewDay === 'today'
                        ? 'bg-[#22E5FF] text-[#06070B]'
                        : 'text-[#8E97AD] hover:text-white'
                    }`}
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlotPreviewDay('tomorrow')}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all ${
                      slotPreviewDay === 'tomorrow'
                        ? 'bg-[#22E5FF] text-[#06070B]'
                        : 'text-[#8E97AD] hover:text-white'
                    }`}
                  >
                    Tomorrow
                  </button>
                </div>
              </div>

              <p className="text-xs text-[#8E97AD] mb-4">
                Showing live open slots for a <strong className="text-white">{calcHours}-hour</strong> session across our Kolhapur fleet.
              </p>

              {!hydrated ? (
                <div className="grid grid-cols-3 gap-2">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-12 rounded-xl bg-white/[0.04] animate-pulse border border-white/5"
                    />
                  ))}
                </div>
              ) : previewSlots.length === 0 ? (
                <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 text-center text-xs text-[#8E97AD]">
                  This date is currently closed or blocked. Check tomorrow or open the full booking calendar.
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {previewSlots.slice(0, 9).map((slot) =>
                    slot.isAvailable ? (
                      <Link
                        key={slot.timeStr}
                        href={`/book?hours=${calcHours}&controllers=${calcControllers}&day=${slotPreviewDay}&hour=${slot.hour24}`}
                        className="py-2.5 px-2 rounded-xl bg-white/[0.04] hover:bg-[#22E5FF]/15 border border-white/10 hover:border-[#22E5FF]/50 text-center transition-all group"
                      >
                        <span className="block font-mono text-xs font-bold text-white group-hover:text-[#22E5FF]">
                          {slot.timeStr}
                        </span>
                        <span className="block text-[10px] text-[#2EE59D]">Available</span>
                      </Link>
                    ) : (
                      <div
                        key={slot.timeStr}
                        className="py-2.5 px-2 rounded-xl bg-white/[0.02] border border-white/5 text-center opacity-40 cursor-not-allowed"
                        title={slot.reason}
                      >
                        <span className="block font-mono text-xs text-gray-500">
                          {slot.timeStr}
                        </span>
                        <span className="block text-[10px] text-gray-500">Unavailable</span>
                      </div>
                    )
                  )}
                </div>
              )}

              <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs">
                <span className="text-[#8E97AD] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#FFB020]" />
                  {hydrated ? `${availablePreviewSlots.length} open windows` : 'Checking slots...'}
                </span>
                <Link
                  href={`/book?hours=${calcHours}&controllers=${calcControllers}`}
                  className="text-[#22E5FF] font-bold hover:underline inline-flex items-center gap-1"
                >
                  Full Month Calendar <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="py-16 bg-[#0B0E17]/60 border-y border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#22E5FF]">
                Zero Paperwork Hassle
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-white mt-1">
                {t.how_heading}
              </h2>
            </div>
            <p className="text-[#8E97AD] text-sm max-w-md">
              From picking your hours to 4K setup on your TV — everything takes under two minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                num: '01',
                title: t.how_step1_title,
                desc: t.how_step1_desc,
                accent: 'text-[#FFB020] border-[#FFB020]/30 bg-[#FFB020]/10',
              },
              {
                num: '02',
                title: t.how_step2_title,
                desc: t.how_step2_desc,
                accent: 'text-[#22E5FF] border-[#22E5FF]/30 bg-[#22E5FF]/10',
              },
              {
                num: '03',
                title: t.how_step3_title,
                desc: t.how_step3_desc,
                accent: 'text-[#2EE59D] border-[#2EE59D]/30 bg-[#2EE59D]/10',
              },
              {
                num: '04',
                title: t.how_step4_title,
                desc: t.how_step4_desc,
                accent: 'text-[#B24BFF] border-[#B24BFF]/30 bg-[#B24BFF]/10',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="p-6 rounded-2xl bg-white/[0.025] border border-white/[0.08] hover:border-white/20 transition-colors"
              >
                <span
                  className={`inline-flex items-center justify-center px-3 py-1 rounded-lg border font-mono font-extrabold text-xs mb-4 ${step.accent}`}
                >
                  {step.num}
                </span>
                <h3 className="text-lg font-bold text-white mb-2">{step.title}</h3>
                <p className="text-sm text-[#8E97AD] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PLAYSTATION PLUS CATALOGUE GRID */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 mb-2">
                <Crown className="w-3.5 h-3.5" /> {psPlusGames.length} PS Plus Extra Titles
              </span>
              <h2 className="font-heading text-3xl font-extrabold text-white">
                {t.games_heading}
              </h2>
              <p className="text-[#8E97AD] text-sm mt-1">{t.games_subheading}</p>
            </div>
            <Link
              href="/games"
              className="inline-flex items-center text-sm font-bold text-[#22E5FF] hover:underline"
            >
              Browse all {catalogGames.length} titles &amp; console matrix{' '}
              <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3.5">
            {catalogGames.slice(0, 8).map((game) => (
              <Link
                key={game.id}
                href={`/games/${game.slug}`}
                className="glass-card group overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-black/40">
                  <Image
                    src={game.cover_url}
                    alt={game.title}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 12vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {game.is_ps_plus && (
                    <div className="absolute top-2 left-2">
                      <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-[#FFB020] text-[#06070B] shadow">
                        PS+
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-2.5 flex-1 flex flex-col justify-between">
                  <h4 className="text-xs font-bold text-white line-clamp-1 group-hover:text-[#FFB020] transition-colors">
                    {game.title}
                  </h4>
                  <div className="flex items-center justify-between text-[10px] text-[#8E97AD] mt-1">
                    <span className="truncate">{game.genres[0]}</span>
                    <span className="flex items-center gap-0.5 shrink-0 font-mono">
                      <Users className="w-3 h-3" />
                      {game.players_max}P
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FREE DOORSTEP DELIVERY & GPS SECTION */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass-panel p-8 sm:p-12 relative overflow-hidden border-[#22E5FF]/25">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#2EE59D]/15 text-[#2EE59D] border border-[#2EE59D]/30 mb-3">
                  <MapPin className="w-3.5 h-3.5" />
                  100% Free Doorstep Delivery in Kolhapur
                </span>
                <h3 className="font-heading text-2xl sm:text-3xl font-extrabold text-white mb-3">
                  Share Your GPS Pin — We Deliver &amp; Set Up For Free
                </h3>
                <p className="text-sm text-[#BAC3D6] mb-6 leading-relaxed">
                  Whether you are hosting a match night in Rajarampuri, relaxing in Tarabai Park,
                  or near Shivaji University campus, tap{' '}
                  <strong className="text-white">&quot;Share Current Location&quot;</strong> during
                  booking and our technician arrives right at your doorstep.
                </p>

                <div className="flex flex-wrap gap-3 items-center">
                  <Link
                    href="/book"
                    className="px-6 py-3 rounded-xl text-xs font-extrabold text-[#06070B] bg-gradient-to-r from-[#FFB020] to-[#22E5FF] shadow-lg hover:scale-[1.02] transition-transform"
                  >
                    Book Console With Free Delivery
                  </Link>
                  <a
                    href={`https://wa.me/${DEFAULT_SETTINGS.whatsapp_number}?text=${encodeURIComponent(
                      'Hi OO7 Gaming Kolhapur, can you deliver a PS5 to my area today?'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold text-gray-200 bg-white/[0.05] border border-white/15 hover:bg-white/10 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#2EE59D]" />
                    Chat on WhatsApp
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="grid grid-cols-2 gap-2">
                  {KOLHAPUR_AREAS.slice(0, 10).map((area) => (
                    <div
                      key={area.name}
                      className="px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-between text-xs"
                    >
                      <span className="font-medium text-gray-200 truncate">
                        {activeLang === 'mr' ? area.nameMr : area.name}
                      </span>
                      <span className="font-mono text-[10px] font-bold text-[#2EE59D] shrink-0 ml-2">
                        FREE
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="py-16 bg-[#0B0E17]/40 border-t border-white/[0.06]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-mono font-bold text-[#FFB020] uppercase tracking-wider">
              Common Questions
            </span>
            <h2 className="font-heading text-3xl font-extrabold text-white mt-1">
              Frequently Asked Questions
            </h2>
            <p className="text-[#8E97AD] text-sm mt-1">
              Transparent answers on hourly pricing, ₹{deposit.toLocaleString('en-IN')} refundable
              deposit, and free delivery.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div
                  key={idx}
                  className="glass-panel overflow-hidden border-white/10 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setActiveFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 font-semibold text-white text-sm sm:text-base hover:text-[#22E5FF] transition-colors"
                  >
                    <span>{activeLang === 'mr' ? faq.qMr : faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-[#22E5FF]' : 'text-gray-400'
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-[#BAC3D6] border-t border-white/5 leading-relaxed">
                      {activeLang === 'mr' ? faq.aMr : faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
