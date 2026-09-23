'use client';

import {
  Booking,
  BookingStatus,
  ConsoleFleet,
  CustomerUser,
  Game,
  GamerProfile,
  Payment,
  Plan,
  Settings,
} from './types';
import {
  DEFAULT_SETTINGS,
  INITIAL_CONSOLES,
  INITIAL_GAMES,
  INITIAL_PLANS,
  INITIAL_ADDONS,
} from './kolhapur-data';

const STORAGE_KEYS = {
  SETTINGS: 'oo7_settings',
  BOOKINGS: 'oo7_bookings',
  PAYMENTS: 'oo7_payments',
  CONSOLES: 'oo7_consoles',
  GAMES: 'oo7_games',
  PLANS: 'oo7_plans',
  BLOCKED_DATES: 'oo7_blocked_dates',
  LANGUAGE: 'oo7_language',
  USERS: 'oo7_users',
  CURRENT_USER: 'oo7_current_user',
};

// Normalize Indian 10-digit phone
export function normalizePhone(rawPhone: string): string {
  const digits = (rawPhone || '').replace(/\D/g, '');
  if (digits.length >= 10) {
    return digits.slice(-10);
  }
  return digits;
}

// Normalize email for case-insensitive lookup
export function normalizeEmail(rawEmail: string): string {
  return rawEmail ? rawEmail.trim().toLowerCase() : '';
}

export const INITIAL_USERS: CustomerUser[] = [];

// Generate human-friendly booking code like OO7-4F7Q2
export function generateBookingCode(): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let randomPart = '';
  for (let i = 0; i < 5; i++) {
    randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `OO7-${randomPart}`;
}

const SAMPLE_BOOKINGS: Booking[] = [];
const SAMPLE_PAYMENTS: Payment[] = [];

export class AppStore {
  private static isClient(): boolean {
    return typeof window !== 'undefined';
  }

  // Get Settings
  static getSettings(): Settings {
    if (!this.isClient()) return DEFAULT_SETTINGS;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  static saveSettings(settings: Settings): void {
    if (!this.isClient()) return;
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }

  // Language: 'en' | 'mr'
  static getLanguage(): 'en' | 'mr' {
    if (!this.isClient()) return 'en';
    return (localStorage.getItem(STORAGE_KEYS.LANGUAGE) as 'en' | 'mr') || 'en';
  }

  static setLanguage(lang: 'en' | 'mr'): void {
    if (!this.isClient()) return;
    localStorage.setItem(STORAGE_KEYS.LANGUAGE, lang);
    window.dispatchEvent(new CustomEvent('language_change', { detail: lang }));
  }

  // Bookings
  static getBookings(): Booking[] {
    if (!this.isClient()) return [];
    try {
      const data = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
      let list: Booking[] = data ? JSON.parse(data) : [];
      // Clean any legacy demo bookings
      const filtered = list.filter((b) => b && !b.id.startsWith('b-demo-'));
      if (filtered.length !== list.length) {
        localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(filtered));
        list = filtered;
      }
      return list;
    } catch {
      return [];
    }
  }

  static getBookingByCode(code: string): Booking | undefined {
    const bookings = this.getBookings();
    return bookings.find((b) => b.code.toUpperCase() === code.toUpperCase());
  }

  static getBookingById(id: string): Booking | undefined {
    const bookings = this.getBookings();
    return bookings.find((b) => b.id === id);
  }

  static saveBooking(booking: Booking): void {
    if (!this.isClient()) return;
    const bookings = this.getBookings();
    const index = bookings.findIndex((b) => b.id === booking.id || b.code === booking.code);
    if (index >= 0) {
      bookings[index] = booking;
    } else {
      bookings.unshift(booking);
    }
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
  }

  static updateBookingStatus(code: string, newStatus: BookingStatus, notes?: string): Booking | undefined {
    const booking = this.getBookingByCode(code);
    if (!booking) return undefined;
    booking.status = newStatus;
    if (notes) booking.notes = notes;
    this.saveBooking(booking);
    return booking;
  }

  static startRentalSession(code: string, hours?: number): Booking | undefined {
    const booking = this.getBookingByCode(code);
    if (!booking) return undefined;
    const durationHours = hours || booking.plan_hours || 3;
    const startTime = new Date();
    const endTime = new Date(startTime.getTime() + durationHours * 60 * 60 * 1000);

    booking.session_started_at = startTime.toISOString();
    booking.session_ends_at = endTime.toISOString();
    booking.status = 'delivered';
    booking.extension_hours = 0;
    booking.timer_status = 'active';
    booking.notes = (booking.notes ? booking.notes + ' | ' : '') + `Timer started: ${durationHours}h duration`;

    this.saveBooking(booking);
    if (this.isClient()) {
      window.dispatchEvent(new CustomEvent('session_timer_updated', { detail: booking }));
    }
    return booking;
  }

