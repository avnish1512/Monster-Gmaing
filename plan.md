# PS5 Rental Website (Kolhapur): Build Plan v1

Hourly PS5 console rental, delivered to the customer. Kolhapur only.
This document is written so a developer or coding agent can build it phase by phase. Prices, hours, and fees are starting values stored in the database, not hardcoded.

---

## 0. Context block (paste at the top of every agent session)

```
PROJECT: PS5 rental website for [BRAND] (placeholder name), Kolhapur, Maharashtra, India.
BUSINESS: Customers rent a PS5 console by the hour, day, or weekend. We deliver, then collect it. Not a gaming cafe.
SITE MUST HAVE: booking calendar (booked / limited / available days), hourly plans, game selection with availability, terms and conditions, booking flow with manual UPI payment and deposit, admin dashboard.
STACK: Next.js (App Router) + TypeScript + Tailwind, Supabase (Postgres, Auth, Storage, RLS), Vercel. NO payment gateway: payments are manual UPI (QR and UPI ID), verified by the admin.
LOCALE: Asia/Kolkata timezone, INR, English with a Marathi toggle. Mobile-first; most users are on phones.
DESIGN: dark, cinematic, glassmorphism, neon accents. Do NOT use Sony or PlayStation logos or trademarked artwork. Add the line "Independent rental service, not affiliated with Sony."
RULES: Never double-book a console (enforced in the database). A booking is confirmed only after the admin verifies the UPI payment in their own UPI app or bank SMS, never from a screenshot alone. All prices and settings come from tables. No personal data in public queries.
```

---

## 1. Scope

**MVP (build first)**
- Public pages: Home, Plans and Pricing, Games, Terms, FAQ, Contact.
- Booking calendar: month view with day status, day view with time slots.
- Booking flow: plan, date and time, games, add-ons, delivery details, ID upload, accept terms, pay by UPI (QR, UPI ID, or tap-to-pay link), submit the UTR and a screenshot.
- Customer account: login, "My bookings", cancel within policy.
- Admin dashboard: bookings, payment verification queue, calendar, games, plans and prices, blocked dates, handover and return checklist.
- Confirmations by WhatsApp click-to-chat and email.

**Later (post-launch)**
- Coupons, referral codes, loyalty points, reviews, tournaments and group bookings, multiple consoles, live availability widget for Instagram bio.

**Out of scope for v1**
- Native mobile app, in-app chat, automatic ID verification, GPS tracking of consoles.

**Stopgap while building:** launch a WhatsApp Business number and a simple price card image this week to validate demand. Take bookings manually in a Google Sheet.

---

## 2. Roles and journeys

| Role | Can do |
|---|---|
| Visitor | Browse plans, games, calendar availability, terms |
| Customer | Everything above, plus create bookings, upload ID, view and cancel own bookings |
| Admin (owner) | Manage everything: bookings, consoles, games, plans, blocked dates, settings, payments |

**Customer journey:** Land, view plans, pick a date on the calendar, pick a time slot and plan, choose games, add extras, enter the delivery area and address, upload ID, read and accept terms, pay the rental and deposit by UPI using the QR or UPI ID shown, enter the UTR and upload a screenshot, wait for the owner to verify, receive a confirmation.

**Owner journey per booking:** Payment proof alert, check the payment in your UPI app or bank SMS, mark it verified, prepare the console (games installed, controllers charged), photo checklist at handover, collect at return, inspection, refund the deposit by UPI or cash, or record damage.

---

## 3. Pages and routes

