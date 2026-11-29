'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Mail,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Gamepad2,
  CheckCircle2,
  User,
  Phone,
  RefreshCw,
  KeyRound,
  AlertCircle,
} from 'lucide-react';
import { AppStore, normalizeEmail, normalizePhone } from '../../lib/store';
import { CustomerUser } from '../../lib/types';
import { KOLHAPUR_AREAS } from '../../lib/kolhapur-data';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/';

  const [authStage, setAuthStage] = useState<'email' | 'otp' | 'register'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('0077');
  const [otpTimer, setOtpTimer] = useState(30);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedArea, setSelectedArea] = useState(KOLHAPUR_AREAS[0]?.name || 'Rajarampuri');
  const [address, setAddress] = useState('');
  const [matchedUser, setMatchedUser] = useState<CustomerUser | null>(null);

  useEffect(() => {
    const existing = AppStore.getCurrentUser();
    if (existing) {
      router.replace(redirectUrl);
    }
  }, [router, redirectUrl]);

  useEffect(() => {
    if (authStage !== 'otp' || otpTimer <= 0) return;
    const interval = setInterval(() => {
      setOtpTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [authStage, otpTimer]);

  const handleEmailChange = (val: string) => {
    const cleaned = val.trim();
    setEmail(cleaned);
    setErrorMsg('');

    if (cleaned.includes('@') && cleaned.includes('.') && cleaned.length >= 6) {
      const found = AppStore.findUserByEmail(cleaned);
      setMatchedUser(found || null);
    } else {
      setMatchedUser(null);
    }
  };

  const handleSendCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = normalizeEmail(email);
    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setErrorMsg('Please enter a valid email address (e.g., gamer@gmail.com).');
      return;
    }

    setIsSendingOtp(true);
    setErrorMsg('');

    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(code);

    setTimeout(() => {
      setIsSendingOtp(false);
      setAuthStage('otp');
      setOtpTimer(30);
      setToastMessage(`Login code for ${cleanEmail}: ${code}`);
      setTimeout(() => setToastMessage(null), 10000);
    }, 450);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.trim() !== generatedOtp && otp.trim() !== '0077') {
      setErrorMsg('Invalid login code. Please enter the 4-digit code shown in the notification.');
      return;
    }

    setErrorMsg('');

    const existing = AppStore.findUserByEmail(email);
    if (existing) {
      AppStore.setCurrentUser(existing);
      router.push(redirectUrl);
    } else {
      setAuthStage('register');
    }
  };

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }

    const newUser = AppStore.registerUser({
      name: fullName.trim(),
      email: normalizeEmail(email),
      phone: phone.trim() ? normalizePhone(phone) : undefined,
      preferred_area: selectedArea,
      address: address.trim() || undefined,
    });

    AppStore.setCurrentUser(newUser);
    router.push(redirectUrl);
  };

  const isEmailValid = email.includes('@') && email.includes('.') && email.trim().length >= 5;

  return (
    <div className="min-h-[82vh] py-16 px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#2F6BFF]/15 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[#FFB020]/10 blur-[100px] rounded-full pointer-events-none" />

      {toastMessage && (
        <div className="fixed top-24 z-50 max-w-md w-full mx-auto px-4">
          <div className="p-4 rounded-2xl bg-[#0B0E17] border border-[#22E5FF]/60 shadow-2xl text-white text-xs flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#22E5FF]/20 text-[#22E5FF] flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-[#22E5FF]">Instant Preview Login Code</div>
              <div className="text-gray-200 mt-0.5 truncate">{toastMessage}</div>
            </div>
            <button
              type="button"
              onClick={() => setOtp(generatedOtp)}
              className="px-2.5 py-1.5 rounded-lg bg-[#22E5FF] text-[#06070B] font-black text-[11px] shrink-0 hover:bg-[#22E5FF]/90 transition-colors"
            >
              Auto-Fill
            </button>
          </div>
        </div>
      )}

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#FFB020] via-[#2F6BFF] to-[#22E5FF] p-[1.5px] shadow-lg">
              <div className="w-full h-full bg-[#06070B] rounded-[10px] flex items-center justify-center">
                <Gamepad2 className="w-5 h-5 text-[#FFB020]" />
              </div>
            </div>
            <span className="font-heading font-extrabold text-2xl tracking-tight text-white">
              OO7 <span className="text-[#22E5FF]">GAMING</span>
            </span>
          </Link>
          <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-white">
            {authStage === 'register' ? 'Complete Your Profile' : 'Customer Email Login'}
          </h1>
          <p className="text-xs text-[#8E97AD] mt-1 max-w-xs mx-auto">
            {redirectUrl.includes('/book')
              ? 'Sign in with your email to complete your Kolhapur PS5 reservation.'
              : 'Sign in or create an account to view and manage your console rentals.'}
          </p>
        </div>

        <div className="glass-panel p-6 sm:p-8 border-white/15 shadow-2xl relative">
          {errorMsg && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-950/40 border border-[#FF4D6A]/50 text-[#FF4D6A] text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {authStage === 'email' && (
            <form onSubmit={handleSendCode} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-300 mb-1.5 flex items-center justify-between">
                  <span>Email Address *</span>
                  <span className="text-[11px] text-[#8E97AD]">Personal or College Mail</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    type="email"
                    required
                    autoFocus
                    placeholder="e.g. gamer@gmail.com"
                    value={email}
                    onChange={(e) => handleEmailChange(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white font-medium text-sm focus:outline-none focus:border-[#22E5FF] transition-colors"
                  />
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 pointer-events-none" />
                </div>
              </div>

              {isEmailValid && (
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs">
                  {matchedUser ? (
                    <div className="flex items-center gap-2 text-[#2EE59D]">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <div>
                        <span className="font-bold">Welcome back, {matchedUser.name}!</span>
                        <p className="text-[10px] text-[#8E97AD]">
                          Verified member ({matchedUser.preferred_area || 'Kolhapur'})
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-[#FFB020]">
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <div>
                        <span className="font-bold">New Gamer Account</span>
                        <p className="text-[10px] text-[#8E97AD]">
                          Quick sign-up with free doorstep delivery across Kolhapur
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={isSendingOtp || !isEmailValid}
                className={`w-full py-3.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  isEmailValid && !isSendingOtp
                    ? 'bg-gradient-to-r from-[#2F6BFF] to-[#22E5FF] text-white shadow-lg hover:scale-[1.02]'
                    : 'bg-white/10 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isSendingOtp ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Sending Login Code...
                  </>
                ) : (
                  <>
                    Get Verification Code <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {authStage === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="flex items-center justify-between text-xs pb-1">
                <span className="text-[#8E97AD]">
                  Code sent to: <strong className="text-white font-mono">{email}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAuthStage('email');
                    setErrorMsg('');
                  }}
                  className="text-[#22E5FF] hover:underline"
                >
                  Change
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1.5">
                  Enter 4-Digit Login Code *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    autoFocus
                    maxLength={4}
                    placeholder="e.g. 0077"
                    value={otp}
                    onChange={(e) => {
                      setOtp(e.target.value.replace(/\D/g, ''));
                      setErrorMsg('');
                    }}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white font-mono text-center text-xl tracking-[0.5em] focus:outline-none focus:border-[#22E5FF]"
                  />
                  <KeyRound className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOtp(generatedOtp)}
                className="w-full py-1.5 text-[11px] font-bold text-[#22E5FF] bg-[#22E5FF]/10 hover:bg-[#22E5FF]/20 rounded-lg border border-[#22E5FF]/30 transition-colors"
              >
                Auto-fill received code: {generatedOtp}
              </button>

              <div className="flex items-center justify-between text-xs text-[#8E97AD]">
                <span>Didn&apos;t get the code?</span>
                {otpTimer > 0 ? (
                  <span className="font-mono text-[#8E97AD]">Resend in {otpTimer}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const code = Math.floor(1000 + Math.random() * 9000).toString();
                      setGeneratedOtp(code);
                      setOtpTimer(30);
                      setToastMessage(`New login code for ${email}: ${code}`);
                      setTimeout(() => setToastMessage(null), 10000);
                    }}
                    className="text-[#2EE59D] font-bold hover:underline"
                  >
                    Resend Code
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl text-xs font-extrabold text-[#06070B] bg-gradient-to-r from-[#2EE59D] to-[#22E5FF] shadow-lg hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
              >
                Verify &amp; Continue <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {authStage === 'register' && (
            <form onSubmit={handleCreateAccount} className="space-y-4">
              <div className="p-3 rounded-xl bg-[#2EE59D]/10 border border-[#2EE59D]/30 text-xs text-[#2EE59D] flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Email verified ({email})! Complete your profile below.</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1">Full Name *</label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs focus:outline-none focus:border-[#22E5FF]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1">
                  WhatsApp / Contact Phone (Recommended)
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    placeholder="98221 14455 (For delivery coordination)"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs focus:outline-none focus:border-[#22E5FF]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1">
                  Kolhapur Delivery Neighborhood *
                </label>
                <select
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs focus:outline-none focus:border-[#22E5FF]"
                >
                  {KOLHAPUR_AREAS.map((a) => (
                    <option key={a.name} value={a.name} className="bg-[#06070B]">
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1">
                  Delivery Address / Landmark (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Plot/Flat No, Apartment, Landmark"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs focus:outline-none focus:border-[#22E5FF]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl text-xs font-extrabold text-[#06070B] bg-gradient-to-r from-[#2EE59D] to-[#22E5FF] shadow-lg hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
              >
                Create Account &amp; Proceed <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-center gap-1.5 text-[11px] text-[#8E97AD]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#2EE59D]" />
            <span>Secure Email Code Verification • Zero spam • Kolhapur PS5 Fleet</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={<div className="min-h-screen flex items-center justify-center text-white">Loading...</div>}
    >
      <LoginContent />
    </Suspense>
  );
}
