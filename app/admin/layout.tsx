'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  CreditCard,
  CalendarDays,
  Gamepad2,
  Tv,
  Settings,
  Shield,
  ArrowLeft,
  Users,
} from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const adminNav = [
    { href: '/admin', label: 'Overview', icon: LayoutDashboard },
    { href: '/admin/payments', label: 'Payment Queue', icon: CreditCard },
    { href: '/admin/bookings', label: 'All Bookings', icon: CalendarDays },
    { href: '/admin/calendar', label: 'Schedule & Blocks', icon: CalendarDays },
    { href: '/admin/consoles', label: 'Consoles Fleet', icon: Tv },
    { href: '/admin/games', label: 'Games & Matrix', icon: Gamepad2 },
    { href: '/admin/settings', label: 'Settings & UPI', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#07090F] text-[#EAF0FF]">
      {/* Top Admin Sub-bar */}
      <div className="bg-[#0D111D] border-b border-white/10 px-4 sm:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#B24BFF]/20 border border-[#B24BFF]/40 text-[#B24BFF] text-xs font-bold">
            <Shield className="w-3.5 h-3.5" />
            ADMIN CONSOLE
          </div>
          <span className="text-xs text-gray-400 hidden sm:inline">
            OO7 Gaming Kolhapur Fleet & Console Management
          </span>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> View Public Site
        </Link>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Navigation tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-3 mb-6 border-b border-white/10 scrollbar-none">
          {adminNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#2F6BFF] text-white shadow-md shadow-[#2F6BFF]/30'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Content */}
        {children}
      </div>
    </div>
  );
}
