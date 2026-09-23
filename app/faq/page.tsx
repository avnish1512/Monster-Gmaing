'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { HelpCircle, ChevronDown, MessageCircle, ArrowRight } from 'lucide-react';
import { DEFAULT_SETTINGS } from '../../lib/kolhapur-data';

export default function FaqPage() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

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
          a: 'When you complete the booking wizard, your console slot is held exclusively for 30 minutes to give you time to scan the UPI QR code and upload the UTR reference number.',
        },
        {
          q: 'Which areas do you serve and what is the delivery fee?',
          a: 'We provide 100% Free Doorstep Delivery across all Kolhapur areas (Rajarampuri, Tarabai Park, Shahupuri, Kasba Bawada, Rankala, Laxmipuri, Ruikar Colony, etc.). You can easily share your live GPS location during booking for seamless delivery.',
        },
      ],
    },
    {
      category: 'Hourly Pricing & Security Deposit',
      items: [
        {
          q: 'How does hourly pricing work?',
          a: 'Rentals start at a base minimum of 3 hours for ₹600 (₹200/hour). Additional hours are just ₹200/hour. Extra DualSense controllers are ₹100 each. Delivery is completely free!',
        },
        {
          q: 'How does manual UPI payment work?',
          a: 'After selecting your hours and games, you will see our verified UPI QR code, UPI ID, and tap-to-pay link. Pay using PhonePe, Google Pay, or Paytm, then enter your 12-digit UTR number and upload a screenshot.',
        },
        {
          q: 'Why is there a ₹1,000 security deposit?',
          a: 'The PS5 is a high-value gaming console. The ₹1,000 refundable security deposit covers potential accidental damage. It is 100% refunded immediately after our technician inspects the unit upon pickup.',
        },
        {
          q: 'Can I pay cash instead of UPI?',
          a: 'The rental fee must be paid by UPI to confirm the booking in the system. The security deposit can either be paid via UPI or paid in cash to the delivery technician upon doorstep handover.',
        },
      ],
    },
    {
      category: 'Games & Hardware',
      items: [
        {
          q: 'Are PlayStation Plus Extra / Deluxe games included?',
          a: 'Yes! We feature top PlayStation Plus catalogue titles (like Ghost of Tsushima, Horizon Forbidden West, Demon\'s Souls, Returnal, Spider-Man Miles Morales) plus blockbuster disc releases. You can select up to 3 games per rental session pre-installed and ready to play.',
        },
        {
          q: 'What is included in the standard rental package?',
          a: '1 PlayStation 5 console, 1 DualSense wireless controller, ultra high-speed HDMI 2.1 cable, AC power cable, and controller charging cable. Additional controllers can be added for ₹100 each. (Note: We do not supply TV screens or monitors; please connect to your own TV via HDMI).',
        },
        {
          q: 'Can I sign in to my own PSN account?',
          a: 'No. To ensure safety and prevent accidental purchases or account locking, personal account sign-in is disabled. All games are already unlocked on our business accounts.',
        },
      ],
    },
    {
      category: 'Cancellations & Delays',
      items: [
        {
          q: 'What is your cancellation policy?',
          a: 'Free cancellation with 100% refund up to 6 hours before your confirmed start time. Cancellations under 6 hours incur a 50% rental deduction. In case of no-show, the rental fee is forfeited, but your deposit is always fully refunded.',
        },
        {
          q: 'What happens if I return the console late?',
          a: 'Late returns delay the next customer and are billed at ₹200 per extra hour, deducted directly from your security deposit.',
        },
      ],
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#2EE59D]/10 text-[#2EE59D] border border-[#2EE59D]/30 mb-3">
          <HelpCircle className="w-3.5 h-3.5" />
          Got Questions?
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white mb-3">
          Frequently Asked Questions
        </h1>
        <p className="text-gray-300 text-sm">
          Everything you need to know about the PS5 rental process with OO7 Gaming in Kolhapur.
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
                  <div
                    key={uniqueKey}
                    className="glass-panel overflow-hidden border-white/10"
                  >
                    <button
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
                      <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-gray-300 border-t border-white/5 leading-relaxed">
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

      {/* Still have questions? */}
      <div className="glass-panel p-8 text-center flex flex-col items-center">
        <h3 className="text-xl font-bold text-white mb-2">Still have questions?</h3>
        <p className="text-xs text-gray-400 mb-6 max-w-md">
          Chat with our Kolhapur team directly on WhatsApp for instant answers regarding bookings, game availability, or custom session lengths.
        </p>
        <a
          href={`https://wa.me/${DEFAULT_SETTINGS.whatsapp_number}?text=${encodeURIComponent('Hello OO7 Gaming Kolhapur, I have a quick question about PS5 rental.')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-bold text-[#07090F] bg-[#2EE59D] hover:bg-[#28cf8d] shadow-lg shadow-[#2EE59D]/30 transition-transform hover:scale-105"
        >
          <MessageCircle className="w-4 h-4" />
          Chat on WhatsApp Now
        </a>
      </div>
    </div>
  );
}
