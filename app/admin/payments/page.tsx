'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  CheckCircle2,
  Eye,
  AlertTriangle,
  Check,
  X,
  XCircle,
} from 'lucide-react';
import { AppStore } from '../../../lib/store';
import { Payment } from '../../../lib/types';
import { useStorePayments } from '../../../lib/use-store';

export default function AdminPaymentsPage() {
  const payments = useStorePayments();
  const [selectedProofUrl, setSelectedProofUrl] = useState<string | null>(null);
  const [rejectModalPayment, setRejectModalPayment] = useState<Payment | null>(null);
  const [rejectReason, setRejectReason] = useState<string>(
    'Incorrect amount or invalid UTR reference'
  );
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string>('');

  const handleVerify = (paymentId: string, bookingCode: string) => {
    const ok = AppStore.verifyPayment(paymentId, 'Admin Owner');
    if (ok) {
      setActionSuccessMsg(
        `Payment for booking ${bookingCode} successfully verified! Booking is now Confirmed.`
      );
      setTimeout(() => setActionSuccessMsg(''), 4000);
    }
  };

  const handleReject = () => {
    if (!rejectModalPayment) return;
    const ok = AppStore.rejectPayment(rejectModalPayment.id, rejectReason);
    if (ok) {
      setActionSuccessMsg(
        `Payment rejected for ${rejectModalPayment.booking_code}. Customer can resubmit while hold is active.`
      );
      setRejectModalPayment(null);
      setTimeout(() => setActionSuccessMsg(''), 4000);
    }
  };

  const pendingList = payments.filter((p) => p.status === 'submitted');
  const verifiedList = payments.filter((p) => p.status === 'verified');
  const rejectedList = payments.filter((p) => p.status === 'rejected');

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white">
          Payment Verification Queue
        </h1>
        <p className="text-xs sm:text-sm text-[#8E97AD] mt-1">
          Review manual UPI transaction proofs against your bank SMS / UPI merchant app before
          confirming slot holds.
        </p>
      </div>

      {actionSuccessMsg && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-[#2EE59D]/40 text-[#2EE59D] text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      <div className="space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FFB020] animate-pulse" />
          Proofs Awaiting Verification ({pendingList.length})
        </h2>

        {pendingList.length === 0 ? (
          <div className="glass-panel p-8 text-center text-xs text-[#8E97AD]">
            No payments currently waiting in the verification queue.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingList.map((p) => (
              <div
                key={p.id}
                className="glass-panel p-5 border-[#FFB020]/40 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3">
                    <span className="text-sm font-extrabold text-white font-mono">
                      {p.booking_code}
                    </span>
                    <span className="font-mono text-base font-extrabold text-[#22E5FF]">
                      ₹{p.amount_inr}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs mb-4">
                    <div className="flex justify-between">
                      <span className="text-[#8E97AD]">Customer:</span>
                      <span className="font-semibold text-white">{p.customer_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8E97AD]">Phone:</span>
                      <span className="text-gray-300 font-mono">{p.customer_phone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8E97AD]">Submitted UTR:</span>
                      <span className="font-mono font-bold text-[#2EE59D] bg-white/5 px-2 py-0.5 rounded">
                        {p.utr || 'Not provided'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8E97AD]">Submitted At:</span>
                      <span className="text-gray-300 font-mono">
                        {new Date(p.created_at).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>

                  {p.proof_path && (
                    <div className="mb-4">
                      <span className="text-[11px] text-[#8E97AD] block mb-1">
                        Screenshot Preview:
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedProofUrl(p.proof_path!)}
                        className="relative aspect-video w-full rounded-xl overflow-hidden border border-white/15 group bg-black/40 block"
                      >
                        <Image
                          src={p.proof_path}
                          alt="Payment Screenshot"
                          fill
                          unoptimized
                          className="object-cover group-hover:scale-105 transition-transform"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                          <Eye className="w-5 h-5 text-white" />
                        </div>
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => handleVerify(p.id, p.booking_code)}
                    className="flex-1 py-2.5 rounded-xl text-xs font-bold text-[#06070B] bg-[#2EE59D] hover:bg-[#27cc8a] shadow flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" /> Verify &amp; Confirm Slot
                  </button>
                  <button
                    type="button"
                    onClick={() => setRejectModalPayment(p)}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold text-red-400 hover:text-red-300 bg-red-950/20 hover:bg-red-950/40 border border-red-500/20 transition-colors"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#2EE59D]" />
          Verified Payments History ({verifiedList.length})
        </h2>

        <div className="glass-panel overflow-hidden border-white/10">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 border-b border-white/10 text-[#8E97AD] font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-3.5">Booking</th>
                  <th className="p-3.5">Customer</th>
                  <th className="p-3.5">Amount</th>
                  <th className="p-3.5">Verified UTR</th>
                  <th className="p-3.5">Verified By</th>
                  <th className="p-3.5">Verified At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-gray-300">
                {verifiedList.map((p) => (
                  <tr key={p.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-white">{p.booking_code}</td>
                    <td className="p-3.5">{p.customer_name}</td>
                    <td className="p-3.5 font-mono font-bold text-[#22E5FF]">₹{p.amount_inr}</td>
                    <td className="p-3.5 font-mono text-gray-300">{p.utr || '—'}</td>
                    <td className="p-3.5 text-[#8E97AD]">{p.verified_by || 'Admin'}</td>
                    <td className="p-3.5 text-[#8E97AD] font-mono">
                      {p.verified_at
                        ? new Date(p.verified_at).toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {rejectedList.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <XCircle className="w-4 h-4 text-[#FF4D6A]" />
            Rejected Proofs ({rejectedList.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {rejectedList.map((p) => (
              <div
                key={p.id}
                className="glass-panel p-4 border-red-500/20 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-mono font-bold text-white">{p.booking_code}</span>
                  <p className="text-[#8E97AD] text-[11px]">{p.reject_reason}</p>
                </div>
                <span className="font-mono text-[#FF4D6A] font-bold">₹{p.amount_inr}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedProofUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-w-xl w-full relative">
            <button
              type="button"
              aria-label="Close full screenshot"
              onClick={() => setSelectedProofUrl(null)}
              className="absolute -top-10 right-0 p-1.5 text-white hover:text-gray-300"
            >
              <X className="w-6 h-6" />
            </button>
            <Image
              src={selectedProofUrl}
              alt="Full Payment Proof"
              width={640}
              height={640}
              unoptimized
              className="w-full max-h-[80vh] object-contain rounded-2xl border border-white/20 shadow-2xl"
            />
          </div>
        </div>
      )}

      {rejectModalPayment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass-panel bg-[#0B0E17]/95 border-white/20 p-6 max-w-md w-full relative shadow-2xl">
            <button
              type="button"
              aria-label="Close reject modal"
              onClick={() => setRejectModalPayment(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              Reject Payment Proof
            </h3>
            <p className="text-xs text-[#8E97AD] mb-4">
              Select why this payment cannot be confirmed. The booking hold stays active for the
              remaining window so the customer can resubmit.
            </p>

            <div className="space-y-2 mb-6">
              <label className="block text-xs font-semibold text-gray-300">
                Reason for Rejection:
              </label>
              <select
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-red-400"
              >
                <option value="Incorrect amount or invalid UTR reference" className="bg-[#06070B]">
                  Incorrect amount or invalid UTR reference
                </option>
                <option
                  value="Payment not reflected in business bank statement"
                  className="bg-[#06070B]"
                >
                  Payment not reflected in business bank statement
                </option>
                <option value="Duplicate or reused UTR number" className="bg-[#06070B]">
                  Duplicate or reused UTR number
                </option>
                <option value="Unreadable or blurry screenshot" className="bg-[#06070B]">
                  Unreadable or blurry screenshot
                </option>
              </select>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleReject}
                className="flex-1 py-2.5 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-500 shadow transition-colors"
              >
                Confirm Rejection
              </button>
              <button
                type="button"
                onClick={() => setRejectModalPayment(null)}
                className="px-4 py-2.5 rounded-xl text-xs text-gray-300 bg-white/5 hover:bg-white/10"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
