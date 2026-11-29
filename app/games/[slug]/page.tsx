import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Crown,
  Gamepad2,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { INITIAL_CONSOLES, INITIAL_GAMES } from '../../../lib/kolhapur-data';

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return INITIAL_GAMES.map((game) => ({ slug: game.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const game = INITIAL_GAMES.find((g) => g.slug === slug);
  if (!game) {
    return { title: 'Game Not Found' };
  }
  return {
    title: `${game.title} — PS5 Rental in Kolhapur`,
    description: `Play ${game.title} on a rented PlayStation 5 delivered free in Kolhapur at ₹200/hr. ${game.description || ''}`,
  };
}

export default async function GameDetailPage({ params }: Props) {
  const { slug } = await params;
  const game = INITIAL_GAMES.find((g) => g.slug === slug);
  if (!game) {
    notFound();
  }

  const installedConsoles = INITIAL_CONSOLES.filter((c) =>
    c.installed_game_ids?.includes(game.id)
  );
  const relatedGames = INITIAL_GAMES.filter(
    (g) =>
      g.id !== game.id &&
      g.genres.some((genre) => game.genres.includes(genre))
  ).slice(0, 4);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link
        href="/games"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8E97AD] hover:text-white mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Game Catalogue
      </Link>

      <div className="glass-panel p-6 sm:p-10 mb-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-4">
            <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
              <Image
                src={game.cover_url}
                alt={game.title}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="md:col-span-8 flex flex-col justify-between space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {game.is_ps_plus ? (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-extrabold uppercase bg-[#FFB020] text-[#06070B]">
                    <Crown className="w-3.5 h-3.5" /> PlayStation Plus Extra
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-extrabold uppercase bg-[#2F6BFF]/25 text-[#22E5FF] border border-[#2F6BFF]/40">
                    Included Disc Title
                  </span>
                )}
                <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#2EE59D]/15 text-[#2EE59D] border border-[#2EE59D]/30">
                  {game.age_rating}
                </span>
              </div>

              <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-white mb-3">
                {game.title}
              </h1>

              <p className="text-sm sm:text-base text-[#BAC3D6] leading-relaxed mb-5">
                {game.description}
              </p>

              <div className="flex flex-wrap gap-2 mb-6">
                {game.genres.map((genre) => (
                  <span
                    key={genre}
                    className="px-3 py-1 rounded-lg bg-white/[0.05] border border-white/10 text-xs font-medium text-gray-200"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-[#06070B]/80 border border-white/10 text-xs">
              <div>
                <span className="text-[#8E97AD] block mb-1">Local Players</span>
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#22E5FF]" />
                  {game.players_min === game.players_max
                    ? `${game.players_max} Player`
                    : `${game.players_min}–${game.players_max} Players`}
                </span>
              </div>
              <div>
                <span className="text-[#8E97AD] block mb-1">Pre-Installed On</span>
                <span className="font-bold text-[#2EE59D] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  {installedConsoles.length > 0
                    ? `${installedConsoles.length} Console(s)`
                    : 'Installed on Request'}
                </span>
              </div>
              <div>
                <span className="text-[#8E97AD] block mb-1">Rental Rate</span>
                <span className="font-mono font-bold text-[#FFB020]">
                  ₹200/hr • Free Delivery
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                href={`/book?game=${game.id}`}
                className="flex-1 py-4 px-6 rounded-xl text-center text-xs sm:text-sm font-extrabold text-[#06070B] bg-gradient-to-r from-[#FFB020] to-[#22E5FF] shadow-lg hover:scale-[1.02] transition-transform inline-flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Book PS5 With {game.title}
              </Link>
              <Link
                href="/plans"
                className="px-6 py-4 rounded-xl text-center text-xs sm:text-sm font-bold text-white bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 transition-colors inline-flex items-center justify-center gap-2"
              >
                <Gamepad2 className="w-4 h-4 text-[#22E5FF]" />
                See Hourly Rates
              </Link>
            </div>

            <p className="text-[11px] text-[#8E97AD] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2EE59D]" />
              Pick up to 3 pre-installed games per booking. ₹1,000 refundable deposit.
            </p>
          </div>
        </div>
      </div>

      {relatedGames.length > 0 && (
        <div>
          <h2 className="font-heading text-2xl font-extrabold text-white mb-5">
            Pair It With These Titles (Choose up to 3)
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {relatedGames.map((rel) => (
              <Link
                key={rel.id}
                href={`/games/${rel.slug}`}
                className="glass-card overflow-hidden group"
              >
                <div className="relative aspect-[3/4] w-full bg-black/40">
                  <Image
                    src={rel.cover_url}
                    alt={rel.title}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-3">
                  <p className="text-xs font-bold text-white line-clamp-1 group-hover:text-[#22E5FF]">
                    {rel.title}
                  </p>
                  <p className="text-[10px] text-[#8E97AD] mt-0.5">{rel.genres[0]}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
