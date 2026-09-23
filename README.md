# 🎮 OO7 Gaming — Premium PS5 Hourly Rental Platform (Kolhapur)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Favnish1512%2FOO7-Gaming)

A full-stack, hyper-localized PlayStation 5 hourly doorstep rental web application crafted for **OO7 Gaming Kolhapur**. Built with Next.js 16 (App Router), TypeScript, Tailwind CSS, Lucide icons, and optional Supabase backend integration.

---

## 🚀 Instant Vercel Deployment

Deploying this project to Vercel takes less than 2 minutes:

1. **Push to your GitHub repository** (already set up at [github.com/avnish1512/OO7-Gaming](https://github.com/avnish1512/OO7-Gaming)).
2. Go to [vercel.com/new](https://vercel.com/new) and log in with GitHub.
3. Click **Import** next to `OO7-Gaming`.
4. (Optional) In the **Environment Variables** section, add your Supabase credentials:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `CRON_SECRET`
5. Click **Deploy**. Vercel will automatically build and publish your site with a custom `.vercel.app` URL and free SSL certificate.

> **Note**: Even without Supabase environment variables configured, the application functions in instant-preview mode using an intelligent client-side store!

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env.local` for local development:

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Optional | Your Supabase project URL (`https://xyz.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional | Your Supabase public anonymous API key |
| `CRON_SECRET` | Optional | Secret key to protect `/api/cron/release-holds` |

---

## 🗄️ Database Setup (Supabase)

To enable persistent cloud storage with Supabase:

1. Create a project at [supabase.com](https://supabase.com).
2. Go to the **SQL Editor** in your Supabase dashboard.
3. Run the schema migration script: [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql).
4. Run the seed data script to populate settings, consoles, and games: [`supabase/seed.sql`](supabase/seed.sql).
5. Copy your Project URL and Anon Key into your Vercel Project Settings under **Environment Variables**.

---

## 💻 Local Development

Run the development server locally:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

To verify production compilation before pushing:

```bash
npm run build
```

---

## ✨ Features Included

- **Hourly Booking Engine**: Interactive calendar slot selection (10 AM to 8 PM) with dynamic multi-unit PS5 availability calculation.
- **Dynamic Pricing Calculator**: Automatic ₹200/hour pricing, extra dual-sense controllers (+₹100), customizable refundable security deposit (₹1,000), and free delivery in Kolhapur.
- **UPI QR Code Payment**: Dynamic generation of UPI QR codes with payee name, exact order total, transaction reference code, and screenshot upload proof.
- **Admin Control Panel**: Real-time console fleet monitoring, game catalog management, bookings overview, payment approvals/rejections, and master business configuration settings.
- **WhatsApp Direct Integration**: Instant pre-filled WhatsApp notifications for delivery coordination and live support.
- **Bilingual Interface**: Seamless 1-click toggle between English and Marathi (मराठी) across core pages.
- **Vercel Cron Automation**: Background worker configured via `vercel.json` to automatically release expired 30-minute booking holds.
