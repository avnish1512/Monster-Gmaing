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
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.length >= 10) {
    return digits.slice(-10);
  }
  return digits;
}

export const INITIAL_USERS: CustomerUser[] = [
  {
    id: 'cust-1',
    name: 'Sourabh Patil',
    phone: '9822114455',
    email: 'sourabh@example.com',
    preferred_area: 'Rajarampuri',
    address: 'Plot 42, 4th Lane, Rajarampuri, Kolhapur',
    created_at: '2026-09-01T10:00:00.000Z',
  },
  {
    id: 'cust-2',
    name: 'Aditya Shinde',
    phone: '9890123456',
    email: 'aditya@example.com',
    preferred_area: 'Tarabai Park',
    address: 'Flat 301, Royal Enclave, Tarabai Park, Kolhapur',
    created_at: '2026-09-10T12:00:00.000Z',
  },
];

// Generate human-friendly booking code like OO7-4F7Q2
export function generateBookingCode(): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let randomPart = '';
  for (let i = 0; i < 5; i++) {
    randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `OO7-${randomPart}`;
}

// Sample seed bookings for realistic demo
const SAMPLE_BOOKINGS: Booking[] = [
  {
    id: 'b-demo-1',
    code: 'OO7-8M2Q4',
    customer_id: 'cust-1',
    customer_name: 'Sourabh Patil',
    customer_phone: '+919822114455',
    console_id: 'console-1',
    plan_id: 'hours-3',
    plan_name: '3 Hours Session',
    plan_tier: 'standard',
    plan_hours: 3,
    start_at: new Date(Date.now() - 2 * 3600000).toISOString(),
    end_at: new Date(Date.now() + 1 * 3600000).toISOString(),
    hold_start: new Date(Date.now() - 3 * 3600000).toISOString(),
    hold_end: new Date(Date.now() + 2 * 3600000).toISOString(),
    delivery_area: 'Rajarampuri',
    address: 'Plot 42, 4th Lane, Rajarampuri, Kolhapur',
    pincode: '416008',
    status: 'delivered',
    session_started_at: new Date(Date.now() - 2 * 3600000).toISOString(),
    session_ends_at: new Date(Date.now() + 1 * 3600000).toISOString(),
    extension_hours: 0,
    timer_status: 'active',
    base_price_inr: 600, // 3 * 200
    peak_surcharge_inr: 0,
    addons_price_inr: 100, // 1 extra controller
    delivery_fee_inr: 0, // Free delivery
    total_inr: 700,
    deposit_inr: 1000,
    terms_version_id: 'v1',
    terms_accepted_at: new Date(Date.now() - 4 * 3600000).toISOString(),
    created_at: new Date(Date.now() - 4 * 3600000).toISOString(),
    games: [INITIAL_GAMES[0], INITIAL_GAMES[3]],
    addons: [{ addon_id: 'addon-controller', name: 'Extra DualSense Controller', qty: 1, price_inr: 100 }],
  },
  {
    id: 'b-demo-2',
    code: 'OO7-3W9X1',
    customer_id: 'cust-2',
    customer_name: 'Rohit Kadam',
    customer_phone: '+919823007788',
    console_id: 'console-2',
    plan_id: 'hours-6',
    plan_name: '6 Hours Session',
    plan_tier: 'standard',
    plan_hours: 6,
    start_at: new Date(Date.now() + 24 * 3600000).toISOString(),
    end_at: new Date(Date.now() + 30 * 3600000).toISOString(),
    hold_start: new Date(Date.now() + 23 * 3600000).toISOString(),
    hold_end: new Date(Date.now() + 31 * 3600000).toISOString(),
    delivery_area: 'Tarabai Park',
    address: 'Flat 302, Royal Residency, Tarabai Park, Kolhapur',
    pincode: '416003',
    status: 'payment_submitted',
    base_price_inr: 1200, // 6 * 200
    peak_surcharge_inr: 0,
    addons_price_inr: 0,
    delivery_fee_inr: 0,
    total_inr: 1200,
    deposit_inr: 1000,
    terms_version_id: 'v1',
    terms_accepted_at: new Date(Date.now() - 15 * 60000).toISOString(),
    created_at: new Date(Date.now() - 15 * 60000).toISOString(),
    games: [INITIAL_GAMES[1], INITIAL_GAMES[4], INITIAL_GAMES[5]],
    addons: [],
  },
];

