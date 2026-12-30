# Brik

**Fixed-fee micro-bounties for Architecture & MEP.** Brik is a flat-price, instant-claim marketplace for architects, 3D modelers, and MEP/AEC specialists, with a **simulated escrow** trust layer. No bidding wars, no login wall, no payment gateway KYC — built for a 30-second end-to-end demo on Supabase Free + Vercel Free.

## What Brik is

- **Studios (Posters)** post a tightly scoped task at a flat ₹ payout and fund escrow with a test pay.
- **Specialists (Workers)** claim funded bounties instantly, do the work, and submit a deliverable link or note.
- **Studios** approve the deliverable and release the payout from simulated escrow.
- A **Demo Mode Role Switcher** in the navbar (`Studio View` ↔ `Specialist View`) lets one reviewer play both sides without creating accounts. Role and theme are stored in `localStorage`.
- No auth gate: the main feed is public. Navbar stats show live `In Escrow: ₹X` and `Paid Out: ₹Y (Simulated)`.

## Escrow state machine

```
OPEN ──(Studio: Fund Escrow / Test Pay)──▶ FUNDED
FUNDED ──(Specialist: Claim Bounty)──▶ IN_PROGRESS
IN_PROGRESS ──(Specialist: Mark Work Complete)──▶ COMPLETED
COMPLETED ──(Studio: Approve & Release ₹)──▶ PAID
```

Every transition records a timestamp (`created_at`, `funded_at`, `claimed_at`, `completed_at`, `paid_at`) shown in the 5-step progress bar and activity timeline. `supabase/schema.sql` also installs a PostgreSQL trigger that rejects invalid status jumps. `In Escrow` sums `FUNDED + IN_PROGRESS + COMPLETED` payouts; `Paid Out` sums `PAID` payouts.

## Stack

- Next.js 16 (App Router, TypeScript), Tailwind CSS v4, `lucide-react`
- `@supabase/supabase-js` with public anon key
- Zero paid services. Light/dark neutral UI with architectural grid accents.

## Local setup (2 minutes)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your Supabase URL and publishable key (Project Settings → API):
   ```bash
   cp .env.example .env.local
   ```
   > **No env vars?** The app still runs: it shows a clean setup banner and uses seeded local demo data in `localStorage` so you can test the whole flow offline.
3. Run the dev server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Database setup in Supabase

1. Create a free project at [supabase.com](https://supabase.com) (choose the closest region).
2. Open **SQL Editor → New query**.
3. Paste the entire contents of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.
   - Creates `public.bounties` with all status timestamps and a status-transition guard trigger.
   - Enables permissive demo RLS policies for the publishable/anon role (read / insert / update) and seeds 8 realistic AEC bounties across all five statuses.
   - Re-running the seed is safe (`ON CONFLICT (id) DO NOTHING`).
4. Copy **Project URL** and **Publishable key** (`sb_publishable_...`) into `.env.local` (or Vercel env vars). Keep the **Secret key** (`sb_secret_...`) server-only and out of any `NEXT_PUBLIC_*` variable.

> ⚠️ **Security note:** The demo RLS policies intentionally allow public read/insert/update so anyone with the live URL can test both roles without signing up. Tighten RLS with Supabase Auth (`auth.uid()`) and role/ownership checks before using Brik with real users or money.

## Deploy to Vercel (3 steps)

1. Push this folder to a GitHub repository.
2. In [Vercel](https://vercel.com), click **Add New → Project** and import the repo (framework auto-detects as Next.js).
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` under **Environment Variables**, then click **Deploy**. If you add `SUPABASE_SECRET_KEY` for server-only features, store it as a non-`NEXT_PUBLIC_` secret.

### Keep the Supabase free tier awake

Supabase free projects auto-pause after ~7 days of inactivity. Ping the built-in health endpoint every 3 days with a free cron service (e.g. [cron-job.org](https://cron-job.org)):

```
GET https://your-brik-domain.vercel.app/api/health
```

It runs `select count(*) from bounties` and returns `{ "ok": true, "count": 8 }`.

## 30-second demo walkthrough

1. On the feed, switch navbar to **Studio View** → click **+ Post a Bounty** (or open any `OPEN` card).
2. Click **Fund Escrow (Test Pay)** → status becomes `FUNDED`, `In Escrow` increases.
3. Switch navbar to **Specialist View** → click **Claim Bounty** → status becomes `IN_PROGRESS`.
4. Add a deliverable link/note → **Mark Work Complete** → status becomes `COMPLETED`.
5. Switch back to **Studio View** → **Approve & Release ₹…** → status becomes `PAID`, `Paid Out` increases.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start local dev server |
| `npm run build` | Production build check |
| `npm run start` | Serve production build |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint check |
