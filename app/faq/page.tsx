'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { HelpCircle, ChevronDown, MessageCircle, ArrowRight } from 'lucide-react';
import { DEFAULT_SETTINGS } from '../../lib/kolhapur-data';
import { useHydrated, useStoreSettings } from '../../lib/use-store';

export default function FaqPage() {
  const hydrated = useHydrated();
  const settings = useStoreSettings();
  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  const hourlyRate = hydrated ? settings.price_per_hour_inr : DEFAULT_SETTINGS.price_per_hour_inr;
  const ctrlFee = hydrated
    ? settings.extra_controller_fee_inr
    : DEFAULT_SETTINGS.extra_controller_fee_inr;
  const deposit = hydrated ? settings.default_deposit_inr : DEFAULT_SETTINGS.default_deposit_inr;

  const faqs = [
    {
      category: 'Booking & Delivery',
      items: [
        {
          q: 'What are the delivery hours in Kolhapur?',
          a: 'We deliver between 10:00 AM and 8:00 PM every day. Deliveries are scheduled on the hour, with a 60-minute buffer window for travel, cleaning, and testing.',
        },
        {
          q: 'Can I book for the same day?',
          a: 'Yes! Same-day bookings are accepted as long as your requested start time is at least 3 hours away so our team can sanitize the console and dispatch.',
        },
        {
          q: 'How long do you hold a slot while I pay?',
          a: 'When you complete the booking wizard, your console slot is held exclusively for 30 minutes while you pay the ₹100 UPI advance and submit your UTR reference.',
        },
        {
          q: 'Which areas do you serve and what is the delivery fee?',
          a: 'We provide 100% Free Doorstep Delivery across all Kolhapur areas (Rajarampuri, Tarabai Park, Shahupuri, Kasba Bawada, Rankala, Laxmipuri, Ruikar Colony, Atigre, Shiroli MIDC, etc.). Share your live GPS location during booking for seamless delivery.',
        },
      ],
    },
    {
      category: 'Hourly Pricing & Security Deposit',
      items: [
        {
          q: 'How does hourly pricing work?',
          a: `Rentals start at a base minimum of 3 hours for ₹${hourlyRate * 3} (₹${hourlyRate}/hour). Extra wireless controllers are ₹${ctrlFee} each. Delivery is completely free!`,
        },
        {
          q: 'How does manual UPI payment work?',
          a: 'After selecting your hours and games, you pay ₹100 booking advance using our verified UPI QR code, UPI ID, or tap-to-pay link, then enter your 12-digit UTR number and screenshot. The remaining balance is collected upon doorstep handover.',
        },
        {
          q: `Why is there a ₹${deposit.toLocaleString('en-IN')} security deposit?`,
          a: `The PS5 is a high-value gaming console. The ₹${deposit.toLocaleString('en-IN')} refundable security deposit covers accidental damage and is 100% refunded immediately via UPI or cash after our technician inspects the unit at pickup.`,
        },
        {
          q: 'Can I pay the balance in cash at delivery?',
          a: 'Yes! You pay ₹100 advance online by UPI to confirm the slot. The remaining rental balance and security deposit can be paid via UPI or cash when our technician delivers the console.',
        },
      ],
    },
    {
      category: 'Games & Hardware',
      items: [
        {
          q: 'Are PlayStation Plus Extra / Deluxe games included?',
          a: 'Yes! We include top PlayStation Plus catalogue titles (Ghost of Tsushima, Horizon Forbidden West, Demon’s Souls, Returnal, Spider-Man: Miles Morales) plus hit sports & fighting titles. Pick up to 3 games per booking.',
        },
        {
          q: 'What is included in the standard rental package?',
          a: `1 PlayStation 5 console, 1 wireless controller, ultra high-speed HDMI 2.1 cable, AC power cable, and USB charging cable. Additional controllers are ₹${ctrlFee} each. (Note: We do not supply TV screens or monitors; connect to your own TV via HDMI.)`,
        },
        {
          q: 'Can I sign in to my own PSN account?',
          a: 'No. To ensure safety and prevent accidental purchases or account locks, personal account sign-in is disabled. All selected games are ready to launch on our accounts.',
        },
      ],
    },
    {
      category: 'Cancellations & Delays',
      items: [
        {
          q: 'What is your cancellation policy?',
          a: 'Free cancellation with 100% refund up to 6 hours before your confirmed start time. Cancellations under 6 hours incur a 50% rental fee deduction. No-shows forfeit the rental fee, while deposits are always refunded in full.',
        },
        {
          q: 'What happens if I return the console late?',
          a: `Late returns delay the next customer and are billed at ₹${hourlyRate} per extra hour, deducted directly from your security deposit.`,
        },
      ],
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#2EE59D]/10 text-[#2EE59D] border border-[#2EE59D]/30 mb-3">
          <HelpCircle className="w-3.5 h-3.5" />
          Got Questions?
        </span>
        <h1 className="font-heading text-3xl sm:text-5xl font-extrabold text-white mb-3">
          Frequently Asked Questions
        </h1>
        <p className="text-[#BAC3D6] text-sm">
          Everything you need to know about renting a PS5 with OO7 Gaming in Kolhapur.
        </p>
      </div>

      <div className="space-y-10 mb-16">
        {faqs.map((cat, cIdx) => (
          <div key={cIdx}>
            <h2 className="text-lg font-bold text-white mb-4 pb-2 border-b border-white/10 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#22E5FF]" />
              {cat.category}
            </h2>
            <div className="space-y-3">
              {cat.items.map((item, iIdx) => {
                const uniqueKey = cIdx * 100 + iIdx;
                const isOpen = activeFaq === uniqueKey;
                return (
                  <div key={uniqueKey} className="glass-panel overflow-hidden border-white/10">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setActiveFaq(isOpen ? null : uniqueKey)}
                      className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 font-semibold text-white text-sm hover:text-[#22E5FF] transition-colors"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          isOpen ? 'rotate-180 text-[#22E5FF]' : 'text-gray-400'
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-[#BAC3D6] border-t border-white/5 leading-relaxed">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="glass-panel p-8 text-center flex flex-col items-center">
        <h3 className="font-heading text-xl font-bold text-white mb-2">Still have questions?</h3>
        <p className="text-xs text-[#8E97AD] mb-6 max-w-md">
          Chat with our Kolhapur team directly on WhatsApp or jump straight into booking your slot.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <a
            href={`https://wa.me/${DEFAULT_SETTINGS.whatsapp_number}?text=${encodeURIComponent(
              'Hello OO7 Gaming Kolhapur, I have a quick question about PS5 rental.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-bold text-[#06070B] bg-[#2EE59D] hover:bg-[#28cf8d] shadow-lg transition-transform hover:scale-105"
          >
            <MessageCircle className="w-4 h-4" />
            Chat on WhatsApp Now
          </a>
          <Link
            href="/book"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-bold text-white bg-white/10 hover:bg-white/15 border border-white/15"
          >
            Book a Slot <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
