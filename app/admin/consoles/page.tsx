'use client';

import React, { useState, useEffect } from 'react';
import { Tv, Plus, CheckCircle2, AlertCircle, Wrench } from 'lucide-react';
import { AppStore } from '../../../lib/store';
import { ConsoleFleet, ConsoleStatus } from '../../../lib/types';

export default function AdminConsolesPage() {
  const [consoles, setConsoles] = useState<ConsoleFleet[]>([]);
  const [newName, setNewName] = useState('');
  const [newSerial, setNewSerial] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const reloadData = () => {
    setConsoles([...AppStore.getConsoles()]);
  };

  useEffect(() => {
    reloadData();
  }, []);

  const handleStatusChange = (consoleId: string, status: ConsoleStatus) => {
    const list = AppStore.getConsoles();
    const c = list.find((item) => item.id === consoleId);
    if (c) {
      c.status = status;
      AppStore.saveConsoles(list);
      reloadData();
    }
  };

  const handleAddConsole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const list = AppStore.getConsoles();
    const newUnit: ConsoleFleet = {
      id: `console-${Date.now()}`,
      name: newName.trim(),
      serial_no: newSerial.trim() || `KOP-PS5-${String(list.length + 1).padStart(3, '0')}`,
      status: 'active',
    };

    list.push(newUnit);
    AppStore.saveConsoles(list);
    setNewName('');
    setNewSerial('');
    setShowAddForm(false);
    reloadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Consoles Fleet
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Manage your PlayStation 5 rental units in Kolhapur. Inactive consoles automatically reduce slot capacity.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-[#2F6BFF] hover:bg-[#2557d3] transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Console Unit
        </button>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <form onSubmit={handleAddConsole} className="glass-panel p-5 space-y-4 max-w-xl">
          <h3 className="text-sm font-bold text-white">Register New Console Unit</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Unit Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. PS5 Unit Charlie (Kolhapur)"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-[#22E5FF]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Hardware Serial No.
              </label>
              <input
                type="text"
                placeholder="KOP-PS5-003"
                value={newSerial}
                onChange={(e) => setNewSerial(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-[#22E5FF]"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#2EE59D] text-[#07090F]"
            >
              Save Unit
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 rounded-xl text-xs text-gray-400 bg-white/5"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Consoles Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {consoles.map((c) => (
          <div key={c.id} className="glass-panel p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#22E5FF]">
                  <Tv className="w-5 h-5" />
                </div>
                <span
                  className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                    c.status === 'active'
                      ? 'bg-[#2EE59D]/20 text-[#2EE59D] border border-[#2EE59D]/30'
                      : c.status === 'maintenance'
                      ? 'bg-[#FFB020]/20 text-[#FFB020] border border-[#FFB020]/30'
                      : 'bg-red-950/40 text-[#FF4D6A]'
                  }`}
                >
                  {c.status}
                </span>
              </div>

              <h3 className="text-base font-bold text-white mb-1">{c.name}</h3>
              <p className="text-xs text-gray-400 font-mono mb-4">
                Serial: {c.serial_no}
              </p>
            </div>

            <div className="pt-4 border-t border-white/10">
              <label className="block text-[11px] text-gray-400 mb-1">Change Unit Status:</label>
              <select
                value={c.status}
                onChange={(e) => handleStatusChange(c.id, e.target.value as ConsoleStatus)}
                className="w-full px-3 py-1.5 rounded-lg text-xs bg-white/5 border border-white/15 text-white focus:outline-none focus:border-[#22E5FF]"
              >
                <option value="active" className="bg-[#07090F]">Active (Available for booking)</option>
                <option value="maintenance" className="bg-[#07090F]">Maintenance / Cleaning</option>
                <option value="retired" className="bg-[#07090F]">Retired</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
