'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  QrCode,
  Copy,
  Check,
  Upload,
  Clock,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  FileCheck,
} from 'lucide-react';
import { AppStore } from '../../../../lib/store';
import { Booking, Payment } from '../../../../lib/types';
import { DEFAULT_SETTINGS } from '../../../../lib/kolhapur-data';

interface PayPageProps {
  params: Promise<{ code: string }>;
}

export default function PayPage({ params }: PayPageProps) {
  const { code } = use(params);
  const router = useRouter();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [copiedAmount, setCopiedAmount] = useState(false);
  const [utr, setUtr] = useState('');
  const [proofPreview, setProofPreview] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 30-minute hold countdown timer
  const [secondsRemaining, setSecondsRemaining] = useState<number>(30 * 60);

  useEffect(() => {
    const found = AppStore.getBookingByCode(code);
    if (found) {
      setBooking(found);

      // If already submitted or confirmed, redirect to success
      if (found.status === 'payment_submitted' || found.status === 'confirmed') {
        router.replace(`/book/success/${found.code}`);
        return;
      }

      // Calculate remaining hold time
      const created = new Date(found.created_at).getTime();
      const expiry = created + 30 * 60 * 1000;
      const remaining = Math.max(0, Math.floor((expiry - Date.now()) / 1000));
      setSecondsRemaining(remaining);
    }
  }, [code, router]);

  // Hold countdown interval
  useEffect(() => {
    if (secondsRemaining <= 0) return;
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [secondsRemaining]);

  const formatCountdown = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const settings = AppStore.getSettings();
  const upiId = settings.upi_id || DEFAULT_SETTINGS.upi_id;
  const payeeName = settings.upi_payee_name || DEFAULT_SETTINGS.upi_payee_name;

  const advanceAmount = booking?.advance_inr || 100;
  const grandTotal = booking
    ? booking.total_inr + (booking.deposit_inr !== undefined ? booking.deposit_inr : 1000)
    : 1600;
  const balanceOnDelivery =
    booking?.balance_due_inr !== undefined
      ? booking.balance_due_inr
      : Math.max(0, grandTotal - advanceAmount);

  // Standard UPI URI for ₹100 token advance
  const upiUri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(payeeName)}&am=${advanceAmount}&tn=${encodeURIComponent(code)}&cu=INR`;

  // Dynamic QR code API generator
  const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiUri)}&bgcolor=FFFFFF&color=07090F&margin=10`;

  const copyToClipboard = (text: string, type: 'id' | 'amount') => {
    navigator.clipboard.writeText(text);
    if (type === 'id') {
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } else {
      setCopiedAmount(true);
      setTimeout(() => setCopiedAmount(false), 2000);
    }
  };

  const handleProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProofPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitProof = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!utr.trim() || utr.trim().length < 8) {
      setErrorMsg('Please enter a valid 12-digit UPI reference / UTR number from your payment app.');
      return;
    }
    if (!proofPreview) {
      setErrorMsg('Please upload a screenshot of your successful UPI payment.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Check if UTR was already used
      const existingPayments = AppStore.getPayments();
      const duplicateUtr = existingPayments.find(
        (p) => p.utr && p.utr.trim() === utr.trim() && p.booking_code !== code
      );

      if (duplicateUtr) {
        setErrorMsg('This UTR has already been submitted for another booking. Please provide your unique payment transaction reference.');
        setIsSubmitting(false);
        return;
      }

      // Record ₹100 advance payment
      const newPayment: Payment = {
        id: `pay-${Date.now()}`,
        booking_id: booking?.id || `b-${Date.now()}`,
        booking_code: code,
        customer_name: booking?.customer_name || 'Customer',
        customer_phone: booking?.customer_phone || '',
        kind: 'rental',
        amount_inr: advanceAmount,
        method: 'upi_manual',
        utr: utr.trim(),
        proof_path: proofPreview,
        status: 'submitted',
        created_at: new Date().toISOString(),
      };

      AppStore.savePayment(newPayment);

      // Transition booking to payment_submitted
      AppStore.updateBookingStatus(code, 'payment_submitted');

      // Navigate to success
      router.push(`/book/success/${code}`);
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to submit payment proof. Please try again.');
      setIsSubmitting(false);
    }
  };

  if (!booking) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-white mb-2">Booking Not Found</h2>
        <p className="text-xs text-gray-400 mb-6">
          No active booking with code <strong>{code}</strong> was found.
        </p>
        <Link
          href="/book"
          className="px-6 py-2.5 rounded-xl bg-[#2F6BFF] text-white text-xs font-bold"
        >
          Start New Booking
        </Link>
      </div>
    );
  }

  const isExpired = secondsRemaining === 0;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Expiry Countdown Header */}
      <div className="glass-panel p-4 mb-6 flex items-center justify-between border-[#22E5FF]/30 bg-[#2F6BFF]/10">
        <div className="flex items-center gap-2">
          <Clock className={`w-5 h-5 ${isExpired ? 'text-[#FF4D6A]' : 'text-[#22E5FF] animate-pulse'}`} />
          <div>
            <span className="text-xs text-gray-300 block font-medium">Slot Hold Expiration:</span>
            <span className="text-xs font-bold text-white">
              {isExpired ? (
                <span className="text-[#FF4D6A]">Hold Expired</span>
              ) : (
                <>Slot reserved for next <strong className="text-[#22E5FF]">{formatCountdown(secondsRemaining)}</strong></>
              )}
            </span>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Booking Code</span>
          <span className="text-sm font-extrabold text-[#2EE59D] font-mono">{booking.code}</span>
        </div>
      </div>

      {isExpired && (
        <div className="mb-6 p-4 rounded-xl bg-red-950/40 border border-[#FF4D6A]/50 text-[#FF4D6A] text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>Your 30-minute hold window has expired. If you already made a payment, please submit the UTR below immediately so the admin can verify it.</span>
        </div>
      )}

      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-red-950/40 border border-[#FF4D6A]/50 text-[#FF4D6A] text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Payment Container */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Left Column: QR Code & Intent */}
        <div className="md:col-span-6 glass-panel p-6 flex flex-col items-center text-center">
          <h3 className="text-base font-bold text-white mb-1">Scan & Pay ₹100 Booking Advance</h3>
          <p className="text-xs text-gray-400 mb-4">
            Pay only <strong className="text-[#2EE59D]">₹100 advance</strong> via UPI to hold and confirm your slot. The remaining <strong className="text-white">₹{balanceOnDelivery}</strong> is collected at doorstep delivery.
          </p>

          {/* QR Code Container */}
          <div className="p-3 bg-white rounded-2xl shadow-xl shadow-black/50 mb-5 relative group">
            <img
              src={qrApiUrl}
              alt="UPI QR Code for ₹100"
              className="w-52 h-52 object-contain"
            />
          </div>

          {/* Mobile Tap to Pay Button */}
          <a
            href={upiUri}
            className="w-full py-2.5 rounded-xl text-xs font-bold text-black bg-gradient-to-r from-[#2EE59D] to-[#22E5FF] shadow-lg shadow-[#2EE59D]/30 flex items-center justify-center gap-2 mb-4 hover:scale-[1.02] transition-transform"
          >
            <ExternalLink className="w-4 h-4" />
            Tap to Pay ₹100 on Mobile UPI App
          </a>

          {/* Details Pill */}
          <div className="w-full space-y-2 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#2EE59D]/10 border border-[#2EE59D]/30">
              <span className="text-[#2EE59D] font-bold">Advance Token to Pay Now:</span>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-[#2EE59D] text-base">₹{advanceAmount}</span>
                <button
                  onClick={() => copyToClipboard(advanceAmount.toString(), 'amount')}
                  className="p-1 rounded text-gray-400 hover:text-white"
                  title="Copy Amount"
                >
                  {copiedAmount ? <Check className="w-3.5 h-3.5 text-[#2EE59D]" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/5">
              <span className="text-gray-400">Balance Due on Delivery:</span>
              <span className="font-extrabold text-white text-xs">₹{balanceOnDelivery} (Cash/UPI)</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/5">
              <span className="text-gray-400">UPI ID:</span>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-[#22E5FF] text-xs font-mono">{upiId}</span>
                <button
                  onClick={() => copyToClipboard(upiId, 'id')}
                  className="p-1 rounded text-gray-400 hover:text-white"
                  title="Copy UPI ID"
                >
                  {copiedId ? <Check className="w-3.5 h-3.5 text-[#2EE59D]" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: UTR & Proof Submission Form */}
        <div className="md:col-span-6 glass-panel p-6">
          <h3 className="text-base font-bold text-white mb-1">Submit Payment Proof</h3>
          <p className="text-xs text-gray-400 mb-5">
            After paying in your UPI app, copy the 12-digit transaction UTR and upload the screenshot.
          </p>

          <form onSubmit={handleSubmitProof} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-300 mb-1">
                UPI Reference / UTR Number (12 digits) *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 426812345678"
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono tracking-wider focus:outline-none focus:border-[#22E5FF]"
              />
              <span className="text-[10px] text-gray-500 mt-1 block">
                Found in transaction receipt on Google Pay, PhonePe, or Paytm
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-300 mb-1">
                Payment Screenshot *
              </label>

              {proofPreview ? (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                  <img
                    src={proofPreview}
                    alt="Proof"
                    className="w-16 h-16 object-cover rounded-lg border border-white/15"
                  />
                  <div className="flex-1">
                    <p className="text-xs font-bold text-[#2EE59D] flex items-center gap-1">
                      <FileCheck className="w-4 h-4" /> Screenshot Attached
                    </p>
                    <p className="text-[10px] text-gray-400">Ready to submit for verification</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setProofPreview('')}
                    className="text-xs text-red-400 hover:text-red-300 px-2 py-1"
                  >
                    Change
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center p-5 rounded-xl border-2 border-dashed border-white/15 hover:border-[#22E5FF]/50 bg-white/5 cursor-pointer transition-colors">
                  <Upload className="w-6 h-6 text-[#22E5FF] mb-1.5" />
                  <span className="text-xs font-semibold text-white">
                    Click to attach payment screenshot
                  </span>
                  <span className="text-[10px] text-gray-400">JPEG or PNG</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleProofUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-[11px] text-gray-400 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#2EE59D] shrink-0 mt-0.5" />
              <span>
                Our admin verifies the UTR against official bank records. Fake or reused screenshots are automatically rejected.
              </span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-xl text-xs font-black text-[#07090F] bg-gradient-to-r from-[#2EE59D] to-[#22E5FF] shadow-lg shadow-[#2EE59D]/30 hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
            >
              {isSubmitting ? 'Submitting Proof...' : 'Submit ₹100 Advance Proof & Confirm Slot'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
