'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Gamepad2, Menu, X, Mail, Calendar, Sparkles, Globe } from 'lucide-react';
import { AppStore } from '../lib/store';
import { TRANSLATIONS } from '../lib/kolhapur-data';
import { useCurrentUser, useHydrated, useLanguage } from '../lib/use-store';
import { ProfileMenu, GamerAvatar } from './profile-menu';

export default function Navbar() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const currentUser = useCurrentUser();
  const lang = useLanguage();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const activeLang = hydrated ? lang : 'en';
  const t = TRANSLATIONS[activeLang];

  const navLinks = [
    { href: '/', label: t.nav_home },
    { href: '/plans', label: t.nav_plans },
    { href: '/games', label: t.nav_games },
    { href: '/faq', label: t.nav_faq },
    { href: '/contact', label: t.nav_contact },
  ];

  const toggleLanguage = () => {
    AppStore.setLanguage(activeLang === 'en' ? 'mr' : 'en');
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#06070B]/90 backdrop-blur-xl border-b border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.65)] py-3'
          : 'bg-[#06070B]/40 backdrop-blur-md border-b border-white/5 py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-[#FFB020] via-[#2F6BFF] to-[#22E5FF] p-[1.5px] shadow-lg shadow-[#22E5FF]/15 group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-[#06070B] rounded-[10px] flex items-center justify-center">
                <Gamepad2 className="w-5 h-5 text-[#FFB020] group-hover:rotate-12 transition-transform" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-heading font-extrabold text-lg sm:text-xl tracking-tight text-white">
                  OO7 <span className="text-[#22E5FF]">GAMING</span>
                </span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#FFB020]/15 border border-[#FFB020]/35 text-[#FFB020]">
                  KOP
                </span>
              </div>
              <p className="text-[11px] text-[#8E97AD] font-medium hidden sm:block">
                {activeLang === 'mr' ? '₹२००/तास • कोल्हापुरात मोफत डिलिव्हरी' : '₹200/hr • Free Delivery Kolhapur'}
              </p>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-1 bg-white/[0.04] border border-white/10 px-2 py-1 rounded-full backdrop-blur-md"
          >
            {navLinks.map((link) => {
              const isActive =
                link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-1.5 text-xs lg:text-sm font-semibold rounded-full transition-all ${
                    isActive
                      ? 'bg-[#22E5FF] text-[#06070B] shadow-md shadow-[#22E5FF]/25'
                      : 'text-[#BAC3D6] hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden lg:flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label="Toggle English or Marathi"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-[#BAC3D6] hover:text-white transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-[#22E5FF]" />
              <span>{activeLang === 'en' ? 'मराठी' : 'EN'}</span>
            </button>

            <Link
              href="/book"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold text-[#06070B] bg-gradient-to-r from-[#FFB020] to-[#22E5FF] shadow-md shadow-[#FFB020]/20 hover:scale-[1.02] active:scale-[0.98] transition-transform"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{activeLang === 'mr' ? 'स्लॉट बुक करा' : 'Book PS5'}</span>
            </Link>

            {hydrated && currentUser ? (
              <ProfileMenu currentUser={currentUser} />
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white transition-all"
              >
                <Mail className="w-3.5 h-3.5 text-[#22E5FF]" />
                <span>{activeLang === 'mr' ? 'लॉगिन' : 'Sign In'}</span>
              </Link>
            )}
          </div>

          {/* Mobile Actions */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label="Toggle language"
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-white/[0.05] border border-white/10 text-[#BAC3D6]"
            >
              {activeLang === 'en' ? 'मराठी' : 'EN'}
            </button>

            {hydrated && currentUser ? (
              <ProfileMenu currentUser={currentUser} />
            ) : (
              <Link
                href="/book"
                className="px-3 py-1.5 text-xs font-extrabold rounded-xl bg-gradient-to-r from-[#FFB020] to-[#22E5FF] text-[#06070B]"
              >
                Book
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-3 p-4 rounded-2xl bg-[#0B0E17]/98 border border-white/15 backdrop-blur-2xl shadow-2xl flex flex-col gap-2">
            {navLinks.map((link) => {
              const isActive =
                link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold ${
                    isActive
                      ? 'bg-[#22E5FF] text-[#06070B]'
                      : 'text-gray-300 hover:bg-white/5'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <Link
              href="/book"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 rounded-xl text-sm font-extrabold text-center text-[#06070B] bg-gradient-to-r from-[#FFB020] to-[#22E5FF]"
            >
              {t.nav_book_now}
            </Link>

            <div className="pt-2 mt-1 border-t border-white/10 flex flex-col gap-2">
              {hydrated && currentUser ? (
                <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <GamerAvatar name={currentUser.name} size="sm" showRing />
                      <div>
                        <span className="font-extrabold text-white text-xs block">
                          {currentUser.name}
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono">
                          {currentUser.phone ? `+91 ${currentUser.phone}` : currentUser.email}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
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
                  className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/10 border border-white/15 text-white font-bold text-xs"
                >
                  <Mail className="w-3.5 h-3.5 text-[#22E5FF]" />
                  <span>Client Login</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