```
/                       Home (hero, how it works, plans preview, featured games, FAQ teaser)
/plans                  Plans and pricing with add-ons and delivery fees
/games                  Catalogue with filters (available now, tier, genre, players)
/games/[slug]           Game detail (players, rating, tier, availability)
/book                   Booking wizard (steps 1 to 6)
/book/pay/[code]        Payment instructions (UPI QR, UPI ID, exact amount, booking code) and proof upload (UTR + screenshot)
/book/success/[code]    Confirmation page with booking code and WhatsApp button
/account                My bookings list
/account/bookings/[id]  Booking detail, cancel, upload missing documents
/terms                  Terms and conditions (versioned)
/privacy                Privacy notice
/faq                    FAQ
/contact                WhatsApp, map area, hours
/login                  Login
/admin                  Admin overview (today's deliveries and returns)
/admin/bookings         Table with filters and status changes
/admin/payments         Payment verification queue (proofs waiting, verify or reject)
/admin/calendar         Calendar with all bookings and blocked slots
/admin/consoles         Console list and status
/admin/games            Game CRUD and console install matrix
/admin/plans            Plans, prices, add-ons, delivery fees
/admin/settings         Hours, buffer time, blocked dates, peak dates, policies
/admin/customers        Customers and ID documents (restricted)
```

---

## 4. Booking rules (business logic)

| Rule | Default (editable in `settings`) |
|---|---|
| Minimum rental | 3 hours |
| Delivery window (start times allowed) | 10:00 to 20:00 |
| Buffer before and after each booking | 60 minutes (delivery, pickup, cleaning) |
| Advance booking limit | 30 days ahead |
| Same-day bookings | Allowed if start is at least 3 hours from now |
| Pending payment hold | 30 minutes to pay and submit proof, then the slot is released automatically |
| After proof is submitted | Slot stays held until the admin verifies (target: within 1 hour, 9:00 to 22:00). Admin gets an alert after 30 minutes without action |
| Service area | Kolhapur city areas plus outskirts (higher delivery fee) |
| Age | 18+ to book; under-18 players only under adult supervision |
| ID | Required at booking (photo of Aadhaar, driving licence, or college ID) |
| Deposit | ₹3,000 to ₹5,000, refundable after return inspection. Paid by UPI with the booking by default; setting `deposit_mode` can move it to handover |
| Cancellation | Free up to 6 hours before the start time. Under 6 hours: 50% of the rental fee. No-show: 100% |
| Refunds | Sent manually by UPI (or cash at pickup) and recorded in the admin dashboard |
| Late return | ₹100 per extra hour, billed against the deposit |
| Extension | Allowed if the next booking does not clash, paid at the same hourly rate |

**Booking status flow**

```
pending_payment -> payment_submitted -> confirmed -> delivered -> returned -> completed
       |                  |                 |            |            |
   (expired)     (rejected: back to     cancelled    no_show     damage_review
                  pending or cancelled)
```

---

## 5. Availability engine and calendar

**Core idea:** each booking blocks its console for `[start_at - buffer, end_at + buffer]`. A time slot is available if at least one active console is free for that whole range.

**Month view (calendar page)** shows one status per date:
- **Available (green):** many free start times.
- **Limited (amber):** 30% or fewer of the start times are free.
- **Fully booked (red):** no start times free.
- **Closed (grey):** past date, blocked date, or outside the advance window.

**Day view:** after choosing a date and plan, show start-time chips (for example 10:00, 11:00 ...). Unavailable chips are greyed and not tappable. When the plan is a 24-hour plan, the slot must fit the full duration.

**Server functions (Postgres RPC)**
- `get_month_status(month date, plan_id uuid) -> (day date, status text)`
- `get_day_slots(day date, plan_id uuid) -> (start_at timestamptz, available boolean)`
- `create_booking(...)` runs in one transaction: validate rules, pick a free console, insert the booking, insert games and add-ons, and let the exclusion constraint reject any race.

Never compute availability on the client alone. The database exclusion constraint is the final guard against double booking.

**Caching:** cache the month status for 30 to 60 seconds; always re-check inside `create_booking`.

---

## 6. Plans and pricing (seed data)

Starting values from the pricing discussion; the owner edits them in `/admin/plans`.

| Tier | 3 hrs | 6 hrs | 24 hrs |
|---|---|---|---|
| Standard | ₹450 | ₹600 | ₹700 |
| Premium | ₹600 | ₹800 | ₹900 |