const SAMPLE_PAYMENTS: Payment[] = [
  {
    id: 'pay-demo-1',
    booking_id: 'b-demo-1',
    booking_code: 'OO7-8M2Q4',
    customer_name: 'Sourabh Patil',
    customer_phone: '+919822114455',
    kind: 'rental',
    amount_inr: 1700, // rental (700) + deposit (1000)
    method: 'upi_manual',
    utr: '426789123456',
    proof_path: 'https://images.unsplash.com/photo-1556742049-0a67c5574f73?w=500&auto=format&fit=crop&q=80',
    status: 'verified',
    verified_by: 'Admin',
    verified_at: new Date(Date.now() - 3.5 * 3600000).toISOString(),
    created_at: new Date(Date.now() - 4 * 3600000).toISOString(),
  },
  {
    id: 'pay-demo-2',
    booking_id: 'b-demo-2',
    booking_code: 'OO7-3W9X1',
    customer_name: 'Rohit Kadam',
    customer_phone: '+919823007788',
    kind: 'rental',
    amount_inr: 2200, // rental (1200) + deposit (1000)
    method: 'upi_manual',
    utr: '426912345678',
    proof_path: 'https://images.unsplash.com/photo-1556742049-0a67c5574f73?w=500&auto=format&fit=crop&q=80',
    status: 'submitted',
    created_at: new Date(Date.now() - 15 * 60000).toISOString(),
  },
];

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
    if (!this.isClient()) return SAMPLE_BOOKINGS;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(SAMPLE_BOOKINGS));
        return SAMPLE_BOOKINGS;
      }
      return JSON.parse(data);
    } catch {
      return SAMPLE_BOOKINGS;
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
    if (!this.isClient()) return SAMPLE_PAYMENTS;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PAYMENTS);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(SAMPLE_PAYMENTS));
        return SAMPLE_PAYMENTS;
      }
      return JSON.parse(data);
    } catch {
      return SAMPLE_PAYMENTS;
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

  // Customer Authentication & Mobile Connector
  static getUsers(): CustomerUser[] {
    if (!this.isClient()) return INITIAL_USERS;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USERS);
      return data ? JSON.parse(data) : INITIAL_USERS;
    } catch {
      return INITIAL_USERS;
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
      return data ? JSON.parse(data) : null;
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

  static findUserByPhone(phone: string): CustomerUser | undefined {
    const clean = normalizePhone(phone);
    const users = this.getUsers();
    return users.find((u) => normalizePhone(u.phone) === clean);
  }

  static registerUser(userData: {
    name: string;
    phone: string;
    email?: string;
    preferred_area?: string;
    address?: string;
  }): CustomerUser {
    const cleanPhone = normalizePhone(userData.phone);
    const users = this.getUsers();
    const existing = users.find((u) => normalizePhone(u.phone) === cleanPhone);
    if (existing) {
      // Update existing
      existing.name = userData.name.trim();
      if (userData.email) existing.email = userData.email.trim();
      if (userData.preferred_area) existing.preferred_area = userData.preferred_area;
      if (userData.address) existing.address = userData.address.trim();
      this.saveUsers(users);
      this.setCurrentUser(existing);
      return existing;
    }

    const newUser: CustomerUser = {
      id: `cust-${Date.now()}`,
      name: userData.name.trim(),
      phone: cleanPhone,
      email: userData.email?.trim(),
      preferred_area: userData.preferred_area || 'Rajarampuri',
      address: userData.address?.trim() || '',
      created_at: new Date().toISOString(),
    };

    users.unshift(newUser);
    this.saveUsers(users);
    this.setCurrentUser(newUser);
    return newUser;
  }

  static loginWithPhone(phone: string): CustomerUser | null {
    const user = this.findUserByPhone(phone);
    if (user) {
      this.setCurrentUser(user);
      return user;
    }
    return null;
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
    const idx = users.findIndex((u) => normalizePhone(u.phone) === normalizePhone(user.phone));
    if (idx !== -1) {
      users[idx] = user;
    } else {
      users.push(user);
    }
    this.saveUsers(users);
    this.setCurrentUser(user);
  }
}