  static extendRentalSession(code: string, additionalHours: number): Booking | undefined {
    const booking = this.getBookingByCode(code);
    if (!booking) return undefined;

    const currentEnd = booking.session_ends_at ? new Date(booking.session_ends_at).getTime() : Date.now();
    const newEndTime = new Date(Math.max(currentEnd, Date.now()) + additionalHours * 60 * 60 * 1000);

    booking.session_ends_at = newEndTime.toISOString();
    booking.extension_hours = (booking.extension_hours || 0) + additionalHours;
    booking.timer_status = 'active';
    booking.notes = (booking.notes ? booking.notes + ' | ' : '') + `Extended +${additionalHours}h`;

    this.saveBooking(booking);
    if (this.isClient()) {
      window.dispatchEvent(new CustomEvent('session_timer_updated', { detail: booking }));
    }
    return booking;
  }

  static endRentalSession(code: string, status: BookingStatus = 'returned', notes?: string): Booking | undefined {
    const booking = this.getBookingByCode(code);
    if (!booking) return undefined;

    booking.status = status;
    booking.timer_status = 'ended';
    if (notes) {
      booking.notes = (booking.notes ? booking.notes + ' | ' : '') + notes;
    }
    this.saveBooking(booking);
    if (this.isClient()) {
      window.dispatchEvent(new CustomEvent('session_timer_updated', { detail: booking }));
    }
    return booking;
  }

