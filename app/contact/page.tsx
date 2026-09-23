'use client';

import React from 'react';
import {
  MessageCircle,
  Phone,
  Clock,
  MapPin,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { DEFAULT_SETTINGS, KOLHAPUR_AREAS } from '../../lib/kolhapur-data';

export default function ContactPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#2F6BFF]/10 text-[#22E5FF] border border-[#2F6BFF]/30 mb-3">
          <MapPin className="w-3.5 h-3.5" />
          Kolhapur Local Operations
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white mb-3">
          Contact OO7 Gaming Kolhapur
        </h1>
        <p className="text-gray-300 text-sm">
          We operate as a 100% free doorstep delivery service across Kolhapur. Reach out for bookings, inquiries, or custom hourly gaming sessions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {/* Card 1: WhatsApp */}
        <div className="glass-panel p-6 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-xl bg-[#2EE59D]/15 border border-[#2EE59D]/30 flex items-center justify-center text-[#2EE59D] mb-4">
              <MessageCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">WhatsApp Direct Support</h3>
            <p className="text-xs text-gray-400 mb-4">
              Fastest response for urgent slot bookings, payment verification, and delivery tracking.
            </p>
          </div>
          <a
            href={`https://wa.me/${DEFAULT_SETTINGS.whatsapp_number}?text=${encodeURIComponent('Hi OO7 Gaming Kolhapur! I would like to book a PS5 console.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 rounded-xl text-center text-xs font-bold text-[#07090F] bg-[#2EE59D] hover:bg-[#27cc8a] transition-all"
          >
            Start WhatsApp Chat
          </a>
        </div>

        {/* Card 2: Operating Hours */}
        <div className="glass-panel p-6 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-xl bg-[#2F6BFF]/15 border border-[#2F6BFF]/30 flex items-center justify-center text-[#22E5FF] mb-4">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">Operating Hours</h3>
            <p className="text-xs text-gray-400 mb-4">
              We dispatch deliveries and collections strictly within permitted hours.
            </p>
            <div className="p-3 rounded-lg bg-white/5 space-y-1 text-xs">
              <div className="flex justify-between text-gray-300">
                <span>Deliveries:</span>
                <span className="font-bold text-white">10:00 AM – 8:00 PM</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>WhatsApp Support:</span>
                <span className="font-bold text-white">9:00 AM – 10:00 PM</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Days:</span>
                <span className="font-bold text-[#2EE59D]">All 7 Days Open</span>
              </div>
            </div>
          </div>
          <div className="text-[11px] text-gray-400 pt-3 border-t border-white/5 mt-4">
            3-hour advance notice required for same-day delivery
          </div>
        </div>

        {/* Card 3: Direct Phone */}
        <div className="glass-panel p-6 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-xl bg-[#B24BFF]/15 border border-[#B24BFF]/30 flex items-center justify-center text-[#B24BFF] mb-4">
              <Phone className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">Direct Helpline</h3>
            <p className="text-xs text-gray-400 mb-4">
              For technician coordination or on-route delivery updates.
            </p>
            <p className="text-xl font-extrabold text-white mb-1">
              {DEFAULT_SETTINGS.contact_phone}
            </p>
            <p className="text-xs text-gray-400">Available during delivery hours</p>
          </div>
          <a
            href={`tel:${DEFAULT_SETTINGS.contact_phone}`}
            className="w-full py-2.5 rounded-xl text-center text-xs font-bold text-white bg-white/10 hover:bg-white/15 border border-white/15 transition-all"
          >
            Call Helpline
          </a>
        </div>
      </div>

      {/* Kolhapur Coverage Grid */}
      <div className="glass-panel p-6 sm:p-8">
        <h3 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-[#22E5FF]" />
          Covered Neighborhoods in Kolhapur
        </h3>
        <p className="text-xs text-gray-400 mb-6 max-w-2xl">
          Our dispatch vehicle covers all sectors of Kolhapur. City zones enjoy flat ₹50 doorstep setup; outskirts (such as Atigre or Shiroli MIDC) are ₹100.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {KOLHAPUR_AREAS.map((area) => (
            <div
              key={area.name}
              className="p-3 rounded-xl bg-white/5 border border-white/5 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-bold text-white">{area.name}</p>
                <p className="text-[11px] text-gray-400">{area.nameMr}</p>
              </div>
              <div className="flex items-center justify-between text-[10px] mt-2 pt-2 border-t border-white/5">
                <span className="text-gray-400">{area.pincode}</span>
                <span
                  className={`font-semibold ${
                    area.type === 'city' ? 'text-[#2EE59D]' : 'text-[#22E5FF]'
                  }`}
                >
                  ₹{area.fee} fee
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
