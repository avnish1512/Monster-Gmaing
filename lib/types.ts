export type Role = 'customer' | 'admin';

export interface GamerProfile {
  id: string;
  name: string;
  avatarColor: string; // 'blue' | 'yellow' | 'red' | 'cyan' | 'purple' | 'green' | 'kids'
  isKids?: boolean;
  isPrimary?: boolean;
  created_at: string;
}

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  preferred_area?: string;
  address?: string;
  created_at: string;
  avatar_color?: string;
  profiles?: GamerProfile[];
  active_profile_id?: string;
}

export type ConsoleStatus = 'active' | 'maintenance' | 'retired';

export interface ConsoleFleet {
  id: string;
  name: string;
  serial_no: string;
  status: ConsoleStatus;
  installed_game_ids?: string[];
}

export type PlanTier = 'standard' | 'premium';

export interface Plan {
  id: string;
  tier: PlanTier;
  hours: number;
  price_inr: number;
  is_active: boolean;
  tagline?: string;
  features?: string[];
}

export interface Addon {
  id: string;
  name: string;
  price_inr: number;
  max_qty: number;
  is_active: boolean;
  description?: string;
}

export interface Game {
  id: string;
  title: string;
  slug: string;
  tier: PlanTier;
  genres: string[];
  players_min: number;
  players_max: number;
  age_rating: string;
  cover_url: string;
  is_available: boolean;
  featured?: boolean;
  is_ps_plus?: boolean; // Included in PlayStation Plus Extra / Deluxe
  description?: string;
}

export type BookingStatus =
  | 'pending_payment'
  | 'payment_submitted'
  | 'confirmed'
  | 'delivered'
  | 'returned'
  | 'completed'
  | 'cancelled'
  | 'no_show'
  | 'damage_review';

export interface BookingAddonItem {
  addon_id: string;
  qty: number;
  price_inr: number;
  name: string;
}

export interface GpsLocation {
  latitude: number;
  longitude: number;
  accuracy_meters?: number;
  maps_url: string;
}

export interface Booking {
  id: string;
  code: string;
  customer_id: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  console_id: string;
  plan_id?: string;
  plan_name: string;
  plan_tier?: PlanTier;
  plan_hours: number;
  start_at: string; // ISO string
  end_at: string;   // ISO string
  hold_start: string;
  hold_end: string;
  delivery_area: string;
  address: string;
  pincode?: string;
  gps_location?: GpsLocation;
  status: BookingStatus;
  base_price_inr: number;
  peak_surcharge_inr: number;
  addons_price_inr: number;
  delivery_fee_inr: number;
  total_inr: number;
  deposit_inr: number;
  terms_version_id: string;
  terms_accepted_at: string;
  notes?: string;
  created_at: string;
  games: Game[];
  addons: BookingAddonItem[];
  id_document_path?: string;
  session_started_at?: string; // ISO string when admin/delivery hands over console and starts session
  session_ends_at?: string;    // ISO string calculated: started_at + plan_hours + extension_hours
  extension_hours?: number;    // Additional hours added
  timer_status?: 'not_started' | 'active' | 'warning_15m' | 'ended';
  advance_inr?: number;        // ₹100 token advance paid upfront
  balance_due_inr?: number;    // Balance collected upon doorstep delivery
}

export type PaymentKind = 'rental' | 'deposit' | 'refund' | 'late_fee' | 'damage';
export type PaymentStatus = 'submitted' | 'verified' | 'rejected' | 'refunded';

export interface Payment {
  id: string;
  booking_id: string;
  booking_code: string;
  customer_name: string;
  customer_phone: string;
  kind: PaymentKind;
  amount_inr: number;
  method: 'upi_manual' | 'cash';
  utr?: string;
  proof_path?: string;
  status: PaymentStatus;
  verified_by?: string;
  verified_at?: string;
  reject_reason?: string;
  created_at: string;
}

export interface Settings {
  brand_name: string;
  tagline: string;
  contact_phone: string;
  whatsapp_number: string;
  upi_id: string;
  upi_payee_name: string;
  deposit_mode: 'with_booking' | 'at_handover';
  default_deposit_inr: number; // ₹1,000
  price_per_hour_inr: number;  // ₹200
  extra_controller_fee_inr: number; // ₹100
  city_delivery_fee_inr: number; // ₹0 (Free Delivery)
  outskirts_delivery_fee_inr: number; // ₹0 (Free Delivery)
  opening_hours_start: number; // 10:00 AM
  opening_hours_end: number;   // 8:00 PM
  buffer_minutes: number;      // 60 min
  min_hours: number;           // 3 hours minimum
  max_advance_days: number;    // 30 days
  hold_minutes: number;        // 30 min hold
  max_games_per_booking: number; // 3
  cancellation_free_hours: number; // 6
  late_fee_per_hour_inr: number; // 100
}
