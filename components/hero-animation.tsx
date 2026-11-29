'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  Clock,
  ShieldCheck,
  MapPin,
  Crown,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { INITIAL_GAMES, TRANSLATIONS } from '../lib/kolhapur-data';
import { useHydrated, useLanguage, useStoreConsoles, useStoreSettings } from '../lib/use-store';

const FEATURED_GAME_IDS = [
  'game-ghost-tsushima',
  'game-spiderman-miles',
  'game-horizon-fw',
  'game-ea-fc',
  'game-tekken-8',
  'game-gt7',
];

export default function HeroAnimation() {
  const hydrated = useHydrated();
  const lang = useLanguage();
  const consoles = useStoreConsoles();
  const settings = useStoreSettings();

  const activeLang = hydrated ? lang : 'en';
  const t = TRANSLATIONS[activeLang];
  const hourlyRate = hydrated ? settings.price_per_hour_inr : 200;
  const depositAmount = hydrated ? settings.default_deposit_inr : 1000;
  const activeUnitCount = hydrated
    ? consoles.filter((c) => c.status === 'active').length
    : 2;

  const featuredGames = FEATURED_GAME_IDS.map((id) =>
    INITIAL_GAMES.find((g) => g.id === id)
  ).filter((g): g is NonNullable<typeof g> => Boolean(g));

  return (
    <section className="relative pt-8 pb-16 md:pt-14 md:pb-24 overflow-hidden border-b border-white/[0.06]">
      {/* Architectural Grid & Atmospheric Glows */}
      <div className="absolute inset-0 bg-atelier-grid opacity-55 pointer-events-none" aria-hidden="true" />
      <div
        className="absolute -top-32 left-1/4 w-[620px] h-[360px] rounded-full bg-[#22E5FF]/[0.11] blur-[140px] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute top-24 right-0 w-[420px] h-[420px] rounded-full bg-[#FFB020]/[0.08] blur-[130px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Asymmetric Split Hero Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center mb-14 md:mb-18">
          {/* Left Column: Editorial Headline & Direct Action */}
          <div className="lg:col-span-6 text-left">
            <div className="hero-entrance hero-entrance--d0 mb-5 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2EE59D]/10 border border-[#2EE59D]/30 text-[11px] font-mono font-bold text-[#2EE59D]">
                <span className="w-2 h-2 rounded-full bg-[#2EE59D] animate-pulse-dot" />
                {activeUnitCount} {activeUnitCount === 1 ? 'PS5 Unit' : 'PS5 Units'} Ready in Kolhapur
              </span>
              <span className="text-[11px] font-mono font-semibold text-[#8E97AD]">
                10 AM – 8 PM Daily
              </span>
            </div>

            <h1 className="hero-entrance hero-entrance--d1 font-heading text-4xl sm:text-6xl xl:text-[68px] font-extrabold tracking-tight text-white leading-[1.03] mb-5">
              {activeLang === 'mr' ? (
                <>
                  घरीच खेळा{' '}
                  <span className="gradient-text">नेक्स्ट-जेन PS5</span>
                </>
              ) : (
                <>
                  Feel the{' '}
                  <span className="gradient-text">Game</span> at Home.
                </>
              )}
            </h1>

            <p className="hero-entrance hero-entrance--d2 text-base sm:text-lg text-[#BAC3D6] max-w-xl leading-relaxed mb-8">
              {activeLang === 'mr'
                ? t.hero_desc
                : `PlayStation 5 rentals delivered free to your doorstep across Kolhapur. Flat ₹${hourlyRate}/hr, ₹${depositAmount.toLocaleString('en-IN')} refundable deposit, and pre-installed PS Plus hits.`}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="hero-entrance hero-entrance--d3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mb-8">
              <Link
                href="/book"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-xl text-sm font-extrabold text-[#06070B] bg-gradient-to-r from-[#FFB020] to-[#22E5FF] shadow-[0_14px_34px_-10px_rgba(34,229,255,0.45)] hover:scale-[1.02] active:scale-[0.98] transition-transform"
              >
                <Sparkles className="w-4 h-4" />
                <span>{t.btn_start_booking} — ₹100 Advance</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/plans"
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-sm font-bold text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 hover:border-white/30 transition-all"
              >
                <span>{t.btn_view_plans}</span>
              </Link>
            </div>

            {/* Clean Architectural Metrics Row */}
            <div className="hero-entrance hero-entrance--d4 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-white/10">
              <div>
                <div className="flex items-center gap-1.5 text-[#FFB020] text-[11px] font-mono font-bold uppercase tracking-wider">
                  <Clock className="w-3.5 h-3.5" />
                  Rate
                </div>
                <p className="font-mono text-base font-bold text-white mt-0.5">
                  ₹{hourlyRate}/hr
                </p>
                <p className="text-[11px] text-[#8E97AD]">3h min (₹{hourlyRate * 3})</p>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-[#2EE59D] text-[11px] font-mono font-bold uppercase tracking-wider">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Deposit
                </div>
                <p className="font-mono text-base font-bold text-white mt-0.5">
                  ₹{depositAmount.toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] text-[#8E97AD]">100% refundable</p>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-[#22E5FF] text-[11px] font-mono font-bold uppercase tracking-wider">
                  <MapPin className="w-3.5 h-3.5" />
                  Delivery
                </div>
                <p className="font-mono text-base font-bold text-white mt-0.5">FREE</p>
                <p className="text-[11px] text-[#8E97AD]">All Kolhapur</p>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-[#B24BFF] text-[11px] font-mono font-bold uppercase tracking-wider">
                  <Crown className="w-3.5 h-3.5" />
                  Games
                </div>
                <p className="font-mono text-base font-bold text-white mt-0.5">16+ Hits</p>
                <p className="text-[11px] text-[#8E97AD]">Pick any 3</p>
              </div>
            </div>
          </div>

          {/* Right Column: Bespoke Studio Hardware Showcase (Zero 3D Bloat) */}
          <div className="lg:col-span-6 hero-entrance hero-entrance--d2">
            <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-[#06070B] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] hero-stage-float">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="/images/hero-console.jpg"
                  alt="Next-gen PlayStation 5 console and wireless controllers ready for doorstep delivery in Kolhapur"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center"
                />
                {/* Soft edge fade to blend seamlessly with #06070B canvas without color-washing the image */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(6,7,11,0.12) 0%, transparent 25%, transparent 65%, rgba(6,7,11,0.94) 100%)',
                  }}
                />
              </div>

              {/* Bottom Info Strip overlaid cleanly in bottom dark gradient */}
              <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#22E5FF]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#2EE59D]" />
                    Sanitized • 4K 60FPS HDMI 2.1 Ready
                  </span>
                  <p className="text-sm font-bold text-white mt-0.5">
                    Console + 1 Controller + 3 Pre-Installed Games
                  </p>
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.08] backdrop-blur-md border border-white/15 text-xs font-mono text-white shrink-0 self-start sm:self-auto">
                  <span className="text-[#FFB020] font-bold">₹100</span>
                  <span className="text-[#BAC3D6]">locks your slot</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Curated Featured Game Rail */}
        <div className="hero-entrance hero-entrance--d5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Crown className="w-4 h-4 text-[#FFB020]" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#BAC3D6]">
                Included Pre-Installed Blockbusters
              </span>
            </div>
            <Link
              href="/games"
              className="text-xs font-bold text-[#22E5FF] hover:underline inline-flex items-center gap-1"
            >
              Full Library &amp; Matrix <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {featuredGames.map((game) => (
              <Link
                key={game.id}
                href={`/games/${game.slug}`}
                className="glass-card group overflow-hidden flex flex-col hover:-translate-y-1 transition-transform"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-black/50">
                  <Image
                    src={game.cover_url}
                    alt={game.title}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#06070B]/90 via-transparent to-transparent" />
                  {game.is_ps_plus && (
                    <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FFB020] text-[#06070B] text-[10px] font-extrabold uppercase">
                      PS Plus
                    </span>
                  )}
                  <div className="absolute bottom-2.5 inset-x-2.5">
                    <p className="text-xs font-bold text-white line-clamp-1 group-hover:text-[#22E5FF] transition-colors">
                      {game.title}
                    </p>
                    <p className="text-[10px] text-[#8E97AD] mt-0.5">
                      {game.genres[0]} • {game.players_max > 1 ? `1-${game.players_max}P` : '1P'}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
