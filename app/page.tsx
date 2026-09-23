'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Gamepad2,
  Sparkles,
  Zap,
  ShieldCheck,
  Clock,
  MapPin,
  ArrowRight,
  ChevronRight,
  CheckCircle2,
  Users,
  ChevronDown,
  MessageCircle,
  Plus,
  Minus,
  Crown,
} from 'lucide-react';
import { AppStore } from '../lib/store';
import {
  DEFAULT_SETTINGS,
  INITIAL_GAMES,
  KOLHAPUR_AREAS,
  TRANSLATIONS,
} from '../lib/kolhapur-data';

export default function HomePage() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [lang, setLang] = useState<'en' | 'mr'>('en');
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  // Interactive Live Hours Calculator on Homepage
  const [calcHours, setCalcHours] = useState<number>(3);
  const [calcControllers, setCalcControllers] = useState<number>(0);

  useEffect(() => {
    // If not logged in, redirect to login page first
    const user = AppStore.getCurrentUser();
    if (!user) {
      router.replace('/login');
      return;
    }
    setCheckingAuth(false);

    setLang(AppStore.getLanguage());
    const handleLang = (e: CustomEvent<'en' | 'mr'>) => setLang(e.detail);
    window.addEventListener('language_change' as any, handleLang);
    return () => window.removeEventListener('language_change' as any, handleLang);
  }, [router]);

  const t = TRANSLATIONS[lang];
  const psPlusGames = INITIAL_GAMES.filter((g) => g.is_ps_plus);

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#07090F] text-white">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#FFB020] via-[#2F6BFF] to-[#22E5FF] p-0.5 animate-pulse shadow-xl">
          <div className="w-full h-full bg-[#07090F] rounded-[14px] flex items-center justify-center">
            <Gamepad2 className="w-6 h-6 text-[#FFB020]" />
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-3 font-medium">Opening OO7 Gaming...</p>
      </div>
    );
  }

  // Price calculations: ₹200/hr, ₹100/extra controller, 0 delivery, 1000 deposit
  const rentalFee = calcHours * 200;
  const controllersFee = calcControllers * 100;
  const deposit = 1000;
  const totalDue = rentalFee + controllersFee + deposit;

  const faqs = [
    {
      q: 'How much does it cost to rent a PS5 from OO7 Gaming?',
      qMr: 'OO7 Gaming कडून PS5 भाड्याने घेण्याचे दर काय आहेत?',
      a: 'Rental is simply ₹200 per hour, with a minimum session of 3 hours (₹600). Doorstep delivery across Kolhapur is 100% FREE! We collect a refundable security deposit of ₹1,000 upon handover.',
      aMr: 'भाडे दर फक्त ₹२०० प्रति तास आहे (किमान ३ तास = ₹६००). संपूर्ण कोल्हापुरात होम डिलिव्हरी १००% मोफत आहे! सुरक्षा अनामत रक्कम फक्त ₹१,००० आहे जी लगेच परत मिळते.',
    },
    {
      q: 'When is the ₹1,000 security deposit refunded?',
      qMr: '₹१,००० सुरक्षा अनामत रक्कम कधी परत मिळते?',
      a: 'The ₹1,000 security deposit is refunded immediately via UPI or in cash as soon as our technician inspects the console and accessories at collection time.',
      aMr: 'खेळ संपल्यावर कॉन्सोल आणि कंट्रोलरची जागेवर तपासणी करून ₹१,००० अनामत रक्कम त्वरित UPI द्वारे किंवा रोख परत दिली जाते.',
    },
    {
      q: 'Are PlayStation Plus Extra games included?',
      qMr: 'PlayStation Plus चे गेम्स समाविष्ट आहेत का?',
      a: 'Yes! All top PS Plus titles—including Ghost of Tsushima, Horizon Forbidden West, Demon’s Souls, Spider-Man Miles Morales, Returnal, and The Last of Us—are pre-installed and ready to play.',
      aMr: 'होय! Ghost of Tsushima, Horizon Forbidden West, Demon’s Souls, Spider-Man यांसारखे सर्व प्रसिद्ध गेम्स आधीच इन्स्टॉल केलेले असतात.',
    },
    {
      q: 'How much are extra controllers?',
      qMr: 'अतिरिक्त कंट्रोलरचे शुल्क किती आहे?',
      a: '1 DualSense wireless controller is included free with every rental. Additional controllers for 2 to 4 player multiplayer (like EA Sports FC, Tekken, Mortal Kombat) are just ₹100 each for the entire session.',
      aMr: '१ ड्युअलसेन्स कंट्रोलर मोफत मिळतो. २ ते ४ मित्रांसोबत खेळण्यासाठी अतिरिक्त कंट्रोलर संपूर्ण सत्रासाठी फक्त ₹१०० प्रत्येकी आहे.',
    },
    {
      q: 'Is delivery really free anywhere in Kolhapur?',
      qMr: 'डिलिव्हरी खरंच संपूर्ण कोल्हापुरात मोफत आहे का?',
      a: 'Yes! 100% FREE doorstep delivery and return pickup across Rajarampuri, Shahupuri, Tarabai Park, Rankala, Kasba Bawada, Vidyanagar, and outskirts like Atigre and Shiroli MIDC.',
      aMr: 'होय! राजारामपुरी, शाहूपुरी, ताराबाई पार्क, रंकाळा, कसबा बावडा आणि अतिग्रेपर्यंत संपूर्ण कोल्हापुरात मोफत डिलिव्हरी आणि पिकअप उपलब्ध आहे.',
    },
  ];

  return (
    <div className="relative overflow-hidden">
      {/* HERO SECTION */}
      <section className="relative pt-10 pb-20 md:pt-16 md:pb-28">
        {/* Glow ambient lights */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-[#FFB020]/10 rounded-full blur-[130px] pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-[300px] h-[300px] bg-[#22E5FF]/15 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute top-1/2 left-5 w-[250px] h-[250px] bg-[#2F6BFF]/15 rounded-full blur-[90px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            {/* Top Pill Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-[#FFB020]/30 backdrop-blur-md mb-6 shadow-inner animate-pulse-dot">
              <Zap className="w-4 h-4 text-[#FFB020]" />
              <span className="text-xs font-bold text-gray-200 tracking-wide">
                {t.hero_badge}
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white mb-6 leading-tight">
              {t.hero_title_1} <br />
              <span className="bg-gradient-to-r from-[#FFB020] via-[#22E5FF] to-[#2F6BFF] bg-clip-text text-transparent glow-text-blue">
                {t.hero_title_highlight}
              </span>
            </h1>

            {/* Subheading */}
            <p className="text-base sm:text-lg text-gray-300 mb-8 leading-relaxed max-w-2xl mx-auto">
              {t.hero_desc}
            </p>

            {/* Action CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
              <Link
                href="/book"
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-xl text-base font-extrabold text-[#07090F] bg-gradient-to-r from-[#FFB020] to-[#22E5FF] shadow-xl shadow-[#FFB020]/20 hover:scale-[1.03] active:scale-[0.98] transition-all"
              >
                <Sparkles className="w-5 h-5 mr-2" />
                {t.btn_start_booking}
              </Link>
              <Link
                href="/plans"
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-xl text-base font-semibold text-gray-200 bg-white/5 border border-white/15 hover:bg-white/10 hover:border-white/30 backdrop-blur-md transition-all"
              >
                {t.btn_view_plans}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </div>

            {/* Live Trust Metrics Strip */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-6 border-t border-white/10 text-left">
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-[#FFB020] mb-1">
                  <Clock className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Rate</span>
                </div>
                <p className="text-base font-black text-white">₹200 / Hour</p>
                <p className="text-[11px] text-gray-400">Min 3 hours (₹600)</p>
              </div>

              <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-[#2EE59D] mb-1">
                  <ShieldCheck className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Deposit</span>
                </div>
                <p className="text-base font-black text-white">₹1,000 Only</p>
                <p className="text-[11px] text-gray-400">100% Refundable</p>
              </div>

              <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-[#22E5FF] mb-1">
                  <MapPin className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Doorstep</span>
                </div>
                <p className="text-base font-black text-white">100% Free</p>
                <p className="text-[11px] text-gray-400">Anywhere in Kolhapur</p>
              </div>

              <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-[#B24BFF] mb-1">
                  <Crown className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Catalogue</span>
                </div>
                <p className="text-base font-black text-white">PS Plus Extra</p>
                <p className="text-[11px] text-gray-400">Ghost, Horizon, Spider-Man</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE HOURLY ESTIMATOR / CALCULATOR */}
      <section className="py-12 bg-gradient-to-b from-[#0D111D]/80 to-transparent border-y border-white/5 relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass-panel p-6 sm:p-8 border-[#FFB020]/30 shadow-2xl">
            <div className="text-center max-w-xl mx-auto mb-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 mb-2">
                <Zap className="w-3.5 h-3.5" /> Live Hourly Estimator
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                How Many Hours Do You Want to Play?
              </h2>
              <p className="text-xs sm:text-sm text-gray-400 mt-1">
                Flat ₹200 per hour. Base rental is 3 hours. Free delivery + ₹1,000 refundable deposit.
              </p>
            </div>

            {/* Quick Chips */}
            <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
              {[3, 4, 6, 8, 12, 24].map((h) => (
                <button
                  key={h}
                  onClick={() => setCalcHours(h)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    calcHours === h
                      ? 'bg-gradient-to-r from-[#FFB020] to-[#22E5FF] text-[#07090F] shadow-lg shadow-[#FFB020]/20 scale-105'
                      : 'bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10'
                  }`}
                >
                  {h} Hours (₹{h * 200})
                </button>
              ))}
            </div>

            {/* Hours and Controllers Adjuster */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-400 block">Rental Duration:</span>
                  <span className="text-lg font-black text-white">{calcHours} Hours</span>
                  <span className="text-[11px] text-[#22E5FF] block">
                    (₹{rentalFee} @ ₹200/hr)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCalcHours((h) => Math.max(3, h - 1))}
                    className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center"
                    title="Decrease hours"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-extrabold text-white text-base w-6 text-center">
                    {calcHours}
                  </span>
                  <button
                    onClick={() => setCalcHours((h) => Math.min(72, h + 1))}
                    className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center"
                    title="Increase hours"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-400 block">Extra Controllers:</span>
                  <span className="text-lg font-black text-white">
                    {calcControllers === 0 ? '1 Controller (Free)' : `+${calcControllers} Extra (Total ${calcControllers + 1})`}
                  </span>
                  <span className="text-[11px] text-[#2EE59D] block">
                    {calcControllers === 0 ? 'Included free' : `+₹${controllersFee} (₹100 each)`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCalcControllers((c) => Math.max(0, c - 1))}
                    className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center"
                    title="Decrease controllers"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-extrabold text-white text-base w-6 text-center">
                    {calcControllers}
                  </span>
                  <button
                    onClick={() => setCalcControllers((c) => Math.min(3, c + 1))}
                    className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center"
                    title="Increase controllers"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Total Summary Strip */}
            <div className="p-5 rounded-2xl bg-[#07090F]/80 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-center sm:text-left">
                <div className="flex items-center gap-2 justify-center sm:justify-start">
                  <span className="text-xs text-gray-400">Rental Fee: ₹{rentalFee}</span>
                  <span className="text-gray-600">•</span>
                  <span className="text-xs text-gray-400">Controllers: ₹{controllersFee}</span>
                  <span className="text-gray-600">•</span>
                  <span className="text-xs text-[#2EE59D] font-bold">Delivery: FREE</span>
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  + ₹1,000 Refundable Security Deposit (returned upon inspection)
                </p>
                <div className="text-2xl sm:text-3xl font-black text-white mt-1">
                  Total Due: <span className="text-[#FFB020]">₹{totalDue}</span>
                </div>
              </div>

              <Link
                href={`/book?hours=${calcHours}`}
                className="w-full sm:w-auto px-7 py-3 rounded-xl text-xs font-black text-[#07090F] bg-gradient-to-r from-[#FFB020] to-[#22E5FF] shadow-lg hover:scale-105 transition-transform text-center"
              >
                Book {calcHours} Hours Now →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="py-16 bg-[#0D111D]/60 border-y border-white/5 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-extrabold text-white mb-3">
              {t.how_heading}
            </h2>
            <p className="text-gray-400 text-sm">
              Simple 4-step process. No complicated paperwork, no delivery fee.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="glass-panel p-6 relative group hover:border-[#FFB020]/50 transition-all">
              <div className="w-12 h-12 rounded-xl bg-[#FFB020]/15 border border-[#FFB020]/30 flex items-center justify-center text-[#FFB020] font-black text-xl mb-4 group-hover:scale-110 transition-transform">
                1
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{t.how_step1_title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed">{t.how_step1_desc}</p>
            </div>

            <div className="glass-panel p-6 relative group hover:border-[#22E5FF]/50 transition-all">
              <div className="w-12 h-12 rounded-xl bg-[#22E5FF]/15 border border-[#22E5FF]/30 flex items-center justify-center text-[#22E5FF] font-black text-xl mb-4 group-hover:scale-110 transition-transform">
                2
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{t.how_step2_title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed">{t.how_step2_desc}</p>
            </div>

            <div className="glass-panel p-6 relative group hover:border-[#2EE59D]/50 transition-all">
              <div className="w-12 h-12 rounded-xl bg-[#2EE59D]/15 border border-[#2EE59D]/30 flex items-center justify-center text-[#2EE59D] font-black text-xl mb-4 group-hover:scale-110 transition-transform">
                3
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{t.how_step3_title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed">{t.how_step3_desc}</p>
            </div>

            <div className="glass-panel p-6 relative group hover:border-[#B24BFF]/50 transition-all">
              <div className="w-12 h-12 rounded-xl bg-[#B24BFF]/15 border border-[#B24BFF]/30 flex items-center justify-center text-[#B24BFF] font-black text-xl mb-4 group-hover:scale-110 transition-transform">
                4
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{t.how_step4_title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed">{t.how_step4_desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* PLAYSTATION PLUS GAMES SHOWCASE */}
      <section className="py-16 bg-[#0D111D]/40 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 mb-2">
                <Crown className="w-3.5 h-3.5" /> Included with Console
              </span>
              <h2 className="text-3xl font-extrabold text-white">
                PlayStation Plus Extra Catalogue
              </h2>
              <p className="text-gray-400 text-sm mt-1">
                Choose any 3 games per rental. Pre-installed, updated, and ready to play on delivery.
              </p>
            </div>
            <Link
              href="/games"
              className="inline-flex items-center text-sm font-bold text-[#22E5FF] hover:underline"
            >
              Browse all 18+ titles with filters <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {psPlusGames.slice(0, 6).map((game) => (
              <div
                key={game.id}
                className="glass-card group overflow-hidden flex flex-col hover:border-[#FFB020]/40 transition-all"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-black/40">
                  <img
                    src={game.cover_url}
                    alt={game.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2 left-2">
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[#FFB020] text-[#07090F] shadow flex items-center gap-1">
                      <Crown className="w-2.5 h-2.5" /> PS Plus
                    </span>
                  </div>
                </div>
                <div className="p-2.5 flex-1 flex flex-col justify-between">
                  <h4 className="text-xs font-bold text-white line-clamp-1 group-hover:text-[#FFB020] transition-colors">
                    {game.title}
                  </h4>
                  <div className="flex items-center justify-between text-[10px] text-gray-400 mt-1">
                    <span>{game.genres[0]}</span>
                    <span className="flex items-center gap-0.5">
                      <Users className="w-3 h-3" />
                      {game.players_max}P
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FREE DOORSTEP DELIVERY & GPS SECTION */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass-panel p-8 sm:p-12 relative overflow-hidden border-[#22E5FF]/30">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#2EE59D]/15 text-[#2EE59D] border border-[#2EE59D]/30 mb-3">
                <MapPin className="w-3.5 h-3.5" />
                100% Free Delivery in Kolhapur
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
                We Deliver Directly To You — Just Share Your GPS Pin
              </h3>
              <p className="text-sm text-gray-300 mb-6 leading-relaxed">
                Whether you are hosting friends at Rajarampuri, relaxing in Tarabai Park, or studying near Shivaji University campus, OO7 Gaming delivers for FREE. During booking, simply tap <strong>&quot;Share Current Location&quot;</strong> and our technician will find your exact doorstep.
              </p>

              <div className="flex flex-wrap gap-2 mb-6">
                {KOLHAPUR_AREAS.slice(0, 10).map((area) => (
                  <span
                    key={area.name}
                    className="px-3 py-1 rounded-lg text-xs font-medium bg-white/5 border border-white/10 text-gray-200"
                  >
                    {lang === 'mr' ? area.nameMr : area.name} (Free)
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap gap-4 items-center">
                <Link
                  href="/book"
                  className="px-6 py-3 rounded-xl text-xs font-extrabold text-[#07090F] bg-gradient-to-r from-[#FFB020] to-[#22E5FF] shadow-lg shadow-[#FFB020]/20 hover:scale-[1.02] transition-transform"
                >
                  Book Console With Free Delivery
                </Link>
                <a
                  href={`https://wa.me/${DEFAULT_SETTINGS.whatsapp_number}?text=${encodeURIComponent('Hi OO7 Gaming Kolhapur, can you deliver a PS5 to my area today?')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold text-gray-200 bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#2EE59D]" />
                  Chat on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="py-16 bg-[#0D111D]/30 border-t border-white/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-xs font-bold text-[#FFB020] uppercase tracking-wider">
              Common Inquiries
            </span>
            <h2 className="text-3xl font-extrabold text-white mt-1">
              Frequently Asked Questions
            </h2>
            <p className="text-gray-400 text-sm mt-1">
              Clear answers regarding hourly rates, ₹1,000 security deposit, and free Kolhapur delivery.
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
                    onClick={() => setActiveFaq(isOpen ? null : idx)}
                    className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 font-semibold text-white text-sm sm:text-base hover:text-[#FFB020] transition-colors"
                  >
                    <span>{lang === 'mr' ? faq.qMr : faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-[#FFB020]' : 'text-gray-400'
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-gray-300 border-t border-white/5 leading-relaxed">
                      {lang === 'mr' ? faq.aMr : faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