- **Standard:** older, sports, fighting, racing, and co-op games. About ₹150 per hour.
- **Premium:** latest big releases plus the subscription catalogue. About ₹200 per hour.
- **Weekend plan (later):** Friday evening to Monday morning, flat price.

**Add-ons (seed):** extra controller ₹50 per booking (max 2), TV and HDMI hire ₹200 to ₹300, delivery ₹50 in city and ₹100 for outskirts such as Atigre.

**Peak surcharge:** +20% on dates listed in `peak_dates` (festival weeks, match days).

**Price calculation order:** plan price, then peak surcharge, then add-ons, then delivery fee, then total. Store every component on the booking so later price changes never alter old bookings.

---

## 7. Games catalogue

**Fields:** title, slug, tier (standard or premium), genre, players (min and max), age rating, cover image, `is_available` master switch, and which consoles have it installed.

**Availability logic**
- A game shows "Available" if `is_available = true` and it is installed on at least one console free at the chosen time.
- Customers select up to 3 games per booking (setting: `max_games_per_booking`). The owner pre-installs them.
- Premium games are locked in the picker for Standard bookings, with a small "Upgrade to Premium" hint.

**Filters:** available for my slot, tier, genre (sports, fighting, racing, action, co-op), players (1, 2, 3 to 4), age rating.

**Images and metadata:** use your own screenshots, official press-kit images with permission, or an API such as RAWG or IGDB (read their terms and add attribution where required). Do not scrape store pages.

**Starter examples (replace with what you actually own):** EA Sports FC, Tekken 8, Mortal Kombat, Gran Turismo 7, WWE 2K, God of War, Marvel's Spider-Man, It Takes Two. Start with about 8 titles and add the most requested ones.

---

## 8. Terms and conditions (draft to adapt)

> Have a local lawyer review this before launch. It is a starting draft, not legal advice.

1. **Service.** [BRAND] rents PS5 consoles with accessories for the hours booked. We are an independent service, not affiliated with Sony.
2. **Eligibility.** Renters must be 18 or older and provide valid photo ID. Minors may play only under adult supervision.
3. **Booking and payment.** Payment is made by UPI to the account shown on the booking page only. A booking is confirmed only after we verify the payment. Bookings without payment proof are released after 30 minutes. Fake or reused payment proof cancels the booking and may be reported.
4. **Deposit.** A refundable deposit is collected at booking and returned after inspection, minus any late fees, damage, or missing items.
5. **Rental period.** Time starts at the confirmed start time on delivery and ends at pickup. Late return is charged ₹100 per extra hour.
6. **Cancellation.** Free up to 6 hours before start. Later cancellations lose 50%; no-shows lose the full rental fee.
7. **Care of equipment.** Renters must use the console only as intended, keep it ventilated, away from liquids, and not open, modify, jailbreak, or repair it.
8. **Loss and damage.** The renter is responsible for loss, theft, or damage during the rental and pays repair or replacement cost as assessed.
9. **Accounts and games.** Games and accounts on the console belong to [BRAND]. Do not change account details, make purchases, sign in to personal accounts, or copy or share game data. Any purchase or change may be charged.
10. **Use.** Personal, non-commercial use only. No streaming for business, subletting, or reselling.
11. **Electricity and setup.** The renter provides a working power point and a TV or display with HDMI, unless the TV add-on was booked.
12. **Delivery.** Delivery times are estimates. Someone must be present to receive and return the console.
13. **Privacy.** We collect only the data needed to run your booking (name, phone, address, ID) under a consent notice, keep ID for a limited period after the rental, and delete it afterward. Follows India's Digital Personal Data Protection Act, 2023.
14. **Liability.** Our liability is limited to the amount paid for the booking, to the extent permitted by law.
15. **Disputes.** Governed by Indian law, with jurisdiction in Kolhapur.
16. **Changes.** We may update these terms. The version accepted at booking applies to that booking.

**Implementation:** store terms in `terms_versions`. The booking must save `terms_version_id` and `terms_accepted_at`. Show a scrollable summary with a required checkbox in the booking flow.

---

## 9. Data model (Supabase / Postgres)

