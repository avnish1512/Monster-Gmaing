'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Gamepad2, MessageCircle, MapPin, Clock, ShieldCheck } from 'lucide-react';
import { DEFAULT_SETTINGS } from '../lib/kolhapur-data';

export default function Footer() {
  const router = useRouter();
  const tapCountRef = useRef(0);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSecretTap = () => {
    tapCountRef.current += 1;
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);

    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      router.push('/admin');
      return;
    }

    resetTimerRef.current = setTimeout(() => {
      tapCountRef.current = 0;
    }, 3000);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        router.push('/admin');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, [router]);

  return (
    <footer className="relative bg-[#040508] border-t border-white/10 pt-16 pb-12 overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-24 bg-gradient-to-b from-[#22E5FF]/10 to-transparent blur-2xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/10">
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-3 mb-4">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-[#FFB020] via-[#2F6BFF] to-[#22E5FF] p-[1.5px] shadow-lg shadow-[#22E5FF]/20">
                <div className="w-full h-full bg-[#06070B] rounded-[10px] flex items-center justify-center">
                  <Gamepad2 className="w-5 h-5 text-[#FFB020]" />
                </div>
              </div>
              <span className="font-heading font-extrabold text-2xl tracking-tight text-white">
                OO7 <span className="text-[#22E5FF]">GAMING</span>{' '}
                <span className="text-[#FFB020] font-semibold text-base">KOLHAPUR</span>
              </span>
            </Link>
            <p className="text-[#8E97AD] text-sm leading-relaxed mb-6 max-w-sm">
              Kolhapur&apos;s doorstep PlayStation 5 console rental service at flat ₹200/hour.
              100% Free delivery, setup, and refundable ₹1,000 security deposit.
            </p>

            <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 max-w-sm">
              <MapPin className="w-5 h-5 text-[#22E5FF] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-white">Free Doorstep Delivery Across Kolhapur</p>
                <p className="text-xs text-[#8E97AD] mt-0.5">
                  Rajarampuri, Tarabai Park, Shahupuri, Rankala, Kasba Bawada, Vidyanagar &amp; Outskirts.
                </p>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <Gamepad2 className="w-4 h-4 text-[#22E5FF]" />
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-[#8E97AD]">
              <li>
                <Link href="/plans" className="hover:text-white transition-colors">
                  Hourly Rates &amp; Calculator
                </Link>
              </li>
              <li>
                <Link href="/games" className="hover:text-white transition-colors">
                  Games Catalogue (16+ Titles)
                </Link>
              </li>
              <li>
                <Link href="/book" className="hover:text-[#22E5FF] transition-colors font-medium">
                  Check Slot Availability
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-white transition-colors">
                  My Bookings Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#2EE59D]" />
              Trust &amp; Safety
            </h4>
            <ul className="space-y-2.5 text-sm text-[#8E97AD]">
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy (DPDP Act)
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white transition-colors">
                  FAQ &amp; Cancellation Rules
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Service Areas &amp; Helpline
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-[#2EE59D]" />
              Instant Contact
            </h4>
            <p className="text-xs text-[#8E97AD] mb-3">
              Fastest response via WhatsApp for slot checks, extensions, or group sessions.
            </p>
            <a
              href={`https://wa.me/${DEFAULT_SETTINGS.whatsapp_number}?text=${encodeURIComponent(
                'Hello OO7 Gaming Kolhapur, I want to inquire about renting a PS5!'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2EE59D]/15 hover:bg-[#2EE59D]/25 border border-[#2EE59D]/40 text-[#2EE59D] text-xs font-bold transition-all hover:scale-[1.02]"
            >
              <MessageCircle className="w-4 h-4" />
              Chat on WhatsApp
            </a>
            <div className="mt-4 flex items-center gap-2 text-xs text-[#8E97AD]">
              <Clock className="w-3.5 h-3.5 text-gray-500" />
              <span>Deliveries: 10:00 AM – 8:00 PM</span>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p className="text-center md:text-left leading-relaxed max-w-2xl">
            <strong className="text-gray-400">Important Disclaimer:</strong> Independent rental service,
            not affiliated with Sony Interactive Entertainment Inc., PlayStation, or any of its subsidiaries.
            All game titles and trademarks belong to their respective owners.
          </p>
          <p
            onClick={handleSecretTap}
            className="text-center md:text-right shrink-0 select-none cursor-default"
          >
            © {new Date().getFullYear()} OO7 Gaming Kolhapur. Built for gamers.
          </p>
        </div>
      </div>
    </footer>
  );
}
