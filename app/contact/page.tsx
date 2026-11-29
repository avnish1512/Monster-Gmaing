'use client';

import React from 'react';
import { MessageCircle, Phone, Clock, MapPin } from 'lucide-react';
import { DEFAULT_SETTINGS, KOLHAPUR_AREAS } from '../../lib/kolhapur-data';
import { useHydrated, useLanguage } from '../../lib/use-store';

export default function ContactPage() {
  const hydrated = useHydrated();
  const lang = useLanguage();
  const activeLang = hydrated ? lang : 'en';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#2F6BFF]/10 text-[#22E5FF] border border-[#2F6BFF]/30 mb-3">
          <MapPin className="w-3.5 h-3.5" />
          Kolhapur Local Operations
        </span>
        <h1 className="font-heading text-3xl sm:text-5xl font-extrabold text-white mb-3">
          Contact OO7 Gaming Kolhapur
        </h1>
        <p className="text-[#BAC3D6] text-sm">
          100% Free doorstep delivery and setup across Kolhapur. Reach out for slot availability,
          payment verification, or custom group sessions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="glass-panel p-6 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-xl bg-[#2EE59D]/15 border border-[#2EE59D]/30 flex items-center justify-center text-[#2EE59D] mb-4">
              <MessageCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">WhatsApp Direct Support</h3>
            <p className="text-xs text-[#8E97AD] mb-4">
              Fastest response for urgent slot bookings, UPI confirmation, and live delivery updates.
            </p>
          </div>
          <a
            href={`https://wa.me/${DEFAULT_SETTINGS.whatsapp_number}?text=${encodeURIComponent(
              'Hi OO7 Gaming Kolhapur! I would like to book a PS5 console.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 rounded-xl text-center text-xs font-bold text-[#06070B] bg-[#2EE59D] hover:bg-[#27cc8a] transition-all"
          >
            Start WhatsApp Chat
          </a>
        </div>

        <div className="glass-panel p-6 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-xl bg-[#2F6BFF]/15 border border-[#2F6BFF]/30 flex items-center justify-center text-[#22E5FF] mb-4">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">Operating Hours</h3>
            <p className="text-xs text-[#8E97AD] mb-4">
              We dispatch deliveries and pickups daily during scheduled operating windows.
            </p>
            <div className="p-3 rounded-xl bg-white/5 space-y-1.5 text-xs">
              <div className="flex justify-between text-gray-300">
                <span>Deliveries:</span>
                <span className="font-mono font-bold text-white">10:00 AM – 8:00 PM</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>WhatsApp Support:</span>
                <span className="font-mono font-bold text-white">9:00 AM – 10:00 PM</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Days:</span>
                <span className="font-bold text-[#2EE59D]">All 7 Days Open</span>
              </div>
            </div>
          </div>
          <div className="text-[11px] text-[#8E97AD] pt-3 border-t border-white/5 mt-4">
            3-hour advance notice required for same-day delivery
          </div>
        </div>

        <div className="glass-panel p-6 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-xl bg-[#B24BFF]/15 border border-[#B24BFF]/30 flex items-center justify-center text-[#B24BFF] mb-4">
              <Phone className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">Direct Helpline</h3>
            <p className="text-xs text-[#8E97AD] mb-4">
              For technician coordination or on-route delivery updates.
            </p>
            <p className="font-mono text-xl font-extrabold text-white mb-1">
              {DEFAULT_SETTINGS.contact_phone}
            </p>
            <p className="text-xs text-[#8E97AD]">Available during delivery hours</p>
          </div>
          <a
            href={`tel:${DEFAULT_SETTINGS.contact_phone}`}
            className="w-full py-2.5 rounded-xl text-center text-xs font-bold text-white bg-white/10 hover:bg-white/15 border border-white/15 transition-all"
          >
            Call Helpline
          </a>
        </div>
      </div>

      <div className="glass-panel p-6 sm:p-8">
        <h2 className="font-heading text-xl font-bold text-white mb-2 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-[#22E5FF]" />
          Covered Neighborhoods in Kolhapur
        </h2>
        <p className="text-xs text-[#8E97AD] mb-6 max-w-2xl">
          100% Free Doorstep Delivery across all Kolhapur city neighborhoods and outskirts
          (including Atigre, Shiroli MIDC, and Gokul Shirgaon).
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {KOLHAPUR_AREAS.map((area) => (
            <div
              key={area.name}
              className="p-3 rounded-xl bg-white/[0.03] border border-white/5 flex flex-col justify-between"
            >
              <p className="text-xs font-bold text-white">
                {activeLang === 'mr' ? area.nameMr : area.name}
              </p>
              <div className="flex items-center justify-between text-[10px] font-mono mt-2 pt-2 border-t border-white/5">
                <span className="text-[#8E97AD]">{area.pincode}</span>
                <span className="font-bold text-[#2EE59D]">FREE Delivery</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
