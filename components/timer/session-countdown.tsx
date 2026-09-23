'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Clock,
  AlertTriangle,
  Sparkles,
  Gamepad2,
  Bell,
  BellRing,
  PlusCircle,
  MessageCircle,
  CheckCircle2,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { Booking } from '../../lib/types';
import { DEFAULT_SETTINGS } from '../../lib/kolhapur-data';

interface SessionCountdownProps {
  booking: Booking;
  compact?: boolean;
  onExtendRequest?: (hours: number) => void;
  isAdmin?: boolean;
  onAdminExtend?: (hours: number) => void;
  onAdminEnd?: () => void;
}

// Gentle, high-tech dual-tone chime using Web Audio API
function play15MinWarningChime() {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    // First tone (D5)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(587.33, ctx.currentTime);
    gain1.gain.setValueAtTime(0.18, ctx.currentTime);
    gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start();
    osc1.stop(ctx.currentTime + 0.35);

    // Second chime tone (A5)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(880, ctx.currentTime + 0.18);
    gain2.gain.setValueAtTime(0.22, ctx.currentTime + 0.18);
    gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(ctx.currentTime + 0.18);
    osc2.stop(ctx.currentTime + 0.65);
  } catch {
    // Ignored if user hasn't interacted or audio not supported
  }
}

