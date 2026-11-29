'use client';

import React, { useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import { AppStore } from '../../../lib/store';
import { Settings } from '../../../lib/types';
import { useStoreSettings } from '../../../lib/use-store';

export default function AdminSettingsPage() {
  const storedSettings = useStoreSettings();
  const [draft, setDraft] = useState<Settings | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const settings = draft ?? storedSettings;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    AppStore.saveSettings(settings);
    setDraft(null);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white">
          Business &amp; UPI Settings
        </h1>
        <p className="text-xs sm:text-sm text-[#8E97AD] mt-1">
          Configure UPI payment details, hourly rate, extra controller fee, and operational hours.
        </p>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-[#2EE59D]/40 text-[#2EE59D] text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Settings saved! Live prices and booking slots are updated.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="glass-panel p-6 sm:p-8 space-y-6">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#22E5FF] mb-3">
            UPI Merchant Payment Details
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-gray-300 mb-1">UPI ID / VPA *</label>
              <input
                type="text"
                required
                value={settings.upi_id}
                onChange={(e) => setDraft({ ...settings, upi_id: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white font-mono focus:outline-none focus:border-[#22E5FF]"
              />
              <span className="text-[10px] text-gray-500 mt-1 block">
                Target UPI ID encoded into customer dynamic QR codes
              </span>
            </div>

            <div>
              <label className="block font-semibold text-gray-300 mb-1">
                Payee Legal / Display Name *
              </label>
              <input
                type="text"
                required
                value={settings.upi_payee_name}
                onChange={(e) => setDraft({ ...settings, upi_payee_name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-[#22E5FF]"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-white/10">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#2EE59D] mb-3">
            Hourly Pricing, Controllers &amp; Deposit
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-gray-300 mb-1">Rate Per Hour (₹) *</label>
              <input
                type="number"
                min={50}
                value={settings.price_per_hour_inr}
                onChange={(e) =>
                  setDraft({ ...settings, price_per_hour_inr: Number(e.target.value) })
                }
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white font-mono focus:outline-none"
              />
              <span className="text-[10px] text-gray-500 mt-1 block">Default: ₹200/hr</span>
            </div>

            <div>
              <label className="block font-semibold text-gray-300 mb-1">
                Extra Controller (₹) *
              </label>
              <input
                type="number"
                min={0}
                value={settings.extra_controller_fee_inr}
                onChange={(e) =>
                  setDraft({ ...settings, extra_controller_fee_inr: Number(e.target.value) })
                }
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white font-mono focus:outline-none"
              />
              <span className="text-[10px] text-gray-500 mt-1 block">Default: ₹100/unit</span>
            </div>

            <div>
              <label className="block font-semibold text-gray-300 mb-1">
                Security Deposit (₹) *
              </label>
              <input
                type="number"
                min={0}
                value={settings.default_deposit_inr}
                onChange={(e) =>
                  setDraft({ ...settings, default_deposit_inr: Number(e.target.value) })
                }
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white font-mono focus:outline-none"
              />
              <span className="text-[10px] text-gray-500 mt-1 block">Refundable (₹1,000)</span>
            </div>

            <div>
              <label className="block font-semibold text-gray-300 mb-1">
                Kolhapur Delivery (₹)
              </label>
              <input
                type="number"
                value={settings.city_delivery_fee_inr}
                onChange={(e) =>
                  setDraft({ ...settings, city_delivery_fee_inr: Number(e.target.value) })
                }
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white font-mono focus:outline-none"
              />
              <span className="text-[10px] text-gray-500 mt-1 block">0 = Free Delivery</span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-white/10">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#B24BFF] mb-3">
            Timings &amp; Buffer Engine
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-gray-300 mb-1">
                Delivery Start (24h)
              </label>
              <input
                type="number"
                min={6}
                max={14}
                value={settings.opening_hours_start}
                onChange={(e) =>
                  setDraft({ ...settings, opening_hours_start: Number(e.target.value) })
                }
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white font-mono focus:outline-none"
              />
              <span className="text-[10px] text-gray-500 mt-1 block">Default: 10 (10 AM)</span>
            </div>

            <div>
              <label className="block font-semibold text-gray-300 mb-1">Delivery End (24h)</label>
              <input
                type="number"
                min={16}
                max={24}
                value={settings.opening_hours_end}
                onChange={(e) =>
                  setDraft({ ...settings, opening_hours_end: Number(e.target.value) })
                }
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white font-mono focus:outline-none"
              />
              <span className="text-[10px] text-gray-500 mt-1 block">Default: 20 (8 PM)</span>
            </div>

            <div>
              <label className="block font-semibold text-gray-300 mb-1">Buffer (Minutes)</label>
              <input
                type="number"
                value={settings.buffer_minutes}
                onChange={(e) =>
                  setDraft({ ...settings, buffer_minutes: Number(e.target.value) })
                }
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white font-mono focus:outline-none"
              />
              <span className="text-[10px] text-gray-500 mt-1 block">Travel &amp; sanitization</span>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#2F6BFF] to-[#22E5FF] shadow-lg hover:scale-[1.01] transition-transform flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" /> Save Business Configuration
        </button>
      </form>
    </div>
  );
}
