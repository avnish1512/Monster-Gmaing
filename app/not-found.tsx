import Link from 'next/link';
import { Gamepad2, ArrowLeft, Sparkles } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center">
      <div className="glass-panel p-10 sm:p-14 border-white/10">
        <div className="w-16 h-16 rounded-2xl bg-[#22E5FF]/15 border border-[#22E5FF]/30 flex items-center justify-center text-[#22E5FF] mx-auto mb-6">
          <Gamepad2 className="w-8 h-8" />
        </div>
        <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#FFB020] mb-2">
          Error 404
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-3">
          Level Not Found
        </h1>
        <p className="text-sm text-[#8E97AD] max-w-md mx-auto mb-8 leading-relaxed">
          The page or console slot you are looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-bold text-white bg-white/10 hover:bg-white/15 border border-white/15 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <Link
            href="/book"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-extrabold text-[#06070B] bg-gradient-to-r from-[#FFB020] to-[#22E5FF] shadow-lg"
          >
            <Sparkles className="w-4 h-4" />
            Book a PS5 Slot
          </Link>
        </div>
      </div>
    </div>
  );
}