```sql
create extension if not exists btree_gist;

create table settings (
  key text primary key,
  value jsonb not null       -- opening hours, buffer_minutes, min_hours, max_advance_days, hold_minutes, max_games_per_booking, refund rules, upi_id, upi_payee_name, upi_qr_path, deposit_mode ('with_booking' | 'at_handover')
);

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer','admin')),
  created_at timestamptz default now()
);

create table consoles (
  id uuid primary key default gen_random_uuid(),
  name text not null,                    -- PS5-01
  serial_no text,
  status text not null default 'active' check (status in ('active','maintenance','retired'))
);

create table plans (
  id uuid primary key default gen_random_uuid(),
  tier text not null check (tier in ('standard','premium')),
  hours int not null,
  price_inr int not null,
  is_active boolean default true,
  unique (tier, hours)
);

create table addons (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price_inr int not null,
  max_qty int default 1,
  is_active boolean default true
);

create table games (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  tier text not null check (tier in ('standard','premium')),
  genres text[] default '{}',
  players_min int default 1,
  players_max int default 2,
  age_rating text,
  cover_url text,
  is_available boolean default true
);

create table console_games (
  console_id uuid references consoles(id) on delete cascade,
  game_id uuid references games(id) on delete cascade,
  primary key (console_id, game_id)
);

create table terms_versions (
  id uuid primary key default gen_random_uuid(),
  version int not null unique,
  body_md text not null,
  published_at timestamptz default now()
);

create table peak_dates (day date primary key, surcharge_pct int not null default 20);
create table blocked_slots (
  id uuid primary key default gen_random_uuid(),
  console_id uuid references consoles(id),   -- null = all consoles
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  reason text
);

create table bookings (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,                 -- e.g. PSK-4F7Q2
  customer_id uuid not null references profiles(id),
  console_id uuid not null references consoles(id),
  plan_id uuid not null references plans(id),
  start_at timestamptz not null,
  end_at timestamptz not null,
  hold_start timestamptz not null,           -- start_at minus buffer (set by server)
  hold_end timestamptz not null,             -- end_at plus buffer (set by server)
  delivery_area text not null,
  address text not null,
  status text not null default 'pending_payment'
    check (status in ('pending_payment','payment_submitted','confirmed','delivered','returned','completed','cancelled','no_show','damage_review')),
  base_price_inr int not null,
  peak_surcharge_inr int not null default 0,
  addons_price_inr int not null default 0,
  delivery_fee_inr int not null default 0,
  total_inr int not null,
  deposit_inr int not null,
  terms_version_id uuid not null references terms_versions(id),
  terms_accepted_at timestamptz not null,
  notes text,
  created_at timestamptz default now(),
  constraint no_double_booking exclude using gist
    (console_id with =, tstzrange(hold_start, hold_end) with &&)
    where (status in ('pending_payment','payment_submitted','confirmed','delivered'))
);

create table booking_games (
  booking_id uuid references bookings(id) on delete cascade,
  game_id uuid references games(id),
  primary key (booking_id, game_id)
);

create table booking_addons (
  booking_id uuid references bookings(id) on delete cascade,
  addon_id uuid references addons(id),
  qty int not null default 1,
  price_inr int not null,
  primary key (booking_id, addon_id)
);

create table payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id),
  kind text not null check (kind in ('rental','deposit','refund','late_fee','damage')),
  amount_inr int not null,
  method text not null default 'upi_manual' check (method in ('upi_manual','cash')),
  utr text,                                  -- UPI transaction reference entered by the customer
  proof_path text,                           -- screenshot in a private bucket
  status text not null default 'submitted'
    check (status in ('submitted','verified','rejected','refunded')),
  verified_by uuid references profiles(id),
  verified_at timestamptz,
  reject_reason text,
  created_at timestamptz default now()
);
-- The same UTR must never be accepted twice
create unique index payments_utr_unique on payments (utr) where utr is not null and status in ('submitted','verified');

create table id_documents (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id),
  storage_path text not null,                -- private bucket
  delete_after timestamptz not null
);

create table inspections (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id),
  stage text not null check (stage in ('handover','return')),
  checklist jsonb,                           -- console, controllers, cables, HDMI
  photo_paths text[],
  notes text,
  created_at timestamptz default now()
);
```

