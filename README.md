# Dear Future Us — 2027

> A little piece of today, saved for tomorrow.

A mobile-first collaborative digital time capsule built for private Filipino friend groups (*barkadas*) to collect resolutions, career claims, delulu manifestations, financial goals, predictions, Polaroid memories, and honest letters until New Year's Eve 2027.

## Tech Stack

- **Next.js App Router** + **TypeScript** (strict mode)
- **Tailwind CSS v4** (custom warm stationery tokens & fluid typography)
- **Motion for React** (with `prefers-reduced-motion` support)
- **React Hook Form** + **Zod**
- **Supabase** (PostgreSQL, Auth, private Storage bucket, Realtime)
- **Vitest** & **Playwright**

## Typography & Aesthetic

Inspired by warm heirloom stationery and expressive variable typography (`Fraunces` optical-size serif, `DM Sans` with `tabular-nums` stamps & bold weight contrast inspired by Allo, and `Caveat` handwritten accents):

- Parchment `#F7F1E5` · Sage `#64785A` · Forest `#384633`
- Sand `#D9BCA3` · Dusty Rose `#C58B7C` · Muted Gold `#C6A66B`

## Setup Instructions

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   Fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only — never expose to the browser)
   - `NEXT_PUBLIC_APP_URL`

3. **Run database migrations**
   Apply the SQL migrations in your Supabase SQL editor or CLI in order:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_storage_policies.sql`

4. **Enable Auth providers in Supabase**
   - Email (Magic Link / Password)
   - Google OAuth (redirect URL: `{YOUR_URL}/auth/callback`)

5. **Run locally**
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Production build
- `npm run typecheck` — Strict TypeScript check
- `npm run lint` — ESLint
- `npm run test` — Vitest unit tests
- `npm run test:e2e` — Playwright responsive tests (iPhone, iPad, Desktop)

## Privacy & Security Model

- **Separated sealed content**: Protected letter bodies live in `contribution_contents`, separated from jar metadata in `contributions`.
- **Authoritative server time**: Deadlines and reveal timestamps are enforced by PostgreSQL `now()` inside atomic RPCs and Row Level Security policies.
- **Anonymous identity stripping**: API routes remove author identities from anonymous notes for other members.
- **Private attachments**: Stored in the private `capsule-attachments` bucket with scoped RLS policies.
- **Honest disclaimer**: Application-level sealing is **not** end-to-end encryption. Do not store passwords or sensitive legal secrets inside a capsule.

## Deployment (Vercel)

1. Push the repository to GitHub and import it into Vercel.
2. Add the environment variables from `.env.example` in Vercel Project Settings.
3. Add your production domain to Supabase Auth redirect URLs.
4. Deploy.
