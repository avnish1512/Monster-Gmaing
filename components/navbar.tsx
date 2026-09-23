'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Gamepad2, Menu, X, Phone, Calendar, LogOut } from 'lucide-react';
import { AppStore } from '../lib/store';
import { TRANSLATIONS } from '../lib/kolhapur-data';
import { CustomerUser } from '../lib/types';
import { ProfileMenu, GamerAvatar } from './profile-menu';

export default function Navbar() {
  const pathname = usePathname();
  const [currentUser, setCurrentUser] = useState<CustomerUser | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const user = AppStore.getCurrentUser();
    setCurrentUser(user);

    const handleAuthChange = (e: CustomEvent<CustomerUser | null>) => {
      setCurrentUser(e.detail);
    };

    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener('auth_change' as any, handleAuthChange);
    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('auth_change' as any, handleAuthChange);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const t = TRANSLATIONS.en;

  const navLinks = [
    { href: '/', label: t.nav_home },
    { href: '/plans', label: t.nav_plans },
    { href: '/games', label: t.nav_games },
    { href: '/faq', label: t.nav_faq },
    { href: '/contact', label: t.nav_contact },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#07090F]/90 backdrop-blur-xl border-b border-white/10 shadow-2xl py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-[#FFB020] via-[#2F6BFF] to-[#22E5FF] p-0.5 shadow-lg shadow-[#FFB020]/20 group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-[#07090F] rounded-[10px] flex items-center justify-center">
                <Gamepad2 className="w-5 h-5 text-[#FFB020] group-hover:rotate-12 transition-transform" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-xl tracking-wider text-white">
                  OO7 <span className="text-[#22E5FF]">GAMING</span>
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FFB020]/15 border border-[#FFB020]/40 text-[#FFB020]">
                  KOLHAPUR
                </span>
              </div>
              <p className="text-[11px] text-gray-400 font-medium hidden sm:block">
                PS5 Hourly Rentals • ₹200/hr • Free Delivery
              </p>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1 bg-white/5 border border-white/10 px-4 py-1.5 rounded-full backdrop-blur-md">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-1.5 text-sm font-medium rounded-full transition-all ${
                    isActive
                      ? 'bg-[#2F6BFF] text-white shadow-md shadow-[#2F6BFF]/40 font-semibold'
                      : 'text-gray-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions: Lumen Profile Menu / Login Button (Clean, without Marathi & without Book PS5 button) */}
          <div className="hidden lg:flex items-center gap-3">
            {currentUser ? (
              <ProfileMenu currentUser={currentUser} />
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-[#2F6BFF] to-[#22E5FF] hover:scale-[1.02] active:scale-[0.98] text-white shadow-md shadow-[#2F6BFF]/30 transition-all"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Connect Mobile / Login</span>
              </Link>
            )}
          </div>

          {/* Mobile Actions */}
          <div className="flex lg:hidden items-center gap-2">
            {currentUser ? (
              <ProfileMenu currentUser={currentUser} />
            ) : (
              <Link
                href="/login"
                className="px-3 py-1.5 text-xs font-bold rounded-xl bg-gradient-to-r from-[#2F6BFF] to-[#22E5FF] text-white shadow-md shadow-[#2F6BFF]/30"
              >
                Login
              </Link>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-3 p-4 rounded-2xl bg-[#0D111D]/98 border border-white/15 backdrop-blur-2xl shadow-2xl flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium ${
                  pathname === link.href
                    ? 'bg-[#2F6BFF] text-white font-semibold'
                    : 'text-gray-300 hover:bg-white/5'
                }`}
              >
                {link.label}
              </Link>
            ))}

            <div className="pt-2 mt-2 border-t border-white/10 flex flex-col gap-2">
              {currentUser ? (
                <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <GamerAvatar
                        name={currentUser.name}
                        size="sm"
                        showRing
                      />
                      <div>
                        <span className="font-extrabold text-white text-xs block">
                          {currentUser.name}
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono">+91 {currentUser.phone}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        AppStore.logout();
                        setMobileMenuOpen(false);
                      }}
                      className="text-xs text-red-400 hover:text-red-300 font-bold px-2 py-1 rounded-lg hover:bg-red-950/30"
                    >
                      Logout
                    </button>
                  </div>

                  <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                    <Link
                      href="/account"
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-xs text-[#22E5FF] hover:underline font-semibold flex items-center gap-1"
                    >
                      <Calendar className="w-3.5 h-3.5" /> My Bookings & Portal
                    </Link>
                  </div>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-[#2F6BFF] to-[#22E5FF] text-white font-bold text-xs shadow-md shadow-[#2F6BFF]/30"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Connect Mobile / Login</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
