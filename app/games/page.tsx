'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Users,
  Search,
  CheckCircle2,
  X,
  Crown,
  LayoutGrid,
  Layers,
  Check,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { Game } from '../../lib/types';
import { INITIAL_CONSOLES, INITIAL_GAMES } from '../../lib/kolhapur-data';
import { useHydrated, useStoreConsoles, useStoreGames } from '../../lib/use-store';

export default function GamesPage() {
  const hydrated = useHydrated();
  const storeGames = useStoreGames();
  const storeConsoles = useStoreConsoles();

  const games = hydrated ? storeGames : INITIAL_GAMES;
  const consoles = hydrated ? storeConsoles : INITIAL_CONSOLES;

  const [viewMode, setViewMode] = useState<'grid' | 'matrix'>('grid');
  const [search, setSearch] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [psPlusOnly, setPsPlusOnly] = useState<boolean>(false);
  const [selectedPlayers, setSelectedPlayers] = useState<string>('all');
  const [activeGameModal, setActiveGameModal] = useState<Game | null>(null);

  const genres = ['Sports', 'Fighting', 'Racing', 'Action', 'Co-op', 'Adventure', 'Open World'];

  const filteredGames = games.filter((g) => {
    if (!g.is_available) return false;
    if (search && !g.title.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    if (psPlusOnly && !g.is_ps_plus) {
      return false;
    }
    if (
      selectedGenre !== 'all' &&
      !g.genres.some((gen) => gen.toLowerCase() === selectedGenre.toLowerCase())
    ) {
      return false;
    }
    if (selectedPlayers === 'single' && g.players_max !== 1) {
      return false;
    }
    if (selectedPlayers === 'multi' && g.players_max < 2) {
      return false;
    }
    if (selectedPlayers === 'party' && g.players_max < 4) {
      return false;
    }
    return true;
  });

  const console1 = consoles.find((c) => c.id === 'console-1') || consoles[0];
  const console2 = consoles.find((c) => c.id === 'console-2') || consoles[1];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-10">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 mb-3">
          <Crown className="w-3.5 h-3.5" />
          PlayStation Plus Extra &amp; Disc Library
        </span>
        <h1 className="font-heading text-3xl sm:text-5xl font-extrabold text-white mb-3">
          Game Library &amp; <span className="text-[#FFB020]">Console Matrix</span>
        </h1>
        <p className="text-[#BAC3D6] text-sm sm:text-base leading-relaxed">
          Choose up to 3 games per rental session. All games are pre-installed and updated on our
          PS5 consoles for instant 4K 60FPS play upon doorstep setup.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-4 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search game title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-8 py-2 text-xs rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-400 focus:outline-none focus:border-[#22E5FF]"
          />
          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <div className="flex items-center p-1 rounded-lg bg-white/5 border border-white/10">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'grid'
                  ? 'bg-[#22E5FF] text-[#06070B] shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('matrix')}
              className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'matrix'
                  ? 'bg-[#22E5FF] text-[#06070B] shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Console Matrix</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setPsPlusOnly(!psPlusOnly)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              psPlusOnly
                ? 'bg-[#FFB020] text-[#06070B] shadow-md'
                : 'bg-white/5 hover:bg-white/10 text-[#FFB020] border border-[#FFB020]/30'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>PS Plus ({games.filter((g) => g.is_ps_plus && g.is_available).length})</span>
          </button>

          <select
            aria-label="Filter by genre"
            value={selectedGenre}
            onChange={(e) => setSelectedGenre(e.target.value)}
            className="px-3 py-1.5 rounded-lg text-xs bg-white/5 border border-white/10 text-gray-200 focus:outline-none focus:border-[#22E5FF]"
          >
            <option value="all" className="bg-[#06070B]">
              All Genres
            </option>
            {genres.map((g) => (
              <option key={g} value={g} className="bg-[#06070B]">
                {g}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by player count"
            value={selectedPlayers}
            onChange={(e) => setSelectedPlayers(e.target.value)}
            className="px-3 py-1.5 rounded-lg text-xs bg-white/5 border border-white/10 text-gray-200 focus:outline-none focus:border-[#22E5FF]"
          >
            <option value="all" className="bg-[#06070B]">
              Any Players
            </option>
            <option value="single" className="bg-[#06070B]">
              Single Player (1P)
            </option>
            <option value="multi" className="bg-[#06070B]">
              Multiplayer (2P+)
            </option>
            <option value="party" className="bg-[#06070B]">
              Party Squad (4P)
            </option>
          </select>
        </div>
      </div>

      {/* Empty Search Result */}
      {filteredGames.length === 0 && (
        <div className="glass-panel p-12 text-center mb-16">
          <p className="text-base font-bold text-white mb-2">No matching games found</p>
          <p className="text-xs text-[#8E97AD] mb-4">
            Try clearing your search or switching filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedGenre('all');
              setSelectedPlayers('all');
              setPsPlusOnly(false);
            }}
            className="px-4 py-2 rounded-xl bg-[#22E5FF] text-[#06070B] text-xs font-extrabold"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* VIEW 1: Grid Cards */}
      {viewMode === 'grid' && filteredGames.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 mb-16">
          {filteredGames.map((game) => (
            <div
              key={game.id}
              onClick={() => setActiveGameModal(game)}
              className="glass-card group cursor-pointer overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-black/40">
                <Image
                  src={game.cover_url}
                  alt={game.title}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
                  {game.is_ps_plus ? (
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded shadow bg-[#FFB020] text-[#06070B] flex items-center gap-1">
                      <Crown className="w-2.5 h-2.5" /> PS Plus
                    </span>
                  ) : (
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded shadow bg-[#2F6BFF] text-white">
                      Disc / Hit
                    </span>
                  )}
                </div>
                <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-md text-[10px] font-mono font-semibold text-white flex items-center gap-1">
                  <Users className="w-3 h-3 text-[#22E5FF]" />
                  {game.players_max === 1 ? '1P' : `1-${game.players_max}P`}
                </div>
              </div>

              <div className="p-3.5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white group-hover:text-[#22E5FF] transition-colors line-clamp-1">
                    {game.title}
                  </h3>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {game.genres.slice(0, 2).map((g) => (
                      <span
                        key={g}
                        className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-[#8E97AD]"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-white/5 flex items-center justify-between text-xs">
                  <span className="text-[#2EE59D] text-[11px] font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Ready
                  </span>
                  <span className="text-[#8E97AD] group-hover:text-white transition-colors text-[11px]">
                    Quick View →
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* VIEW 2: Interactive Console & PS Plus Matrix */}
      {viewMode === 'matrix' && filteredGames.length > 0 && (
        <div className="glass-panel overflow-hidden border-white/10 mb-16">
          <div className="p-5 bg-gradient-to-r from-white/5 to-transparent border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#FFB020]" />
                PS5 Console Installation Matrix
              </h2>
              <p className="text-xs text-[#8E97AD] mt-0.5">
                Check which titles are already pre-installed on Unit Alpha &amp; Unit Bravo.
              </p>
            </div>
            <Link
              href="/book"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-[#06070B] bg-[#2EE59D] hover:bg-[#27cc8a] transition-all shadow"
            >
              Book Console Now <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 border-b border-white/10 text-[#8E97AD] font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-4">Game Title</th>
                  <th className="p-4">Catalogue</th>
                  <th className="p-4 text-center">{console1?.name || 'Unit Alpha'}</th>
                  <th className="p-4 text-center">{console2?.name || 'Unit Bravo'}</th>
                  <th className="p-4 text-center">Players</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-gray-300">
                {filteredGames.map((game) => {
                  const inConsole1 = !!console1?.installed_game_ids?.includes(game.id);
                  const inConsole2 = !!console2?.installed_game_ids?.includes(game.id);

                  return (
                    <tr key={game.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-4">
                        <Link href={`/games/${game.slug}`} className="flex items-center gap-3 group">
                          <div className="relative w-11 h-14 rounded-lg overflow-hidden border border-white/10 shrink-0">
                            <Image
                              src={game.cover_url}
                              alt={game.title}
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <div className="font-bold text-white text-sm group-hover:text-[#22E5FF] transition-colors">
                              {game.title}
                            </div>
                            <div className="text-[11px] text-[#8E97AD] mt-0.5">
                              {game.genres.slice(0, 2).join(' • ')}
                            </div>
                          </div>
                        </Link>
                      </td>

                      <td className="p-4">
                        {game.is_ps_plus ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2.5 py-1 rounded-md bg-[#FFB020] text-[#06070B]">
                            <Crown className="w-3 h-3" /> PS Plus Extra
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-1 rounded-md bg-[#2F6BFF]/20 text-[#22E5FF] border border-[#2F6BFF]/30">
                            Included Disc
                          </span>
                        )}
                      </td>

                      <td className="p-4 text-center">
                        {inConsole1 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-[#2EE59D]/15 text-[#2EE59D] border border-[#2EE59D]/30">
                            <Check className="w-3 h-3 stroke-[3]" /> Pre-Installed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-white/5 text-[#8E97AD] border border-white/5">
                            On Request
                          </span>
                        )}
                      </td>

                      <td className="p-4 text-center">
                        {inConsole2 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-[#2EE59D]/15 text-[#2EE59D] border border-[#2EE59D]/30">
                            <Check className="w-3 h-3 stroke-[3]" /> Pre-Installed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-white/5 text-[#8E97AD] border border-white/5">
                            On Request
                          </span>
                        )}
                      </td>

                      <td className="p-4 text-center">
                        <span className="font-mono font-semibold text-white px-2 py-0.5 rounded bg-white/5">
                          {game.players_max === 1 ? '1P' : `1-${game.players_max}P`}
                        </span>
                      </td>

                      <td className="p-4 text-right">
                        <Link
                          href={`/book?game=${game.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-white/10 hover:bg-[#22E5FF] hover:text-[#06070B] transition-all"
                        >
                          Select <ArrowRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Game Detail Modal */}
      {activeGameModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={activeGameModal.title}
        >
          <div className="glass-panel bg-[#0B0E17]/95 border-white/20 p-6 sm:p-8 max-w-lg w-full relative shadow-2xl">
            <button
              type="button"
              aria-label="Close modal"
              onClick={() => setActiveGameModal(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 text-gray-300 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex gap-4 mb-5">
              <div className="relative w-24 h-32 rounded-xl overflow-hidden shadow-md shrink-0">
                <Image
                  src={activeGameModal.cover_url}
                  alt={activeGameModal.title}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </div>
              <div>
                {activeGameModal.is_ps_plus ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[#FFB020] text-[#06070B]">
                    <Crown className="w-3 h-3" /> PS Plus Extra / Deluxe
                  </span>
                ) : (
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-[#2F6BFF] text-white">
                    Included Game
                  </span>
                )}
                <h3 className="font-heading text-xl font-extrabold text-white mt-1.5">
                  {activeGameModal.title}
                </h3>
                <div className="flex flex-wrap gap-1 mt-2">
                  {activeGameModal.genres.map((g) => (
                    <span
                      key={g}
                      className="text-[10px] px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-gray-300"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-3 p-4 rounded-xl bg-white/5 border border-white/5 text-xs text-gray-300 mb-6">
              {activeGameModal.description && (
                <p className="text-gray-300 leading-relaxed italic border-b border-white/5 pb-2">
                  &quot;{activeGameModal.description}&quot;
                </p>
              )}
              <div className="flex justify-between">
                <span className="text-[#8E97AD]">Multiplayer Support:</span>
                <span className="font-semibold text-white">
                  {activeGameModal.players_max === 1
                    ? 'Single Player (1P)'
                    : `Up to ${activeGameModal.players_max} Players (Local Co-op / VS)`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8E97AD]">Age Rating:</span>
                <span className="font-semibold text-white">{activeGameModal.age_rating}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8E97AD]">Installation Status:</span>
                <span className="font-semibold text-[#2EE59D]">Pre-installed &amp; Updated</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href={`/book?game=${activeGameModal.id}`}
                className="flex-1 py-3 rounded-xl text-center text-xs font-black text-[#06070B] bg-gradient-to-r from-[#FFB020] to-[#22E5FF] shadow-lg hover:scale-[1.02] transition-transform"
              >
                Rent PS5 With This Game
              </Link>
              <Link
                href={`/games/${activeGameModal.slug}`}
                className="px-4 py-3 rounded-xl text-xs font-semibold text-white bg-white/10 border border-white/10 hover:bg-white/15 inline-flex items-center justify-center gap-1.5"
              >
                Full Page <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
