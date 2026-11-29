import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck, Lock, Trash2, EyeOff, FileText, ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy Policy & DPDP Compliance',
  description:
    'How OO7 Gaming Kolhapur protects your personal data and identity verification documents under India’s DPDP Act 2023.',
};

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="glass-panel p-6 sm:p-8 mb-8">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#22E5FF]/10 text-[#22E5FF] border border-[#22E5FF]/30 mb-2">
          <ShieldCheck className="w-3.5 h-3.5" />
          DPDP Act 2023 Compliant
        </span>
        <h1 className="font-heading text-2xl sm:text-4xl font-extrabold text-white">
          Privacy Notice &amp; ID Document Handling
        </h1>
        <p className="text-xs text-[#8E97AD] mt-1">
          How OO7 Gaming Kolhapur protects your personal data and identity verification documents.
        </p>
      </div>

      <div className="space-y-6 text-xs sm:text-sm text-[#BAC3D6] leading-relaxed mb-10">
        <div className="glass-panel p-6">
          <h2 className="text-base font-bold text-white flex items-center gap-2 mb-2">
            <Lock className="w-4 h-4 text-[#22E5FF]" />
            1. Why We Collect Your ID Document
          </h2>
          <p>
            Because we deliver valuable PlayStation 5 hardware directly to customer residences and
            hostels without a physical storefront counter, we collect a photo of a government-issued
            photo identity card (such as Aadhaar, Driving Licence, Passport, or College Student ID).
          </p>
          <p className="mt-2">
            This information is used strictly to verify the identity of the person receiving the
            equipment and prevent equipment theft or fraudulent bookings.
          </p>
        </div>

        <div className="glass-panel p-6">
          <h2 className="text-base font-bold text-white flex items-center gap-2 mb-2">
            <EyeOff className="w-4 h-4 text-[#B24BFF]" />
            2. Restricted Access
          </h2>
          <p>
            Your ID photograph and delivery phone number are never made public. Only the verified
            business owner and authorized delivery executive have temporary access to check identity
            upon handover.
          </p>
        </div>

        <div className="glass-panel p-6">
          <h2 className="text-base font-bold text-white flex items-center gap-2 mb-2">
            <Trash2 className="w-4 h-4 text-[#FF4D6A]" />
            3. Automatic Document Purging
          </h2>
          <p>
            In accordance with the provisions of India&apos;s Digital Personal Data Protection (DPDP) Act
            2023, your submitted ID photo is scheduled for automatic permanent deletion following the
            completion of your rental session and deposit return inspection.
          </p>
        </div>

        <div className="glass-panel p-6">
          <h2 className="text-base font-bold text-white flex items-center gap-2 mb-2">
            <FileText className="w-4 h-4 text-[#2EE59D]" />
            4. Your Rights
          </h2>
          <p>
            You have the right to request confirmation of the deletion of your ID document at any
            time after your rental session has ended by messaging our WhatsApp support helpline with
            your booking reference code.
          </p>
        </div>
      </div>

      <div className="text-center">
        <Link
          href="/book"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-extrabold text-[#06070B] bg-gradient-to-r from-[#FFB020] to-[#22E5FF]"
        >
          Proceed to Booking <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