  // Payments
  static getPayments(): Payment[] {
    if (!this.isClient()) return [];
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PAYMENTS);
      let list: Payment[] = data ? JSON.parse(data) : [];
      // Clean any legacy demo payments
      const filtered = list.filter((p) => p && !p.id.startsWith('pay-demo-'));
      if (filtered.length !== list.length) {
        localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(filtered));
        list = filtered;
      }
      return list;
    } catch {
      return [];
    }
  }

  static savePayment(payment: Payment): void {
    if (!this.isClient()) return;
    const payments = this.getPayments();
    const index = payments.findIndex((p) => p.id === payment.id || (p.utr && p.utr === payment.utr));
    if (index >= 0) {
      payments[index] = payment;
    } else {
      payments.unshift(payment);
    }
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(payments));
  }

  static verifyPayment(paymentId: string, verifiedBy: string = 'Admin'): boolean {
    const payments = this.getPayments();
    const payment = payments.find((p) => p.id === paymentId);
    if (!payment) return false;

    payment.status = 'verified';
    payment.verified_by = verifiedBy;
    payment.verified_at = new Date().toISOString();
    this.savePayment(payment);

    // Also update associated booking to 'confirmed'
    this.updateBookingStatus(payment.booking_code, 'confirmed');
    return true;
  }

  static rejectPayment(paymentId: string, reason: string): boolean {
    const payments = this.getPayments();
    const payment = payments.find((p) => p.id === paymentId);
    if (!payment) return false;

    payment.status = 'rejected';
    payment.reject_reason = reason;
    this.savePayment(payment);

    // Keep booking in pending_payment so customer can re-submit
    this.updateBookingStatus(payment.booking_code, 'pending_payment', `Payment rejected: ${reason}`);
    return true;
  }

  // Consoles
  static getConsoles(): ConsoleFleet[] {
    if (!this.isClient()) return INITIAL_CONSOLES;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CONSOLES);
      return data ? JSON.parse(data) : INITIAL_CONSOLES;
    } catch {
      return INITIAL_CONSOLES;
    }
  }

  static saveConsoles(consoles: ConsoleFleet[]): void {
    if (!this.isClient()) return;
    localStorage.setItem(STORAGE_KEYS.CONSOLES, JSON.stringify(consoles));
  }

  // Games
  static getGames(): Game[] {
    if (!this.isClient()) return INITIAL_GAMES;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.GAMES);
      return data ? JSON.parse(data) : INITIAL_GAMES;
    } catch {
      return INITIAL_GAMES;
    }
  }

  static saveGames(games: Game[]): void {
    if (!this.isClient()) return;
    localStorage.setItem(STORAGE_KEYS.GAMES, JSON.stringify(games));
  }

  // Plans
  static getPlans(): Plan[] {
    if (!this.isClient()) return INITIAL_PLANS;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PLANS);
      return data ? JSON.parse(data) : INITIAL_PLANS;
    } catch {
      return INITIAL_PLANS;
    }
  }

  static savePlans(plans: Plan[]): void {
    if (!this.isClient()) return;
    localStorage.setItem(STORAGE_KEYS.PLANS, JSON.stringify(plans));
  }

  // Blocked Dates
  static getBlockedDates(): string[] {
    if (!this.isClient()) return [];
    try {
      const data = localStorage.getItem(STORAGE_KEYS.BLOCKED_DATES);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  static setBlockedDates(dates: string[]): void {
    if (!this.isClient()) return;
    localStorage.setItem(STORAGE_KEYS.BLOCKED_DATES, JSON.stringify(dates));
  }

  // Background release of expired holds (older than 30 minutes without payment proof)
  static releaseExpiredHolds(): number {
    if (!this.isClient()) return 0;
    const bookings = this.getBookings();
    const settings = this.getSettings();
    const holdMs = settings.hold_minutes * 60 * 1000;
    const now = Date.now();
    let count = 0;

    for (const b of bookings) {
      if (b.status === 'pending_payment') {
        const created = new Date(b.created_at).getTime();
        if (now - created > holdMs) {
          b.status = 'cancelled';
          b.notes = 'Cancelled automatically due to 30-minute payment hold expiry';
          count++;
        }
      }
    }

    if (count > 0) {
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
    }
    return count;
  }

  // Customer Authentication & Email Connector
  static getUsers(): CustomerUser[] {
    if (!this.isClient()) return [];
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USERS);
      let list: CustomerUser[] = data ? JSON.parse(data) : [];
      // Clean legacy demo users
      const filtered = list.filter(
        (u) => u && u.id !== 'cust-1' && u.id !== 'cust-2' && !u.id.startsWith('cust-demo-')
      );
      if (filtered.length !== list.length) {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(filtered));
        list = filtered;
      }
      return list;
    } catch {
      return [];
    }
  }

  static saveUsers(users: CustomerUser[]): void {
    if (!this.isClient()) return;
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }

  static getCurrentUser(): CustomerUser | null {
    if (!this.isClient()) return null;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      if (!data) return null;
      const user: CustomerUser = JSON.parse(data);
      if (user.id === 'cust-1' || user.id === 'cust-2' || user.id.startsWith('cust-demo-')) {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
        return null;
      }
      return user;
    } catch {
      return null;
    }
  }

  static setCurrentUser(user: CustomerUser | null): void {
    if (!this.isClient()) return;
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
    window.dispatchEvent(new CustomEvent('auth_change', { detail: user }));
  }

  static findUserByEmail(email: string): CustomerUser | undefined {
    const clean = normalizeEmail(email);
    if (!clean) return undefined;
    const users = this.getUsers();
    return users.find((u) => normalizeEmail(u.email) === clean);
  }

  static findUserByPhone(phone: string): CustomerUser | undefined {
    const clean = normalizePhone(phone);
    if (!clean) return undefined;
    const users = this.getUsers();
    return users.find((u) => u.phone && normalizePhone(u.phone) === clean);
  }

  static registerUser(userData: {
    name: string;
    email: string;
    phone?: string;
    preferred_area?: string;
    address?: string;
  }): CustomerUser {
    const cleanEmail = normalizeEmail(userData.email);
    const cleanPhone = userData.phone ? normalizePhone(userData.phone) : undefined;
    const users = this.getUsers();
    const existing = users.find((u) => normalizeEmail(u.email) === cleanEmail);
    if (existing) {
      // Update existing
      existing.name = userData.name.trim();
      if (cleanPhone) existing.phone = cleanPhone;
      if (userData.preferred_area) existing.preferred_area = userData.preferred_area;
      if (userData.address) existing.address = userData.address.trim();
      this.saveUsers(users);
      this.setCurrentUser(existing);
      return existing;
    }

    const newUser: CustomerUser = {
      id: `cust-${Date.now()}`,
      name: userData.name.trim(),
      email: cleanEmail,
      phone: cleanPhone,
      preferred_area: userData.preferred_area || 'Rajarampuri',
      address: userData.address?.trim() || '',
      created_at: new Date().toISOString(),
    };

    users.unshift(newUser);
    this.saveUsers(users);
    this.setCurrentUser(newUser);
    return newUser;
  }

  static loginWithEmail(email: string): CustomerUser | null {
    const user = this.findUserByEmail(email);
    if (user) {
      this.setCurrentUser(user);
      return user;
    }
    return null;
  }

  static loginWithPhone(phone: string): CustomerUser | null {
    const user = this.findUserByPhone(phone);
    if (user) {
      this.setCurrentUser(user);
      return user;
    }
    return null;
  }

  static clearAllClientData(): void {
    if (!this.isClient()) return;
    localStorage.removeItem(STORAGE_KEYS.BOOKINGS);
    localStorage.removeItem(STORAGE_KEYS.PAYMENTS);
    localStorage.removeItem(STORAGE_KEYS.USERS);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    window.dispatchEvent(new CustomEvent('auth_change', { detail: null }));
    window.dispatchEvent(new CustomEvent('session_timer_updated', { detail: null }));
    window.dispatchEvent(new CustomEvent('client_data_cleared', { detail: true }));
  }

  static logout(): void {
    this.setCurrentUser(null);
  }

  // Gamer Profiles Management (Lumen-style multi-profile system)
  static getProfiles(targetUser?: CustomerUser | null): GamerProfile[] {
    const user = targetUser || this.getCurrentUser();
    if (!user) return [];

    if (user.profiles && user.profiles.length > 0) {
      return user.profiles;
    }

    // Default profile for this user account
    const defaults: GamerProfile[] = [
      {
        id: `prof-${user.id}-primary`,
        name: user.name || 'Gamer',
        avatarColor: 'cyan',
        isPrimary: true,
        created_at: user.created_at || new Date().toISOString(),
      },
    ];

    user.profiles = defaults;
    user.active_profile_id = defaults[0].id;
    this.updateUserRecord(user);
    return defaults;
  }

  static getActiveProfile(targetUser?: CustomerUser | null): GamerProfile | null {
    const user = targetUser || this.getCurrentUser();
    if (!user) return null;
    const profiles = this.getProfiles(user);
    if (!profiles || profiles.length === 0) return null;

    if (user.active_profile_id) {
      const matched = profiles.find((p) => p.id === user.active_profile_id);
      if (matched) return matched;
    }
    return profiles[0];
  }

  static switchProfile(profileId: string): void {
    const user = this.getCurrentUser();
    if (!user) return;
    const profiles = this.getProfiles(user);
    const matched = profiles.find((p) => p.id === profileId);
    if (matched) {
      user.active_profile_id = matched.id;
      this.updateUserRecord(user);
      if (this.isClient()) {
        window.dispatchEvent(new CustomEvent('profile_change', { detail: matched }));
        window.dispatchEvent(new CustomEvent('auth_change', { detail: user }));
      }
    }
  }

  static addProfile(name: string, avatarColor: string, isKids: boolean = false): GamerProfile {
    const user = this.getCurrentUser();
    if (!user) throw new Error('User not logged in');

    const profiles = this.getProfiles(user);
    const newProfile: GamerProfile = {
      id: `prof-${Date.now()}`,
      name: name.trim(),
      avatarColor: isKids ? 'kids' : avatarColor,
      isKids: isKids,
      isPrimary: false,
      created_at: new Date().toISOString(),
    };

    user.profiles = [...profiles, newProfile];
    this.updateUserRecord(user);
    if (this.isClient()) {
      window.dispatchEvent(new CustomEvent('profile_change', { detail: newProfile }));
      window.dispatchEvent(new CustomEvent('auth_change', { detail: user }));
    }
    return newProfile;
  }

  static updateProfile(profileId: string, updates: Partial<GamerProfile>): GamerProfile | null {
    const user = this.getCurrentUser();
    if (!user) return null;

    const profiles = this.getProfiles(user);
    const index = profiles.findIndex((p) => p.id === profileId);
    if (index === -1) return null;

    const updated = { ...profiles[index], ...updates };
    profiles[index] = updated;
    user.profiles = [...profiles];
    this.updateUserRecord(user);

    if (this.isClient()) {
      window.dispatchEvent(new CustomEvent('profile_change', { detail: updated }));
      window.dispatchEvent(new CustomEvent('auth_change', { detail: user }));
    }
    return updated;
  }

  static deleteProfile(profileId: string): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;

    const profiles = this.getProfiles(user);
    const toDelete = profiles.find((p) => p.id === profileId);
    if (!toDelete || toDelete.isPrimary) {
      return false; // Can't delete primary profile
    }

    user.profiles = profiles.filter((p) => p.id !== profileId);
    if (user.active_profile_id === profileId) {
      user.active_profile_id = user.profiles[0]?.id;
    }
    this.updateUserRecord(user);

    if (this.isClient()) {
      window.dispatchEvent(new CustomEvent('profile_change', { detail: this.getActiveProfile(user) }));
      window.dispatchEvent(new CustomEvent('auth_change', { detail: user }));
    }
    return true;
  }

  static updateUserRecord(user: CustomerUser): void {
    if (!this.isClient()) return;
    const users = this.getUsers();
    const idx = users.findIndex(
      (u) =>
        u.id === user.id ||
        (user.email && normalizeEmail(u.email) === normalizeEmail(user.email)) ||
        (user.phone && u.phone && normalizePhone(u.phone) === normalizePhone(user.phone))
    );
    if (idx !== -1) {
      users[idx] = user;
    } else {
      users.push(user);
    }
    this.saveUsers(users);
    this.setCurrentUser(user);
  }
}