**Note on multiple consoles:** `create_booking` picks the first free active console inside the transaction and stores it in `console_id`; the exclusion constraint prevents any clash.

---

## 10. Security and access rules (RLS)

- Public read: `games`, `plans`, `addons`, `terms_versions`, `peak_dates`. Public callable: `get_month_status`, `get_day_slots` (return no personal data).
- Customers: read and insert only their own `bookings`, `booking_games`, `booking_addons`, `payments`, `id_documents` (through `create_booking` and Server Actions only). No direct updates to status or prices.
- Admin: full access, checked through a `security definer` function `is_admin()`.
- ID documents: private Storage bucket, signed URLs that expire quickly, admin-only reads, automatic deletion after `delete_after` (for example 30 days after completion).
- Payments: only an admin can mark a payment `verified` (server action that checks `is_admin()`), never the customer or the browser. Customers can only submit proof (UTR and screenshot) for their own booking. Proof screenshots live in a private Storage bucket.
- Fraud check: always confirm the amount and UTR in your own UPI app or bank SMS before verifying. A screenshot alone is not proof.
- Validate every input with a schema (for example Zod) on the server. Rate-limit booking creation and login.
- Never expose the Supabase service-role key to the client.

---

## 11. Integrations

- **Payments (no gateway, manual UPI):**
  1. After the wizard, the customer lands on `/book/pay/[code]` with the exact amount, your UPI ID, a QR code, and a tap-to-pay link: `upi://pay?pa=<upi_id>&pn=<name>&am=<amount>&tn=<booking_code>&cu=INR`. The link may not open in every UPI app, so always show the QR and UPI ID too.
  2. The customer pays in their UPI app with the booking code as the note, then returns to enter the UTR and upload a screenshot. The booking moves to `payment_submitted`.
  3. You get an alert (WhatsApp and email), check the payment in your UPI app or bank SMS, and press Verify in `/admin/payments`. The booking becomes `confirmed` and the customer is notified.
  4. If the proof is wrong, press Reject with a reason. The customer can resubmit while the hold is active.
  5. Refunds (deposit, cancellations) are sent by UPI or cash and recorded as a `refund` payment.
  - Use a business or dedicated UPI account so personal and rental money stay separate. Reconcile the dashboard against your bank statement weekly.
  - A payment gateway can be added later without changing the booking model (see Phase 7).
- **Notifications:** (1) email through Resend or similar, (2) WhatsApp click-to-chat links with a pre-filled message in v1, (3) WhatsApp Business Cloud API templates later.
- **Reminders:** scheduled job (Supabase cron or Vercel cron) sends a reminder 2 hours before start, releases `pending_payment` bookings after 30 minutes, and alerts the admin about proofs not yet verified after 30 minutes.
- **Maps:** a static service-area note plus the area dropdown (Rajarampuri, Shahupuri, Laxmipuri, Tarabai Park, Kasba Bawada, Vidyanagar, Ruikar Colony, Kadamwadi, Sane Guruji Vasahat, Rankala, Atigre, Other Kolhapur). Add the pincode allow-list in `settings`; the owner confirms the exact pincodes.
- **Analytics:** Plausible or GA4; error monitoring with Sentry.

---

## 12. UI and design system

**Style:** dark cinematic, glassmorphism cards, neon glows, subtle motion. Mobile first (design at 390px wide, then scale up).

**Tokens (starting point)**
```
--bg:        #07090F
--surface:   rgba(255,255,255,0.06)   /* glass cards, blur 16px, 1px border rgba(255,255,255,0.12) */
--primary:   #2F6BFF                  /* electric blue */
--accent:    #22E5FF                  /* neon cyan */
--premium:   #B24BFF                  /* violet, for Premium tier */
--success:   #2EE59D
--warning:   #FFB020
--danger:    #FF4D6A
--text:      #EAF0FF
--muted:     #8B93A7
Fonts: Sora (headings), Inter (body)
Radius: 16px cards, 12px buttons
```

