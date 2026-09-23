'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Gamepad2, MessageCircle, MapPin, Clock, ShieldCheck, Heart } from 'lucide-react';
import { DEFAULT_SETTINGS, KOLHAPUR_AREAS } from '../lib/kolhapur-data';

export default function Footer() {
  const router = useRouter();
  const [tapCount, setTapCount] = useState(0);

  const handleSecretTap = () => {
    setTapCount((prev) => {
      const next = prev + 1;
      if (next >= 5) {
        router.push('/admin');
        return 0;
      }
      return next;
    });
    setTimeout(() => setTapCount(0), 3000);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        router.push('/admin');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [router]);
  return (
    <footer className="relative bg-[#05070B] border-t border-white/10 pt-16 pb-12 overflow-hidden">
      {/* Subtle background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-24 bg-gradient-to-b from-[#2F6BFF]/10 to-transparent blur-2xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/10">
          {/* Col 1 & 2: Brand Info */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-3 mb-4">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-[#2F6BFF] to-[#22E5FF] p-0.5 shadow-lg shadow-[#2F6BFF]/30">
                <div className="w-full h-full bg-[#07090F] rounded-[10px] flex items-center justify-center">
                  <Gamepad2 className="w-5 h-5 text-[#FFB020]" />
                </div>
              </div>
              <span className="font-black text-2xl tracking-wider text-white">
                OO7 <span className="text-[#22E5FF]">GAMING</span> <span className="text-[#FFB020] font-medium text-lg">KOLHAPUR</span>
              </span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-6 max-w-sm">
              Kolhapur&apos;s premier hourly PlayStation 5 console rental service at just ₹200/hour.
              100% Free doorstep delivery and refundable ₹1,000 deposit.
            </p>

            {/* Kolhapur Service Area Chip */}
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-white/5 border border-white/10 max-w-sm">
              <MapPin className="w-5 h-5 text-[#22E5FF] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-white">Free Doorstep Delivery in Kolhapur</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Rajarampuri, Tarabai Park, Shahupuri, Rankala, Kasba Bawada, Vidyanagar & All Outskirts.
                </p>
              </div>
            </div>
          </div>

          {/* Col 3: Quick Navigation */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <Gamepad2 className="w-4 h-4 text-[#2F6BFF]" />
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-gray-400">
              <li>
                <Link href="/plans" className="hover:text-white transition-colors">
                  Hourly Plans & Pricing
                </Link>
              </li>
              <li>
                <Link href="/games" className="hover:text-white transition-colors">
                  Games Catalogue (8+ Titles)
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

          {/* Col 4: Trust & Policies */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#2EE59D]" />
              Trust & Safety
            </h4>
            <ul className="space-y-2.5 text-sm text-gray-400">
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy (DPDP Act)
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white transition-colors">
                  FAQ & Cancellation Rules
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: WhatsApp Direct Support */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-[#2EE59D]" />
              Instant Contact
            </h4>
            <p className="text-xs text-gray-400 mb-3">
              Fastest response via WhatsApp for questions, custom group plans, or immediate delivery requests.
            </p>
            <a
              href={`https://wa.me/${DEFAULT_SETTINGS.whatsapp_number}?text=${encodeURIComponent('Hello OO7 Gaming Kolhapur, I want to inquire about renting a PS5!')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2EE59D]/15 hover:bg-[#2EE59D]/25 border border-[#2EE59D]/40 text-[#2EE59D] text-xs font-bold transition-all hover:scale-[1.02]"
            >
              <MessageCircle className="w-4 h-4" />
              Chat on WhatsApp
            </a>
            <div className="mt-4 flex items-center gap-2 text-xs text-gray-400">
              <Clock className="w-3.5 h-3.5 text-gray-500" />
              <span>Deliveries: 10:00 AM – 8:00 PM</span>
            </div>
          </div>
        </div>

        {/* Mandatory Sony Disclaimer & Copyright */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p className="text-center md:text-left leading-relaxed max-w-2xl">
            <strong className="text-gray-400">Important Disclaimer:</strong> Independent rental service, not affiliated with Sony Interactive Entertainment Inc., PlayStation, or any of its subsidiaries. All game titles, trademarks, logos, and brand marks are property of their respective owners.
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
