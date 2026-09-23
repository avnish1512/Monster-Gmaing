'use client';

import React, { useState, useEffect } from 'react';
import {
  Gamepad2,
  Plus,
  CheckCircle2,
  XCircle,
  Users,
  Crown,
  Search,
  Check,
  X,
  Layers,
  Sparkles,
} from 'lucide-react';
import { AppStore } from '../../../lib/store';
import { ConsoleFleet, Game, PlanTier } from '../../../lib/types';

export default function AdminGamesPage() {
  const [games, setGames] = useState<Game[]>([]);
  const [consoles, setConsoles] = useState<ConsoleFleet[]>([]);
  const [activeTab, setActiveTab] = useState<'matrix' | 'catalogue'>('matrix');
  const [search, setSearch] = useState('');
  const [filterPsPlus, setFilterPsPlus] = useState(false);

  // Form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [tier, setTier] = useState<PlanTier>('standard');
  const [genreInput, setGenreInput] = useState('Action, Adventure');
  const [maxPlayers, setMaxPlayers] = useState(2);
  const [coverUrl, setCoverUrl] = useState('');
  const [isPsPlus, setIsPsPlus] = useState(true);

  const reloadData = () => {
    setGames([...AppStore.getGames()]);
    setConsoles([...AppStore.getConsoles()]);
  };

  useEffect(() => {
    reloadData();
  }, []);

  const handleToggleAvailable = (gameId: string) => {
    const list = AppStore.getGames();
    const g = list.find((item) => item.id === gameId);
    if (g) {
      g.is_available = !g.is_available;
      AppStore.saveGames(list);
      reloadData();
    }
  };

  const handleTogglePsPlus = (gameId: string) => {
    const list = AppStore.getGames();
    const g = list.find((item) => item.id === gameId);
    if (g) {
      g.is_ps_plus = !g.is_ps_plus;
      AppStore.saveGames(list);
      reloadData();
    }
  };

  const handleToggleConsoleInstall = (consoleId: string, gameId: string) => {
    const list = AppStore.getConsoles();
    const c = list.find((item) => item.id === consoleId);
    if (c) {
      const currentInstalled = c.installed_game_ids || [];
      if (currentInstalled.includes(gameId)) {
        c.installed_game_ids = currentInstalled.filter((id) => id !== gameId);
      } else {
        c.installed_game_ids = [...currentInstalled, gameId];
      }
      AppStore.saveConsoles(list);
      reloadData();
    }
  };

  const handleAddGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const list = AppStore.getGames();
    const newGameId = `game-${Date.now()}`;
    const newGame: Game = {
      id: newGameId,
      title: title.trim(),
      slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      tier: tier,
      genres: genreInput.split(',').map((s) => s.trim()),
      players_min: 1,
      players_max: maxPlayers,
      age_rating: 'Teen',
      cover_url:
        coverUrl.trim() ||
        'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=80',
      is_available: true,
      is_ps_plus: isPsPlus,
    };

    list.unshift(newGame);
    AppStore.saveGames(list);

    // Auto-install to console-1 by default
    const consoleList = AppStore.getConsoles();
    if (consoleList.length > 0 && consoleList[0]) {
      const c0 = consoleList[0];
      c0.installed_game_ids = [...(c0.installed_game_ids || []), newGameId];
      AppStore.saveConsoles(consoleList);
    }

    setTitle('');
    setCoverUrl('');
    setIsPsPlus(true);
    setShowAddForm(false);
    reloadData();
  };

  const filteredGames = games.filter((g) => {
    if (search && !g.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterPsPlus && !g.is_ps_plus) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#FFB020]/15 text-[#FFB020] border border-[#FFB020]/30 flex items-center gap-1">
              <Crown className="w-3 h-3" /> PlayStation Plus & Disc Fleet
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Games Catalogue & Installation Matrix
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Manage your PlayStation Plus Extra / Deluxe titles and track which games are pre-installed across Unit Alpha & Bravo.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-[#07090F] bg-[#2EE59D] hover:bg-[#27cc8a] transition-colors shadow"
          >
            <Plus className="w-4 h-4" /> Add New Game
          </button>
        </div>
      </div>

      {/* Quick Console Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {consoles.map((c, idx) => (
          <div key={c.id} className="glass-panel p-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block">
                {c.serial_no}
              </span>
              <h4 className="text-sm font-bold text-white mt-0.5">{c.name}</h4>
              <p className="text-xs text-[#22E5FF] mt-1">
                {(c.installed_game_ids || []).length} Games Pre-Installed
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#2EE59D]">
              <Gamepad2 className="w-5 h-5" />
            </div>
          </div>
        ))}

        <div className="glass-panel p-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-[#FFB020] uppercase tracking-wider block">
              Subscription
            </span>
            <h4 className="text-sm font-bold text-white mt-0.5">PlayStation Plus Extra</h4>
            <p className="text-xs text-gray-400 mt-1">
              {games.filter((g) => g.is_ps_plus).length} PS Plus Titles Live
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#FFB020]/15 border border-[#FFB020]/30 flex items-center justify-center text-[#FFB020]">
            <Crown className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Tabs & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2">
        <div className="flex items-center p-1 rounded-xl bg-white/5 border border-white/10">
          <button
            onClick={() => setActiveTab('matrix')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'matrix'
                ? 'bg-gradient-to-r from-[#2F6BFF] to-[#22E5FF] text-white shadow'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Console Matrix View</span>
          </button>
          <button
            onClick={() => setActiveTab('catalogue')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'catalogue'
                ? 'bg-gradient-to-r from-[#2F6BFF] to-[#22E5FF] text-white shadow'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>Catalogue Management</span>
          </button>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* PS Plus Toggle */}
          <button
            onClick={() => setFilterPsPlus(!filterPsPlus)}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              filterPsPlus
                ? 'bg-[#FFB020] text-[#07090F]'
                : 'bg-white/5 text-[#FFB020] border border-[#FFB020]/30 hover:bg-white/10'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>PS Plus Only</span>
          </button>

          {/* Search */}
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs placeholder-gray-400 focus:outline-none focus:border-[#22E5FF]"
            />
          </div>
        </div>
      </div>

      {/* Add Game Form Modal/Drawer */}
      {showAddForm && (
        <form onSubmit={handleAddGame} className="glass-panel p-6 space-y-4 max-w-xl border-[#2EE59D]/30">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#2EE59D]" /> Add Game to OO7 Gaming Fleet
            </h3>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-gray-300 mb-1">Game Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. Marvel's Spider-Man 2"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-[#22E5FF]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-gray-300 mb-1">Plan Tier *</label>
                <select
                  value={tier}
                  onChange={(e) => setTier(e.target.value as PlanTier)}
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none"
                >
                  <option value="standard" className="bg-[#07090F]">Standard</option>
                  <option value="premium" className="bg-[#07090F]">Premium (AAA)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-gray-300 mb-1">Max Players (Local)</label>
                <input
                  type="number"
                  min={1}
                  max={4}
                  value={maxPlayers}
                  onChange={(e) => setMaxPlayers(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none"
                >
                </input>
              </div>
            </div>

            <div className="flex items-center gap-2 p-3 rounded-xl bg-[#FFB020]/10 border border-[#FFB020]/30">
              <input
                type="checkbox"
                id="isPsPlusCheck"
                checked={isPsPlus}
                onChange={(e) => setIsPsPlus(e.target.checked)}
                className="w-4 h-4 rounded text-[#FFB020] focus:ring-0 bg-transparent border-white/20"
              />
              <label htmlFor="isPsPlusCheck" className="text-xs font-bold text-white cursor-pointer flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 text-[#FFB020]" />
                Included in PlayStation Plus Extra / Deluxe Catalogue
              </label>
            </div>

            <div>
              <label className="block font-semibold text-gray-300 mb-1">Genres (comma separated)</label>
              <input
                type="text"
                placeholder="Action, Multiplayer, Shooter"
                value={genreInput}
                onChange={(e) => setGenreInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-300 mb-1">Cover Image URL</label>
              <input
                type="url"
                placeholder="https://..."
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-[#07090F] bg-[#2EE59D] hover:bg-[#27cc8a]"
            >
              Save Game
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2.5 rounded-xl text-xs text-gray-400 bg-white/5 hover:bg-white/10"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* TAB 1: Console Installation Matrix */}
      {activeTab === 'matrix' && (
        <div className="glass-panel overflow-hidden border-white/10">
          <div className="p-4 bg-white/5 border-b border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#22E5FF]" />
                PS5 Console Hardware Installation Matrix
              </h3>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Click any checkbox to immediately mark a game as pre-installed or uninstalled on that physical console unit.
              </p>
            </div>
            <span className="text-[11px] font-mono text-[#2EE59D] bg-[#2EE59D]/10 px-2.5 py-1 rounded-md border border-[#2EE59D]/30">
              Live Synchronized
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 border-b border-white/10 text-gray-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-3.5">Game Title</th>
                  <th className="p-3.5">PS Plus</th>
                  <th className="p-3.5">Players</th>
                  {consoles.map((c) => (
                    <th key={c.id} className="p-3.5 text-center">
                      <div className="font-bold text-white">{c.name.replace(' (OO7 Gaming)', '')}</div>
                      <div className="text-[10px] text-gray-400 font-normal">{c.serial_no}</div>
                    </th>
                  ))}
                  <th className="p-3.5 text-center">Rental Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-gray-300">
                {filteredGames.map((g) => (
                  <tr key={g.id} className="hover:bg-white/5 transition-colors">
                    {/* Game title & poster */}
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={g.cover_url}
                          alt={g.title}
                          className="w-9 h-12 object-cover rounded-md border border-white/10 shrink-0"
                        />
                        <div>
                          <span className="font-bold text-white block">{g.title}</span>
                          <span className="text-[10px] text-gray-400">{g.genres.slice(0, 2).join(', ')}</span>
                        </div>
                      </div>
                    </td>

                    {/* PS Plus badge */}
                    <td className="p-3.5">
                      {g.is_ps_plus ? (
                        <button
                          onClick={() => handleTogglePsPlus(g.id)}
                          title="Click to toggle PS Plus flag"
                          className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[#FFB020] text-[#07090F] shadow-sm hover:opacity-80"
                        >
                          <Crown className="w-2.5 h-2.5" /> PS Plus
                        </button>
                      ) : (
                        <button
                          onClick={() => handleTogglePsPlus(g.id)}
                          title="Click to mark as PS Plus"
                          className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-white/5 text-gray-400 hover:text-white"
                        >
                          Disc / Hit
                        </button>
                      )}
                    </td>

                    {/* Players */}
                    <td className="p-3.5 font-mono text-gray-300">
                      {g.players_max}P
                    </td>

                    {/* Console Checkboxes */}
                    {consoles.map((c) => {
                      const isInstalled = (c.installed_game_ids || []).includes(g.id);
                      return (
                        <td key={c.id} className="p-3.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleConsoleInstall(c.id, g.id)}
                            className={`w-7 h-7 rounded-lg inline-flex items-center justify-center transition-all ${
                              isInstalled
                                ? 'bg-[#2EE59D] text-[#07090F] shadow-md shadow-[#2EE59D]/20 scale-105'
                                : 'bg-white/5 text-gray-600 hover:bg-white/10 hover:text-gray-300 border border-white/10'
                            }`}
                            title={isInstalled ? 'Installed on console. Click to remove.' : 'Not installed. Click to install.'}
                          >
                            {isInstalled ? <Check className="w-4 h-4 stroke-[3]" /> : <X className="w-3.5 h-3.5" />}
                          </button>
                        </td>
                      );
                    })}

                    {/* Availability */}
                    <td className="p-3.5 text-center">
                      <span
                        className={`inline-flex items-center gap-1 font-bold text-[10px] uppercase px-2 py-0.5 rounded ${
                          g.is_available
                            ? 'bg-[#2EE59D]/20 text-[#2EE59D]'
                            : 'bg-red-950/40 text-red-400'
                        }`}
                      >
                        {g.is_available ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Catalogue Management */}
      {activeTab === 'catalogue' && (
        <div className="glass-panel overflow-hidden border-white/10">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 border-b border-white/10 text-gray-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-3.5">Game</th>
                  <th className="p-3.5">PS Plus / Category</th>
                  <th className="p-3.5">Genres</th>
                  <th className="p-3.5">Players</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-gray-300">
                {filteredGames.map((g) => (
                  <tr key={g.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={g.cover_url}
                          alt={g.title}
                          className="w-10 h-14 object-cover rounded-lg border border-white/10"
                        />
                        <span className="font-bold text-white">{g.title}</span>
                      </div>
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center gap-1.5">
                        {g.is_ps_plus && (
                          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[#FFB020] text-[#07090F] flex items-center gap-1">
                            <Crown className="w-2.5 h-2.5" /> PS Plus
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                            g.tier === 'premium'
                              ? 'bg-[#B24BFF]/20 text-[#B24BFF]'
                              : 'bg-[#2F6BFF]/20 text-[#22E5FF]'
                          }`}
                        >
                          {g.tier}
                        </span>
                      </div>
                    </td>
                    <td className="p-3.5">{g.genres.join(', ')}</td>
                    <td className="p-3.5">{g.players_max}P</td>
                    <td className="p-3.5">
                      <span
                        className={`inline-flex items-center gap-1 font-bold text-[10px] uppercase px-2 py-0.5 rounded ${
                          g.is_available
                            ? 'bg-[#2EE59D]/20 text-[#2EE59D]'
                            : 'bg-red-950/40 text-red-400'
                        }`}
                      >
                        {g.is_available ? 'Available' : 'Disabled'}
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-2">
                      <button
                        onClick={() => handleTogglePsPlus(g.id)}
                        className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10"
                      >
                        {g.is_ps_plus ? 'Unmark PS Plus' : 'Mark PS Plus'}
                      </button>
                      <button
                        onClick={() => handleToggleAvailable(g.id)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                          g.is_available
                            ? 'bg-red-950/20 text-red-400 hover:bg-red-950/40 border border-red-500/20'
                            : 'bg-[#2EE59D]/20 text-[#2EE59D] hover:bg-[#2EE59D]/30 border border-[#2EE59D]/30'
                        }`}
                      >
                        {g.is_available ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