**Key components**
- Calendar month grid with colour dots and a legend (Available, Limited, Full, Closed); large tap targets; swipe between months.
- Time-slot chips with disabled state; selected chip glows.
- Plan cards with Standard and Premium toggle and a "Best value" tag on the 24-hour plan.
- Game cards with an availability badge, tier badge, and player icons; multi-select with a counter ("2 of 3 selected").
- Booking wizard with a progress stepper and a sticky mobile price summary bar at the bottom.
- Terms drawer with a required checkbox.
- Status pills for booking states; toasts for errors.

**Motion and 3D:** an optional hero with a lightly animated console visual, lazy-loaded and skipped on low-power devices and when `prefers-reduced-motion` is on. Performance budget: LCP under 2.5s on a mid-range phone on 4G.

**Language:** English and Marathi (i18n from day one, for example `next-intl`).

**Accessibility:** colour is never the only status signal (add text or icons on the calendar), visible focus states, WCAG AA contrast.

---

## 13. Tech stack and repo structure

```
Next.js 14+ (App Router) · TypeScript · Tailwind · shadcn/ui · Zod
Supabase (Postgres, Auth, Storage, RLS, cron) · Resend · Vercel · Sentry   (no payment gateway)

/app
  /(public)  page.tsx, plans, games, terms, faq, contact
  /(booking) book, book/success/[code]
  /(account) account
  /admin     bookings, calendar, consoles, games, plans, settings, customers
  /api       cron (release holds, admin reminders)
/components  calendar, slots, plan-card, game-card, wizard, ui/
/lib         supabase clients, pricing.ts, availability.ts, validators.ts, i18n
/supabase    migrations/, seed.sql, tests/
/docs        HANDOFF.md, DECISIONS.md
```

**Auth:** Google login plus email magic link for customers (phone number captured and verified by the owner via WhatsApp). Admin is a user with `role = 'admin'`.

**Pricing logic:** a single pure function `calculatePrice(input)` in `/lib/pricing.ts`, unit-tested, used by both the UI preview and the server.

---

## 14. Build phases (per-phase scope, deliverables, acceptance)

Time estimates are rough for one developer working with a coding agent.

### Phase 0: Foundation (about 1 day)
- Scope: repo, Next.js and TypeScript, Tailwind, design tokens, layout with nav and footer, Supabase project and environments, CI (lint, typecheck), Vercel preview deploys.
- Done when: a blank themed site deploys on every push; env variables documented.

### Phase 1: Data and availability engine (about 2 days)
- Scope: migrations for all tables, seed data (plans, add-ons, 8 games, 1 to 2 consoles, terms v1, settings), RLS policies, `get_month_status`, `get_day_slots`, `create_booking`, expiry job for pending holds.
- Done when: SQL tests pass for double-booking (two parallel requests, one fails), buffer handling, min hours, 24-hour plans crossing midnight, and peak dates.

### Phase 2: Public site (about 2 to 3 days)
- Scope: Home, Plans, Games (filters and detail), Terms, Privacy, FAQ, Contact; SEO (titles, descriptions, Open Graph, local business schema for Kolhapur); Marathi toggle.
- Done when: all pages are responsive at 390px, Lighthouse mobile score is 90 or higher for performance and accessibility.

### Phase 3: Calendar and booking flow (about 3 to 4 days)
- Scope: calendar component, day slots, wizard steps (plan, date and time, games, add-ons, delivery details and ID upload, terms and summary), live price preview, form validation, booking creation with a pending hold and countdown, then the payment page.
- Done when: a customer can complete a booking on a phone; unavailable slots cannot be selected; a hold expires after 30 minutes without payment proof.

