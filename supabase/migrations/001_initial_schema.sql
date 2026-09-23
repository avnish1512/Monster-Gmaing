-- PS5 Rental Website Database Migration v1
-- PostgreSQL + PostGIS/btree_gist for exclusion constraints

create extension if not exists btree_gist;

-- 1. App settings
create table if not exists settings (
  key text primary key,
  value jsonb not null
);

-- 2. User profiles
create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz default now()
);

-- 3. Consoles Fleet
create table if not exists consoles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  serial_no text unique,
  status text not null default 'active' check (status in ('active', 'maintenance', 'retired')),
  created_at timestamptz default now()
);

-- 4. Rental Plans
create table if not exists plans (
  id uuid primary key default gen_random_uuid(),
  tier text not null check (tier in ('standard', 'premium')),
  hours int not null,
  price_inr int not null,
  is_active boolean default true,
  unique (tier, hours)
);

-- 5. Add-ons
create table if not exists addons (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price_inr int not null,
  max_qty int default 1,
  is_active boolean default true
);

-- 6. Games Catalogue
create table if not exists games (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  tier text not null check (tier in ('standard', 'premium')),
  genres text[] default '{}',
  players_min int default 1,
  players_max int default 2,
  age_rating text,
  cover_url text,
  is_available boolean default true,
  created_at timestamptz default now()
);

-- 7. Games installed on specific consoles
create table if not exists console_games (
  console_id uuid references consoles(id) on delete cascade,
  game_id uuid references games(id) on delete cascade,
  primary key (console_id, game_id)
);

-- 8. Terms and conditions versions
create table if not exists terms_versions (
  id uuid primary key default gen_random_uuid(),
  version int not null unique,
  body_md text not null,
  published_at timestamptz default now()
);

-- 9. Peak dates (+20% surcharge)
create table if not exists peak_dates (
  day date primary key,
  surcharge_pct int not null default 20,
  reason text
);

-- 10. Blocked slots / Maintenance
create table if not exists blocked_slots (
  id uuid primary key default gen_random_uuid(),
  console_id uuid references consoles(id),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  reason text
);

-- 11. Bookings with double-booking prevention constraint
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  customer_id uuid references profiles(id),
  customer_name text not null,
  customer_phone text not null,
  console_id uuid not null references consoles(id),
  plan_id uuid not null references plans(id),
  start_at timestamptz not null,
  end_at timestamptz not null,
  hold_start timestamptz not null,
  hold_end timestamptz not null,
  delivery_area text not null,
  address text not null,
  status text not null default 'pending_payment'
    check (status in (
      'pending_payment',
      'payment_submitted',
      'confirmed',
      'delivered',
      'returned',
      'completed',
      'cancelled',
      'no_show',
      'damage_review'
    )),
  base_price_inr int not null,
  peak_surcharge_inr int not null default 0,
  addons_price_inr int not null default 0,
  delivery_fee_inr int not null default 0,
  total_inr int not null,
  deposit_inr int not null,
  terms_version_id uuid references terms_versions(id),
  terms_accepted_at timestamptz not null default now(),
  notes text,
  created_at timestamptz default now(),
  
  -- Core guarantee: Exclusion constraint prevents overlapping holds on the same console
  constraint no_double_booking exclude using gist (
    console_id with =,
    tstzrange(hold_start, hold_end) with &&
  ) where (status in ('pending_payment', 'payment_submitted', 'confirmed', 'delivered'))
);

-- 12. Booking Games junction
create table if not exists booking_games (
  booking_id uuid references bookings(id) on delete cascade,
  game_id uuid references games(id),
  primary key (booking_id, game_id)
);

-- 13. Booking Addons junction
create table if not exists booking_addons (
  booking_id uuid references bookings(id) on delete cascade,
  addon_id uuid references addons(id),
  qty int not null default 1,
  price_inr int not null,
  primary key (booking_id, addon_id)
);

-- 14. Payments table
create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  kind text not null check (kind in ('rental', 'deposit', 'refund', 'late_fee', 'damage')),
  amount_inr int not null,
  method text not null default 'upi_manual' check (method in ('upi_manual', 'cash')),
  utr text,
  proof_path text,
  status text not null default 'submitted'
    check (status in ('submitted', 'verified', 'rejected', 'refunded')),
  verified_by uuid references profiles(id),
  verified_at timestamptz,
  reject_reason text,
  created_at timestamptz default now()
);

-- Prevent UTR duplicate replay attacks
create unique index if not exists payments_utr_unique
  on payments (utr)
  where utr is not null and status in ('submitted', 'verified');

-- 15. Customer ID Documents (DPDP Act compliance)
create table if not exists id_documents (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  storage_path text not null,
  delete_after timestamptz not null,
  created_at timestamptz default now()
);

-- 16. Console inspections at handover & return
create table if not exists inspections (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  stage text not null check (stage in ('handover', 'return')),
  checklist jsonb,
  photo_paths text[],
  notes text,
  created_at timestamptz default now()
);

-- Row Level Security (RLS) policies
alter table profiles enable row level security;
alter table bookings enable row level security;
alter table payments enable row level security;
alter table id_documents enable row level security;
alter table games enable row level security;
alter table plans enable row level security;
alter table addons enable row level security;

-- Public read for catalog
create policy "Public catalog read games" on games for select using (true);
create policy "Public catalog read plans" on plans for select using (true);
create policy "Public catalog read addons" on addons for select using (true);

-- Admin check helper
create or replace function is_admin() returns boolean as $$
begin
  return exists (
    select 1 from profiles
    where profiles.user_id = auth.uid() and role = 'admin'
  );
end;
$$ language plpgsql security definer;
