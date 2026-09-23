'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Gamepad2,
  Users,
  Sparkles,
  Search,
  Filter,
  CheckCircle2,
  X,
  Crown,
  LayoutGrid,
  Layers,
  Check,
  ArrowRight,
} from 'lucide-react';
import { ConsoleFleet, Game } from '../../lib/types';
import { INITIAL_CONSOLES, INITIAL_GAMES } from '../../lib/kolhapur-data';
import { AppStore } from '../../lib/store';

export default function GamesPage() {
  const [games, setGames] = useState<Game[]>(INITIAL_GAMES);
  const [consoles, setConsoles] = useState<ConsoleFleet[]>(INITIAL_CONSOLES);
  const [viewMode, setViewMode] = useState<'grid' | 'matrix'>('grid');
  const [search, setSearch] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [psPlusOnly, setPsPlusOnly] = useState<boolean>(false);
  const [selectedPlayers, setSelectedPlayers] = useState<string>('all');
  const [activeGameModal, setActiveGameModal] = useState<Game | null>(null);

  useEffect(() => {
    // Sync with local store if available
    const storeGames = AppStore.getGames();
    if (storeGames && storeGames.length > 0) {
      setGames(storeGames);
    }
    const storeConsoles = AppStore.getConsoles();
    if (storeConsoles && storeConsoles.length > 0) {
      setConsoles(storeConsoles);
    }
  }, []);

  const genres = ['Sports', 'Fighting', 'Racing', 'Action', 'Co-op', 'Adventure', 'Open World'];

  const filteredGames = games.filter((g) => {
    // Search
    if (search && !g.title.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    // PS Plus filter
    if (psPlusOnly && !g.is_ps_plus) {
      return false;
    }
    // Genre
    if (selectedGenre !== 'all' && !g.genres.some((gen) => gen.toLowerCase() === selectedGenre.toLowerCase())) {
      return false;
    }
    // Players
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-10">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 mb-3">
          <Crown className="w-3.5 h-3.5" />
          PlayStation Plus Extra & Disc Library
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-white mb-3">
          Explore Our <span className="text-[#FFB020]">Game Library & Matrix</span>
        </h1>
        <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
          Choose up to 3 games per rental session. All games are pre-installed and updated on our PS5 consoles so you can dive straight into 4K 60FPS gaming the moment our technician sets it up.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-4 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search game title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-400 focus:outline-none focus:border-[#FFB020]"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Badges & View Switcher */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* View Switcher */}
          <div className="flex items-center p-1 rounded-lg bg-white/5 border border-white/10">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'grid'
                  ? 'bg-gradient-to-r from-[#2F6BFF] to-[#22E5FF] text-white shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
            <button
              onClick={() => setViewMode('matrix')}
              className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'matrix'
                  ? 'bg-gradient-to-r from-[#2F6BFF] to-[#22E5FF] text-white shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Console Matrix</span>
            </button>
          </div>

          {/* PS Plus Toggle Button */}
          <button
            onClick={() => setPsPlusOnly(!psPlusOnly)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              psPlusOnly
                ? 'bg-[#FFB020] text-[#07090F] shadow-md'
                : 'bg-white/5 hover:bg-white/10 text-[#FFB020] border border-[#FFB020]/30'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>PS Plus Games ({games.filter((g) => g.is_ps_plus).length})</span>
          </button>

          {/* Genre select */}
          <select
            value={selectedGenre}
            onChange={(e) => setSelectedGenre(e.target.value)}
            className="px-3 py-1.5 rounded-lg text-xs bg-white/5 border border-white/10 text-gray-200 focus:outline-none focus:border-[#FFB020]"
          >
            <option value="all" className="bg-[#07090F]">All Genres</option>
            {genres.map((g) => (
              <option key={g} value={g} className="bg-[#07090F]">
                {g}
              </option>
            ))}
          </select>

          {/* Players select */}
          <select
            value={selectedPlayers}
            onChange={(e) => setSelectedPlayers(e.target.value)}
            className="px-3 py-1.5 rounded-lg text-xs bg-white/5 border border-white/10 text-gray-200 focus:outline-none focus:border-[#FFB020]"
          >
            <option value="all" className="bg-[#07090F]">Any Players</option>
            <option value="single" className="bg-[#07090F]">Single Player (1P)</option>
            <option value="multi" className="bg-[#07090F]">Multiplayer (2P+)</option>
            <option value="party" className="bg-[#07090F]">Party Squad (4P)</option>
          </select>
        </div>
      </div>

      {/* VIEW 1: Grid Cards */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 mb-16">
          {filteredGames.map((game) => (
            <div
              key={game.id}
              onClick={() => setActiveGameModal(game)}
              className="glass-card group cursor-pointer overflow-hidden flex flex-col hover:border-[#FFB020]/50 transition-all duration-300"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-black/40">
                <img
                  src={game.cover_url}
                  alt={game.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
                  {game.is_ps_plus ? (
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded shadow bg-[#FFB020] text-[#07090F] flex items-center gap-1">
                      <Crown className="w-2.5 h-2.5" /> PS Plus
                    </span>
                  ) : (
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded shadow bg-[#2F6BFF] text-white">
                      Disc / Hit
                    </span>
                  )}
                </div>
                <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-[10px] font-semibold text-white flex items-center gap-1">
                  <Users className="w-3 h-3 text-[#22E5FF]" />
                  {game.players_max === 1 ? '1 Player' : `1-${game.players_max} Players`}
                </div>
              </div>

              <div className="p-3.5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white group-hover:text-[#FFB020] transition-colors line-clamp-1">
                    {game.title}
                  </h3>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {game.genres.slice(0, 2).map((g) => (
                      <span
                        key={g}
                        className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-gray-400"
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
                  <span className="text-gray-400 group-hover:text-white transition-colors text-[11px]">
                    View Details →
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* VIEW 2: Interactive Console & PS Plus Matrix */}
      {viewMode === 'matrix' && (
        <div className="glass-panel overflow-hidden border-white/10 mb-16 shadow-2xl">
          <div className="p-5 bg-gradient-to-r from-white/5 to-transparent border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#FFB020]" />
                PS5 Console Hardware Installation & PlayStation Plus Matrix
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Check which games are already installed on our PS5 units (Unit Alpha & Unit Bravo) or included via PlayStation Plus Extra.
              </p>
            </div>
            <Link
              href="/book"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-[#07090F] bg-[#2EE59D] hover:bg-[#27cc8a] transition-all shadow"
            >
              Book Console Now <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 border-b border-white/10 text-gray-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-4">Game Title & Poster</th>
                  <th className="p-4">Catalogue Type</th>
                  <th className="p-4 text-center">Unit Alpha (OO7-001)</th>
                  <th className="p-4 text-center">Unit Bravo (OO7-002)</th>
                  <th className="p-4 text-center">Local Players</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-gray-300">
                {filteredGames.map((game) => {
                  const console1 = consoles.find((c) => c.id === 'console-1');
                  const console2 = consoles.find((c) => c.id === 'console-2');
                  const inConsole1 = !!console1?.installed_game_ids?.includes(game.id);
                  const inConsole2 = !!console2?.installed_game_ids?.includes(game.id);

                  return (
                    <tr key={game.id} className="hover:bg-white/5 transition-colors">
                      {/* Game Title + Poster */}
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={game.cover_url}
                            alt={game.title}
                            className="w-11 h-14 object-cover rounded-lg border border-white/10 shrink-0"
                          />
                          <div>
                            <div className="font-bold text-white text-sm">{game.title}</div>
                            <div className="text-[11px] text-gray-400 flex items-center gap-1.5 mt-0.5">
                              <span>{game.genres.slice(0, 2).join(' • ')}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* PS Plus / Type */}
                      <td className="p-4">
                        {game.is_ps_plus ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2.5 py-1 rounded-md bg-[#FFB020] text-[#07090F] shadow-sm">
                            <Crown className="w-3 h-3" /> PS Plus Extra
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-1 rounded-md bg-[#2F6BFF]/20 text-[#22E5FF] border border-[#2F6BFF]/30">
                            Included Disc / Hit
                          </span>
                        )}
                      </td>

                      {/* Unit Alpha */}
                      <td className="p-4 text-center">
                        {inConsole1 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-[#2EE59D]/15 text-[#2EE59D] border border-[#2EE59D]/30">
                            <Check className="w-3 h-3 stroke-[3]" /> Pre-Installed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-white/5 text-gray-400 border border-white/5">
                            Available on Request
                          </span>
                        )}
                      </td>

                      {/* Unit Bravo */}
                      <td className="p-4 text-center">
                        {inConsole2 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-[#2EE59D]/15 text-[#2EE59D] border border-[#2EE59D]/30">
                            <Check className="w-3 h-3 stroke-[3]" /> Pre-Installed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-white/5 text-gray-400 border border-white/5">
                            Available on Request
                          </span>
                        )}
                      </td>

                      {/* Players */}
                      <td className="p-4 text-center">
                        <span className="font-semibold text-white px-2 py-0.5 rounded bg-white/5">
                          {game.players_max === 1 ? '1 Player' : `1-${game.players_max} Players`}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="p-4 text-right">
                        <Link
                          href={`/book?game=${game.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-white/10 hover:bg-[#22E5FF] hover:text-[#07090F] transition-all"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="glass-panel bg-[#0D111D]/95 border-white/20 p-6 sm:p-8 max-w-lg w-full relative shadow-2xl">
            <button
              onClick={() => setActiveGameModal(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 text-gray-300 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex gap-4 mb-5">
              <img
                src={activeGameModal.cover_url}
                alt={activeGameModal.title}
                className="w-24 h-32 object-cover rounded-xl shadow-md shrink-0"
              />
              <div>
                {activeGameModal.is_ps_plus ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[#FFB020] text-[#07090F]">
                    <Crown className="w-3 h-3" /> PS Plus Extra / Deluxe
                  </span>
                ) : (
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-[#2F6BFF] text-white">
                    Included Game
                  </span>
                )}
                <h3 className="text-xl font-extrabold text-white mt-1.5">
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
                <span className="text-gray-400">Multiplayer Support:</span>
                <span className="font-semibold text-white">
                  Up to {activeGameModal.players_max} Players (Local Couch Co-op / VS)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Age Rating:</span>
                <span className="font-semibold text-white">{activeGameModal.age_rating}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Installation Status:</span>
                <span className="font-semibold text-[#2EE59D]">Pre-installed & Updated on Console</span>
              </div>
            </div>

            <div className="flex gap-3">
              <Link
                href={`/book?game=${activeGameModal.id}`}
                className="flex-1 py-3 rounded-xl text-center text-xs font-black text-[#07090F] bg-gradient-to-r from-[#FFB020] to-[#22E5FF] shadow-lg shadow-[#FFB020]/20 hover:scale-[1.02] transition-transform"
              >
                Rent PS5 With This Game
              </Link>
              <button
                onClick={() => setActiveGameModal(null)}
                className="px-4 py-3 rounded-xl text-xs font-medium text-gray-300 bg-white/5 border border-white/10 hover:bg-white/10"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