### Phase 4: Accounts, manual UPI payments, notifications (about 2 to 3 days)
- Scope: login, "My bookings", payment page (QR, UPI ID, tap-to-pay link, exact amount), proof submission (UTR and screenshot upload), payment records, confirmation page, email and WhatsApp link, reminders, cancellation with refund rules (refunds recorded manually).
- Done when: submitting proof moves the booking to `payment_submitted` and keeps the slot held; an admin verify action moves it to `confirmed` and notifies the customer; unpaid holds expire after 30 minutes; a reused UTR is rejected; cancellation applies the correct fee.

### Phase 5: Admin dashboard (about 3 days)
- Scope: today's deliveries and returns, payment verification queue (view proof, verify or reject, record refunds), bookings table with status actions, admin calendar with blocking, console and game management (with install matrix), plans and prices, settings, handover and return checklists with photos, deposit refund and damage recording, CSV export.
- Done when: the owner can run the full booking lifecycle without touching the database.

### Phase 6: Polish and launch (about 2 days)
- Scope: mobile QA on real devices, accessibility pass, performance, analytics, Sentry, custom domain, backups, load test of the booking endpoint.
- Done when: launch checklist below is complete.

### Phase 7: Post-launch backlog
- Payment gateway (for example Razorpay) if manual verification becomes too slow, coupons and referrals, reviews, weekend plan, group tournaments, WhatsApp Business API templates, multi-console scheduling improvements, upsells (extra controllers, headset).

---

## 15. Testing checklist

- Two users book the same slot at the same time: exactly one succeeds.
- Buffer: a booking ending at 15:00 blocks a new start before 16:00.
- Timezone: all times display in Asia/Kolkata; stored as UTC.
- 24-hour booking that crosses midnight and month or year boundaries.
- Peak-date surcharge and add-on totals match the UI preview exactly.
- Expired pending booking releases the slot.
- Cancellation fee tiers (more than 6 hours, less than 6 hours, no-show).
- A customer cannot read another customer's booking or ID document (RLS test).
- Payment proof: the same UTR on two bookings is rejected; a customer cannot verify their own payment; a rejected proof can be resubmitted while the hold is active; `payment_submitted` bookings still block the slot.
- Admin blocked slot removes availability immediately.
- Keyboard navigation and screen reader labels on the calendar.

---

## 16. Launch checklist (business and site)

- Business name, domain, and a logo that does not use Sony or PlayStation marks.
- Business registration and tax basics checked (Shop Act and GST as applicable).
- Terms reviewed by a lawyer; privacy notice published.
- Google Business Profile ("PS5 on rent in Kolhapur"), Instagram, WhatsApp Business with a catalogue.
- Local SEO pages: "PS5 on rent Kolhapur", "PS5 hourly rent Kolhapur", plus area pages (Rajarampuri, Tarabai Park, and others).
- Photo checklist template and handover form printed or on phone.
- Test rentals with friends before public launch; collect feedback and adjust prices.
- Console care kit: spare HDMI cable, extra controller, charging cables, cleaning cloth, carry bag.

---

## 17. Assumptions and open decisions

Defaults chosen so the build can start; change them in `settings` or in the plan.

- Customers log in with Google or email; guest checkout is not in v1.
- No payment gateway: rental plus deposit paid up front by manual UPI and verified by the admin (a `deposit_mode` setting can collect the deposit at handover instead).
- Delivery only (no shop pickup) in v1; shop pickup can be added as `delivery_mode`.
- One to two consoles at launch.
- Premium games are locked for Standard bookings.
- Minimum 3 hours; 60-minute buffer.
- Brand name, logo, and domain are still open.
- Decide whether to allow customers to bring their own PS Plus accounts (default: no).

---

## 18. Handoff log template (`/docs/HANDOFF.md`)

```
## Phase X: <name>  (date, agent or developer)
Status: not started | in progress | done | blocked
Completed:
- ...
Decisions made (also copy to DECISIONS.md):
- ...
Files changed:
- ...
Open issues / risks:
- ...
Next agent should start with:
- ...
Verification run: (tests, lint, typecheck results)
```

**Definition of done for every phase:** typecheck and lint pass, tests for that phase pass, mobile screenshots at 390px checked, no secrets in the repo, handoff log updated.