export function SessionCountdown({
  booking,
  compact = false,
  onExtendRequest,
  isAdmin = false,
  onAdminExtend,
  onAdminEnd,
}: SessionCountdownProps) {
  const [timeLeftMs, setTimeLeftMs] = useState<number>(0);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');
  const [hasNotified15m, setHasNotified15m] = useState<boolean>(false);
  const [hasNotifiedEnded, setHasNotifiedEnded] = useState<boolean>(false);
  const chimePlayedRef = useRef<boolean>(false);

  // Check notification permission on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  const requestNotificationPermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      const perm = await Notification.requestPermission();
      setNotificationPermission(perm);
    }
  };

  // Timer loop
  useEffect(() => {
    if (!booking.session_ends_at) {
      // If session not started, calculate expected duration
      const durationHours = booking.plan_hours || 3;
      setTimeLeftMs(durationHours * 3600000);
      return;
    }

    const calculateTime = () => {
      const target = new Date(booking.session_ends_at!).getTime();
      const now = Date.now();
      const diff = target - now;
      setTimeLeftMs(diff);

      // Check 15-Minute Warning threshold (between 0 and 15 mins)
      if (diff > 0 && diff <= 15 * 60 * 1000) {
        if (!chimePlayedRef.current) {
          play15MinWarningChime();
          chimePlayedRef.current = true;
        }

        if (!hasNotified15m && typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
          try {
            new Notification('🎮 OO7 Gaming — 15 Minutes Remaining!', {
              body: `Your PS5 rental session for booking ${booking.code} will end soon! Save your game progress or tap to extend.`,
              icon: '/favicon.ico',
            });
            setHasNotified15m(true);
          } catch {
            // notification failed
          }
        }
      }

      // Check Ended threshold
      if (diff <= 0 && !hasNotifiedEnded) {
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
          try {
            new Notification('⏱️ OO7 Gaming — Session Completed', {
              body: `Your rental session ${booking.code} has reached its scheduled end time. Pickup team is coordinating!`,
              icon: '/favicon.ico',
            });
            setHasNotifiedEnded(true);
          } catch {
            // notification failed
          }
        }
      }
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [booking.session_ends_at, booking.code, hasNotified15m, hasNotifiedEnded]);

  const isSessionStarted = Boolean(booking.session_started_at);
  const isExpired = isSessionStarted && timeLeftMs <= 0;
  const is15MinWarning = isSessionStarted && !isExpired && timeLeftMs <= 15 * 60 * 1000;

  // Breakdown hours, minutes, seconds
  const totalSeconds = Math.max(0, Math.floor(Math.abs(timeLeftMs) / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => n.toString().padStart(2, '0');

  // Calculate percentage of time elapsed
  let pctRemaining = 100;
  if (booking.session_started_at && booking.session_ends_at) {
    const startMs = new Date(booking.session_started_at).getTime();
    const endMs = new Date(booking.session_ends_at).getTime();
    const totalMs = endMs - startMs;
    if (totalMs > 0) {
      pctRemaining = Math.max(0, Math.min(100, (timeLeftMs / totalMs) * 100));
    }
  }

  const extensionWhatsAppText = encodeURIComponent(
    `Hello OO7 Gaming Kolhapur! I am currently playing on PS5 (Booking Code: ${booking.code}). I would like to request an extension of +1 hour. Please let me know if approved!`
  );

  // Compact Mode (Dashboard Banner)
  if (compact) {
    return (
      <div
        className={`relative overflow-hidden rounded-2xl border transition-all duration-300 ${
          isExpired
            ? 'bg-red-950/30 border-red-500/40'
            : is15MinWarning
            ? 'bg-[#FFB020]/15 border-[#FFB020]/50 shadow-[0_0_30px_rgba(255,176,32,0.25)]'
            : 'bg-[#22E5FF]/10 border-[#22E5FF]/30 shadow-[0_0_25px_rgba(34,229,255,0.15)]'
        } p-4 sm:p-5`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center font-mono font-bold text-sm shrink-0 ${
                isExpired
                  ? 'bg-red-500/20 text-[#FF4D6A] border border-red-500/30'
                  : is15MinWarning
                  ? 'bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/40 animate-pulse'
                  : 'bg-[#2EE59D]/20 text-[#2EE59D] border border-[#2EE59D]/40'
              }`}
            >
              <Clock className="w-5 h-5" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    isExpired
                      ? 'bg-red-500/20 text-[#FF4D6A]'
                      : is15MinWarning
                      ? 'bg-[#FFB020]/20 text-[#FFB020]'
                      : 'bg-[#2EE59D]/20 text-[#2EE59D]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isExpired
                        ? 'bg-[#FF4D6A]'
                        : is15MinWarning
                        ? 'bg-[#FFB020] animate-ping'
                        : 'bg-[#2EE59D] animate-pulse'
                    }`}
                  />
                  {isExpired
                    ? 'Session Finished'
                    : is15MinWarning
                    ? '⚠️ 15 Min Warning'
                    : 'Active Gaming Session'}
                </span>
                <span className="text-[11px] font-mono text-gray-400">
                  {booking.code}
                </span>
              </div>
              <p className="text-xs text-gray-300 mt-1">
                {isExpired
                  ? 'Your scheduled session duration has concluded. Delivery team will coordinate pickup.'
                  : is15MinWarning
                  ? 'Less than 15 minutes left! Save game or extend session.'
                  : `Console Unit: ${booking.console_id} • Plan: ${booking.plan_name}`}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
            {/* Live Digits */}
            <div className="text-right">
              <div
                className={`font-mono text-2xl sm:text-3xl font-black tracking-tight ${
                  isExpired
                    ? 'text-[#FF4D6A]'
                    : is15MinWarning
                    ? 'text-[#FFB020]'
                    : 'text-white'
                }`}
              >
                {pad(hours)}:{pad(minutes)}:{pad(seconds)}
              </div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-gray-400">
                {isExpired ? 'Time Over' : 'Remaining Time'}
              </p>
            </div>

            <Link
              href={`/account/bookings/${booking.id}`}
              className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold transition-all border border-white/10"
            >
              <span>View HUD</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Linear Progress Bar */}
        <div className="w-full bg-white/10 h-1.5 rounded-full mt-3.5 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${
              isExpired
                ? 'bg-red-500'
                : is15MinWarning
                ? 'bg-[#FFB020]'
                : 'bg-gradient-to-r from-[#2EE59D] to-[#22E5FF]'
            }`}
            style={{ width: `${pctRemaining}%` }}
          />
        </div>
      </div>
    );
  }

  // Full Cinematic HUD View
  return (
    <div
      className={`glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden border ${
        isExpired
          ? 'border-red-500/30 shadow-[0_0_40px_rgba(255,77,106,0.15)]'
          : is15MinWarning
          ? 'border-[#FFB020]/50 shadow-[0_0_40px_rgba(255,176,32,0.25)]'
          : 'border-[#22E5FF]/30 shadow-[0_0_40px_rgba(34,229,255,0.15)]'
      }`}
    >
      {/* Background Neon Glow */}
      <div
        className={`absolute -top-24 -right-24 w-80 h-80 rounded-full blur-3xl pointer-events-none ${
          isExpired
            ? 'bg-red-500/10'
            : is15MinWarning
            ? 'bg-[#FFB020]/15'
            : 'bg-[#22E5FF]/10'
        }`}
      />

      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2.5 mb-1.5">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                isExpired
                  ? 'bg-red-500/20 text-[#FF4D6A] border border-red-500/30'
                  : is15MinWarning
                  ? 'bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/40 animate-pulse'
                  : 'bg-[#2EE59D]/20 text-[#2EE59D] border border-[#2EE59D]/30'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isExpired
                    ? 'bg-[#FF4D6A]'
                    : is15MinWarning
                    ? 'bg-[#FFB020] animate-ping'
                    : 'bg-[#2EE59D] animate-pulse'
                }`}
              />
              {isExpired
                ? 'Session Expired'
                : is15MinWarning
                ? '⚠️ 15-Minute Warning'
                : 'Live Gaming Session Active'}
            </span>

            {booking.extension_hours && booking.extension_hours > 0 ? (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#8A2BE2]/20 text-[#22E5FF] border border-[#8A2BE2]/40">
                +{booking.extension_hours}h Extended
              </span>
            ) : null}
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-white">
            {booking.plan_name} ({booking.plan_hours} Hours)
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Booking Code:{' '}
            <span className="font-mono text-white font-bold">{booking.code}</span> •
            Delivery to <span className="text-gray-200">{booking.delivery_area}</span>
          </p>
        </div>

        {/* Browser Notification Button */}
        {notificationPermission !== 'granted' && (
          <button
            onClick={requestNotificationPermission}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-gray-300 bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
          >
            <Bell className="w-3.5 h-3.5 text-[#2EE59D]" />
            Enable 15-Min Sound Alerts
          </button>
        )}
        {notificationPermission === 'granted' && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
            <BellRing className="w-3 h-3" />
            Alerts Enabled
          </div>
        )}
      </div>

      {/* 15-Minute Warning Hero Alert Banner */}
      {is15MinWarning && (
        <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-[#FFB020]/20 border border-[#FFB020]/50 animate-pulse flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-[#FFB020]/30 text-[#FFB020] shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-extrabold text-[#FFB020]">
                15-Minute Warning: Session Concluding Soon!
              </h4>
              <p className="text-xs text-amber-200/90 mt-0.5">
                Save your gameplay progress and trophies now. If you want to keep playing, tap below to request a 1-hour session extension before pickup dispatch.
              </p>
            </div>
          </div>

          <a
            href={`https://wa.me/${DEFAULT_SETTINGS.whatsapp_number}?text=${extensionWhatsAppText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black text-black bg-[#FFB020] hover:bg-[#FFB020]/90 transition-all shrink-0 shadow-lg shadow-[#FFB020]/30"
          >
            <MessageCircle className="w-4 h-4" />
            Request +1 Hour Extension
          </a>
        </div>
      )}

      {/* Main Countdown Digital Display */}
      <div className="my-6 p-6 sm:p-8 rounded-2xl bg-black/40 border border-white/10 text-center relative">
        <p className="text-xs uppercase font-extrabold tracking-widest text-gray-400 mb-2">
          {isExpired ? 'Session Expired At Scheduled Return Time' : 'Time Remaining In Current Session'}
        </p>

        <div className="flex items-center justify-center gap-2 sm:gap-4 font-mono font-black text-4xl sm:text-6xl md:text-7xl text-white">
          <div className="flex flex-col items-center">
            <span
              className={`p-2 sm:p-4 rounded-2xl bg-white/5 border ${
                isExpired
                  ? 'text-[#FF4D6A] border-red-500/30'
                  : is15MinWarning
                  ? 'text-[#FFB020] border-[#FFB020]/40'
                  : 'text-white border-white/10'
              }`}
            >
              {pad(hours)}
            </span>
            <span className="text-[10px] sm:text-xs font-sans text-gray-400 mt-2 font-bold uppercase">
              Hours
            </span>
          </div>

          <span className="text-gray-500 pb-6">:</span>

          <div className="flex flex-col items-center">
            <span
              className={`p-2 sm:p-4 rounded-2xl bg-white/5 border ${
                isExpired
                  ? 'text-[#FF4D6A] border-red-500/30'
                  : is15MinWarning
                  ? 'text-[#FFB020] border-[#FFB020]/40'
                  : 'text-[#2EE59D] border-[#2EE59D]/30'
              }`}
            >
              {pad(minutes)}
            </span>
            <span className="text-[10px] sm:text-xs font-sans text-gray-400 mt-2 font-bold uppercase">
              Minutes
            </span>
          </div>

          <span className="text-gray-500 pb-6">:</span>

          <div className="flex flex-col items-center">
            <span
              className={`p-2 sm:p-4 rounded-2xl bg-white/5 border ${
                isExpired
                  ? 'text-[#FF4D6A] border-red-500/30'
                  : is15MinWarning
                  ? 'text-[#FFB020] border-[#FFB020]/40'
                  : 'text-[#22E5FF] border-[#22E5FF]/30'
              }`}
            >
              {pad(seconds)}
            </span>
            <span className="text-[10px] sm:text-xs font-sans text-gray-400 mt-2 font-bold uppercase">
              Seconds
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="max-w-md mx-auto mt-6">
          <div className="flex justify-between text-[11px] font-mono text-gray-400 mb-1.5">
            <span>Started: {booking.session_started_at ? new Date(booking.session_started_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }) : 'Pending'}</span>
            <span>Ends: {booking.session_ends_at ? new Date(booking.session_ends_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }) : 'Scheduled'}</span>
          </div>
          <div className="w-full bg-white/10 h-2.5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ${
                isExpired
                  ? 'bg-red-500'
                  : is15MinWarning
                  ? 'bg-[#FFB020]'
                  : 'bg-gradient-to-r from-[#2EE59D] via-[#22E5FF] to-[#2F6BFF]'
              }`}
              style={{ width: `${pctRemaining}%` }}
            />
          </div>
        </div>
      </div>

      {/* Session Actions & Extension Request */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
        {/* Customer Extension Card */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-white font-bold text-sm mb-1">
              <PlusCircle className="w-4 h-4 text-[#2EE59D]" />
              Need More Gaming Time?
            </div>
            <p className="text-xs text-gray-400">
              Extend your session by +1 hour (₹200/hr). Fast-track extension directly via WhatsApp with OO7 Gaming Kolhapur.
            </p>
          </div>

          <div className="mt-4 flex gap-2">
            <a
              href={`https://wa.me/${DEFAULT_SETTINGS.whatsapp_number}?text=${extensionWhatsAppText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-black bg-[#2EE59D] hover:bg-[#2EE59D]/90 transition-all shadow-md shadow-[#2EE59D]/20"
            >
              <MessageCircle className="w-4 h-4" />
              Request +1 Hour on WhatsApp
            </a>
          </div>
        </div>

        {/* Session Guidelines Card */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-white font-bold text-sm mb-1">
              <ShieldAlert className="w-4 h-4 text-[#22E5FF]" />
              Handover & Return Coordination
            </div>
            <p className="text-xs text-gray-400">
              Our Kolhapur pickup executive will reach your doorstep around scheduled session conclusion. Please keep all controllers and HDMI cables ready.
            </p>
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-gray-300 bg-white/5 px-3 py-2 rounded-xl border border-white/5">
            <span>Support Helpline:</span>
            <span className="font-mono text-white font-bold">{DEFAULT_SETTINGS.contact_phone}</span>
          </div>
        </div>
      </div>

      {/* Admin Quick Controls (If Admin view) */}
      {isAdmin && (
        <div className="mt-6 pt-6 border-t border-white/10">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
            Admin Session Controls
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => onAdminExtend && onAdminExtend(1)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#2EE59D]/20 text-[#2EE59D] border border-[#2EE59D]/30 hover:bg-[#2EE59D]/30 transition-colors"
            >
              +1 Hour Quick Extension
            </button>
            <button
              onClick={() => onAdminExtend && onAdminExtend(2)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#22E5FF]/20 text-[#22E5FF] border border-[#22E5FF]/30 hover:bg-[#22E5FF]/30 transition-colors"
            >
              +2 Hours Extension
            </button>
            <button
              onClick={() => onAdminEnd && onAdminEnd()}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white/10 text-white border border-white/15 hover:bg-white/15 transition-colors"
            >
              Mark Console Returned / Stop Timer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
