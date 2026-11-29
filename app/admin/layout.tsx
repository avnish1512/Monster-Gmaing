'use client';

import React, { useState, useEffect, useCallback, useSyncExternalStore } from 'react';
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
  Lock,
  AlertCircle,
  Delete,
  LogOut,
} from 'lucide-react';
import { useHydrated } from '../../lib/use-store';

const MASTER_ADMIN_PIN = '0077';
const ADMIN_AUTH_KEY = 'oo7_admin_authenticated';
const ADMIN_AUTH_EVENT = 'oo7_admin_auth_change';

function subscribeAdminAuth(onChange: () => void) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(ADMIN_AUTH_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(ADMIN_AUTH_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

function getAdminAuthSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  return sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true';
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const isAuthenticated = useSyncExternalStore(
    subscribeAdminAuth,
    getAdminAuthSnapshot,
    () => false
  );

  const [pinInput, setPinInput] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const verifyPin = useCallback((entered: string) => {
    if (entered === MASTER_ADMIN_PIN) {
      sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
      window.dispatchEvent(new Event(ADMIN_AUTH_EVENT));
      setErrorMsg('');
      setPinInput('');
    } else {
      setErrorMsg('Invalid staff passcode. Access denied.');
      setPinInput('');
    }
  }, []);

  const handleKeyPress = useCallback(
    (digit: string) => {
      setPinInput((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + digit;
        setErrorMsg('');
        if (next.length === 4) {
          queueMicrotask(() => verifyPin(next));
        }
        return next;
      });
    },
    [verifyPin]
  );

  const handleBackspace = useCallback(() => {
    setPinInput((prev) => prev.slice(0, -1));
    setErrorMsg('');
  }, []);

  const handleClear = useCallback(() => {
    setPinInput('');
    setErrorMsg('');
  }, []);

  useEffect(() => {
    if (isAuthenticated) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handleKeyPress(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Escape') {
        handleClear();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAuthenticated, handleKeyPress, handleBackspace, handleClear]);

  const handleLockAdmin = () => {
    sessionStorage.removeItem(ADMIN_AUTH_KEY);
    window.dispatchEvent(new Event(ADMIN_AUTH_EVENT));
    setPinInput('');
  };

  const adminNav = [
    { href: '/admin', label: 'Overview', icon: LayoutDashboard },
    { href: '/admin/payments', label: 'Payment Queue', icon: CreditCard },
    { href: '/admin/bookings', label: 'All Bookings', icon: CalendarDays },
    { href: '/admin/calendar', label: 'Schedule & Blocks', icon: CalendarDays },
    { href: '/admin/consoles', label: 'Consoles Fleet', icon: Tv },
    { href: '/admin/games', label: 'Games & Matrix', icon: Gamepad2 },
    { href: '/admin/settings', label: 'Settings & UPI', icon: Settings },
  ];

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-[#06070B] flex items-center justify-center text-gray-500 text-xs font-mono">
        Authenticating terminal...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#06070B] text-[#F2F5FC] flex flex-col items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute w-96 h-96 rounded-full bg-[#B24BFF]/10 blur-3xl pointer-events-none" />

        <div className="glass-panel p-8 sm:p-10 border-white/15 max-w-sm w-full relative z-10 shadow-2xl text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#B24BFF]/20 text-[#B24BFF] border border-[#B24BFF]/30 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7" />
          </div>

          <h1 className="font-heading text-xl font-extrabold text-white tracking-wide">
            Staff Terminal Access
          </h1>
          <p className="text-xs text-[#8E97AD] mt-1 mb-6">
            Enter 4-digit Master Passcode to access OO7 Gaming admin controls.
          </p>

          <div className="flex items-center justify-center gap-3.5 mb-6">
            {[0, 1, 2, 3].map((idx) => {
              const isFilled = pinInput.length > idx;
              return (
                <div
                  key={idx}
                  className={`w-4 h-4 rounded-full transition-all duration-200 ${
                    isFilled
                      ? 'bg-[#22E5FF] scale-125 shadow-[0_0_12px_#22E5FF]'
                      : 'bg-white/15 border border-white/20'
                  }`}
                />
              );
            })}
          </div>

          {errorMsg && (
            <div className="mb-4 p-2.5 rounded-xl bg-red-950/40 border border-[#FF4D6A]/40 text-[#FF4D6A] text-xs font-semibold flex items-center justify-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2.5 max-w-[260px] mx-auto mb-6">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleKeyPress(digit)}
                className="h-12 rounded-xl bg-white/5 hover:bg-white/10 active:scale-95 border border-white/10 text-white font-mono font-bold text-lg transition-all flex items-center justify-center"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={handleClear}
              className="h-12 rounded-xl bg-white/5 hover:bg-white/10 active:scale-95 border border-white/10 text-gray-400 font-bold text-xs transition-all flex items-center justify-center"
            >
              CLEAR
            </button>
            <button
              type="button"
              onClick={() => handleKeyPress('0')}
              className="h-12 rounded-xl bg-white/5 hover:bg-white/10 active:scale-95 border border-white/10 text-white font-mono font-bold text-lg transition-all flex items-center justify-center"
            >
              0
            </button>
            <button
              type="button"
              aria-label="Backspace"
              onClick={handleBackspace}
              className="h-12 rounded-xl bg-white/5 hover:bg-white/10 active:scale-95 border border-white/10 text-gray-400 hover:text-white transition-all flex items-center justify-center"
            >
              <Delete className="w-5 h-5" />
            </button>
          </div>

          <Link
            href="/"
            className="text-xs text-[#8E97AD] hover:text-white transition-colors inline-flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Return to Website
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#06070B] text-[#F2F5FC]">
      <div className="bg-[#0B0E17] border-b border-white/10 px-4 sm:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#B24BFF]/20 border border-[#B24BFF]/40 text-[#B24BFF] text-xs font-bold">
            <Shield className="w-3.5 h-3.5" />
            STAFF ADMIN
          </div>
          <span className="text-xs text-[#8E97AD] hidden sm:inline">
            OO7 Gaming Kolhapur Fleet &amp; Console Management
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleLockAdmin}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold text-gray-400 hover:text-red-400 hover:bg-red-950/20 border border-white/10 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" /> Lock Terminal
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Public Site
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center gap-1 overflow-x-auto pb-3 mb-6 border-b border-white/10 scrollbar-hide">
          {adminNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#B24BFF] text-white shadow-lg shadow-[#B24BFF]/30'
                    : 'text-[#8E97AD] hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </div>

        {children}
      </div>
    </div>
  );
}
