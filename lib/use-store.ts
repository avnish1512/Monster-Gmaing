'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { AppStore, STORAGE_KEYS } from './store';
import {
  DEFAULT_SETTINGS,
  INITIAL_CONSOLES,
  INITIAL_GAMES,
  INITIAL_PLANS,
} from './kolhapur-data';
import type { Booking, ConsoleFleet, CustomerUser, Game, Payment, Plan, Settings } from './types';

const emptySubscribe = () => () => {};

/**
 * Returns true on the client after hydration, false during SSR.
 * Avoids cascading renders from useEffect(setMounted).
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

/**
 * Subscribes to custom app store events & cross-tab storage events
 * and returns a cached reference when raw localStorage hasn't changed.
 */
function createStorageHook<T>(
  storageKey: string,
  loader: () => T,
  serverFallback: T
) {
  let lastRaw: string | null | undefined = undefined;
  let lastParsed: T = serverFallback;

  const getClientSnapshot = (): T => {
    try {
      const raw = typeof window !== 'undefined' ? localStorage.getItem(storageKey) : null;
      if (raw !== lastRaw) {
        lastRaw = raw;
        lastParsed = loader();
      }
      return lastParsed;
    } catch {
      return serverFallback;
    }
  };

  const subscribe = (onStoreChange: () => void) => {
    if (typeof window === 'undefined') return () => {};
    const handler = () => {
      lastRaw = undefined; // force fresh read on next snapshot check
      onStoreChange();
    };
    window.addEventListener('storage', handler);
    window.addEventListener('store_updated', handler);
    window.addEventListener('auth_change', handler);
    window.addEventListener('language_change', handler);
    window.addEventListener('session_timer_updated', handler);
    window.addEventListener('client_data_cleared', handler);
    return () => {
      window.removeEventListener('storage', handler);
      window.removeEventListener('store_updated', handler);
      window.removeEventListener('auth_change', handler);
      window.removeEventListener('language_change', handler);
      window.removeEventListener('session_timer_updated', handler);
      window.removeEventListener('client_data_cleared', handler);
    };
  };

  return function useStoreValue(): T {
    return useSyncExternalStore(subscribe, getClientSnapshot, () => serverFallback);
  };
}

const EMPTY_BOOKINGS: Booking[] = [];
const EMPTY_PAYMENTS: Payment[] = [];
const EMPTY_STRINGS: string[] = [];

export const useLanguage = createStorageHook<'en' | 'mr'>(
  STORAGE_KEYS.LANGUAGE,
  () => AppStore.getLanguage(),
  'en'
);

export const useCurrentUser = createStorageHook<CustomerUser | null>(
  STORAGE_KEYS.CURRENT_USER,
  () => AppStore.getCurrentUser(),
  null
);

export const useStoreSettings = createStorageHook<Settings>(
  STORAGE_KEYS.SETTINGS,
  () => AppStore.getSettings(),
  DEFAULT_SETTINGS
);

export const useStoreBookings = createStorageHook<Booking[]>(
  STORAGE_KEYS.BOOKINGS,
  () => AppStore.getBookings(),
  EMPTY_BOOKINGS
);

export const useStorePayments = createStorageHook<Payment[]>(
  STORAGE_KEYS.PAYMENTS,
  () => AppStore.getPayments(),
  EMPTY_PAYMENTS
);

export const useStoreConsoles = createStorageHook<ConsoleFleet[]>(
  STORAGE_KEYS.CONSOLES,
  () => AppStore.getConsoles(),
  INITIAL_CONSOLES
);

export const useStoreGames = createStorageHook<Game[]>(
  STORAGE_KEYS.GAMES,
  () => AppStore.getGames(),
  INITIAL_GAMES
);

export const useStorePlans = createStorageHook<Plan[]>(
  STORAGE_KEYS.PLANS,
  () => AppStore.getPlans(),
  INITIAL_PLANS
);

export const useBlockedDates = createStorageHook<string[]>(
  STORAGE_KEYS.BLOCKED_DATES,
  () => AppStore.getBlockedDates(),
  EMPTY_STRINGS
);

interface NowEntry {
  value: number;
  listeners: Set<() => void>;
  timer: ReturnType<typeof setInterval> | null;
}

const nowSubscribers = new Map<number, NowEntry>();

function getOrCreateNowEntry(intervalMs: number): NowEntry {
  let entry = nowSubscribers.get(intervalMs);
  if (!entry) {
    entry = { value: Date.now(), listeners: new Set(), timer: null };
    nowSubscribers.set(intervalMs, entry);
  }
  return entry;
}

/**
 * Hydration-safe React hook providing current epoch ms on client, ticking on interval.
 * Returns 0 during SSR and initial hydration pass so server/client HTML match identically.
 */
export function useNow(intervalMs: number = 1000): number {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (typeof window === 'undefined') return () => {};
      const entry = getOrCreateNowEntry(intervalMs);
      entry.listeners.add(onStoreChange);
      if (!entry.timer) {
        entry.value = Date.now();
        entry.timer = setInterval(() => {
          const current = nowSubscribers.get(intervalMs);
          if (!current) return;
          current.value = Date.now();
          current.listeners.forEach((cb) => cb());
        }, intervalMs);
      }
      return () => {
        const current = nowSubscribers.get(intervalMs);
        if (!current) return;
        current.listeners.delete(onStoreChange);
        if (current.listeners.size === 0 && current.timer) {
          clearInterval(current.timer);
          current.timer = null;
          nowSubscribers.delete(intervalMs);
        }
      };
    },
    [intervalMs]
  );

  const getSnapshot = useCallback(() => {
    return getOrCreateNowEntry(intervalMs).value;
  }, [intervalMs]);

  return useSyncExternalStore(subscribe, getSnapshot, () => 0);
}
