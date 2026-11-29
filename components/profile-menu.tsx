'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Calendar, LogOut, HelpCircle, CheckCircle2 } from 'lucide-react';
import { CustomerUser } from '../lib/types';
import { AppStore } from '../lib/store';

export function GamerAvatar({
  name,
  size = 'md',
  showRing = false,
}: {
  avatarColor?: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showRing?: boolean;
}) {
  const initial = (name || 'G').charAt(0).toUpperCase();

  const sizeClasses = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-xl',
    xl: 'w-20 h-20 text-2xl',
  }[size];

  return (
    <div
      className={`relative ${sizeClasses} rounded-full bg-gradient-to-tr from-[#22E5FF] via-[#2F6BFF] to-[#FFB020] text-white flex items-center justify-center font-black shadow-md shrink-0 select-none border border-white/20 ${
        showRing ? 'ring-2 ring-[#22E5FF] ring-offset-2 ring-offset-[#06070B]' : ''
      }`}
    >
      <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">{initial}</span>
    </div>
  );
}

export function ProfileMenu({ currentUser }: { currentUser: CustomerUser }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const currentDisplayName = currentUser.name;

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative flex items-center justify-center p-0.5 rounded-full hover:ring-2 hover:ring-[#22E5FF] hover:ring-offset-2 hover:ring-offset-[#06070B] transition-all duration-200 shadow-lg focus:outline-none"
        aria-haspopup="menu"
        aria-expanded={open}
        title={`Profile: ${currentDisplayName}`}
      >
        <GamerAvatar name={currentDisplayName} size="md" showRing={open} />
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-2 w-72 rounded-2xl bg-[#0B0E17]/98 backdrop-blur-2xl border border-white/15 shadow-2xl p-2 z-50"
          role="menu"
        >
          <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 mb-2">
            <GamerAvatar name={currentDisplayName} size="md" showRing />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-extrabold text-white truncate block">
                  {currentDisplayName}
                </span>
                <span className="text-[9px] px-1.5 py-0.5 bg-[#2EE59D]/20 text-[#2EE59D] font-bold rounded flex items-center gap-0.5">
                  <CheckCircle2 className="w-2.5 h-2.5" /> Verified
                </span>
              </div>
              <p className="text-[10px] text-gray-300 font-mono mt-0.5 truncate">
                {currentUser.email}
              </p>
              {currentUser.phone && (
                <p className="text-[10px] text-gray-400 font-mono truncate">
                  +91 {currentUser.phone}
                </p>
              )}
              {currentUser.preferred_area && (
                <p className="text-[10px] text-[#22E5FF] truncate mt-0.5">
                  {currentUser.preferred_area}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <Link
              href="/account"
              onClick={() => setOpen(false)}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-gray-300 hover:text-white hover:bg-white/10 rounded-xl transition-colors text-left"
            >
              <Calendar className="w-4 h-4 text-[#2EE59D]" />
              <span>My Bookings &amp; Portal</span>
            </Link>

            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-gray-300 hover:text-white hover:bg-white/10 rounded-xl transition-colors text-left"
            >
              <HelpCircle className="w-4 h-4 text-[#22E5FF]" />
              <span>Support &amp; WhatsApp</span>
            </Link>
          </div>

          <div className="pt-1.5 mt-1.5 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                AppStore.logout();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-950/30 rounded-xl transition-colors text-left"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
