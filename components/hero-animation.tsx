'use client';

import React from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Sparkles, ArrowRight, Clock, ShieldCheck, MapPin, Crown } from 'lucide-react';
import { INITIAL_GAMES } from '../lib/kolhapur-data';

const PS5Controller3D = dynamic(
  () => import('@/components/ps5-controller-3d'),
  {
    ssr: false,
    loading: () => (
      <div className="relative w-full max-w-[760px] h-[340px] sm:h-[420px] md:h-[480px] lg:h-[520px] flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-2 border-transparent border-t-[#22E5FF] border-r-[#FFB020] animate-spin" />
      </div>
    ),
  }
);

/* ─── Featured game cards shown beside the controller ──────────────────── */
const FEATURED_GAMES = [
  {
    id: 'game-ghost-tsushima',
    title: "Ghost of Tsushima",
    genre: 'Action • Open World',
  },
  {
    id: 'game-spiderman-miles',
    title: "Spider-Man: Miles Morales",
    genre: 'Action • Superhero',
  },
  {
    id: 'game-horizon-fw',
    title: "Horizon Forbidden West",
    genre: 'Action • RPG',
  },
  {
    id: 'game-demons-souls',
    title: "Demon's Souls",
    genre: 'Action • Souls-like',
  },
];

export default function HeroAnimation() {
  // Resolve cover URLs from INITIAL_GAMES data
  const getCover = (id: string) =>
    INITIAL_GAMES.find((g) => g.id === id)?.cover_url ?? '';

  return (
    <section className="hero-anim relative pt-6 pb-16 md:pt-10 md:pb-24 overflow-hidden">
      {/* ── Background Ambient Glows ───────────────────────────────────── */}
      <div className="hero-glow hero-glow--cyan" />
      <div className="hero-glow hero-glow--blue" />
      <div className="hero-glow hero-glow--purple" />

      {/* ── Ambient Particles ──────────────────────────────────────────── */}
      <div className="hero-particles" aria-hidden="true">
        {Array.from({ length: 18 }).map((_, i) => (
          <span
            key={i}
            className="hero-particle"
            style={{
              left: `${5 + Math.random() * 90}%`,
              top: `${5 + Math.random() * 90}%`,
              animationDelay: `${Math.random() * 6}s`,
              animationDuration: `${4 + Math.random() * 6}s`,
              width: `${2 + Math.random() * 3}px`,
              height: `${2 + Math.random() * 3}px`,
            }}
          />
        ))}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* ── Top Badge ────────────────────────────────────────────────── */}
        <div className="hero-entrance hero-entrance--d0 text-center mb-4">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-[#22E5FF]/30 backdrop-blur-md text-xs font-bold text-gray-200 tracking-[0.15em] uppercase">
            THE NEXT GENERATION OF PLAY
          </span>
        </div>

        {/* ── Main Headline ───────────────────────────────────────────── */}
        <div className="hero-entrance hero-entrance--d1 text-center mb-2">
          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tight text-white leading-[1.05]">
            Feel the{' '}
            <span className="bg-gradient-to-r from-[#FFB020] via-[#22E5FF] to-[#2F6BFF] bg-clip-text text-transparent glow-text-blue">
              Game
            </span>
          </h1>
        </div>

        {/* ── Subtitle ────────────────────────────────────────────────── */}
        <div className="hero-entrance hero-entrance--d2 text-center mb-10 md:mb-14">
          <p className="text-sm sm:text-base text-gray-400 max-w-xl mx-auto leading-relaxed">
            PS5 Console Rentals delivered to your doorstep in Kolhapur.
            <br className="hidden sm:block" />
            ₹200/hr&nbsp;•&nbsp;Free Delivery&nbsp;•&nbsp;₹1,000 Refundable Deposit
          </p>
        </div>

        {/* ── 3D DualSense Controller (Interactive) ───────────────────── */}
        <div className="hero-entrance hero-entrance--d3 flex items-center justify-center mb-6 md:mb-8 w-full">
          <PS5Controller3D />
        </div>

        {/* ── Game Cards — Horizontal Rail ─────────────────────────────── */}
        <div className="hero-entrance hero-entrance--d4 mb-10 md:mb-14">
          <div className="hero-games-rail">
            {FEATURED_GAMES.map((game, i) => (
              <div
                key={game.id}
                className="hero-rail-card hero-slide-up"
                style={{ animationDelay: `${0.7 + i * 0.12}s` }}
              >
                <div className="hero-rail-card__cover">
                  <img src={getCover(game.id)} alt={game.title} />
                  <div className="hero-rail-card__overlay">
                    <span className="hero-rail-card__badge">PS Plus</span>
                  </div>
                </div>
                <div className="hero-rail-card__info">
                  <span className="hero-rail-card__title">{game.title}</span>
                  <span className="hero-rail-card__genre">{game.genre}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── CTA Buttons ─────────────────────────────────────────────── */}
        <div className="hero-entrance hero-entrance--d4 flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
          <Link
            href="/book"
            className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-xl text-base font-extrabold text-[#07090F] bg-gradient-to-r from-[#FFB020] to-[#22E5FF] shadow-xl shadow-[#FFB020]/20 hover:scale-[1.03] active:scale-[0.98] transition-all"
          >
            <Sparkles className="w-5 h-5 mr-2" />
            Book PS5 Now
          </Link>
          <Link
            href="/plans"
            className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-xl text-base font-semibold text-gray-200 bg-white/5 border border-white/15 hover:bg-white/10 hover:border-white/30 backdrop-blur-md transition-all"
          >
            View Plans
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>

        {/* ── Trust Metrics Strip ─────────────────────────────────────── */}
        <div className="hero-entrance hero-entrance--d5 grid grid-cols-2 md:grid-cols-4 gap-3 pt-6 border-t border-white/10 text-left">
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
    </section>
  );
}
