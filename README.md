# EDU PIC - SHARE KNOWLEDGE. CONNECT THE WORLD.

A worldwide education resource-sharing platform: students, teachers and contributors from every country upload, discover and download study materials, organised by each country's own education system.

**Stack:** Next.js 15 (App Router) - React 19 - TypeScript - Tailwind CSS - Framer Motion - Supabase (Postgres, Auth, Storage) - Vercel.

## Build status

| Phase | Scope | Status |
|---|---|---|
| 1 | Project architecture, config, Supabase clients, route guards | Done |
| 2 | Design system (light / dark / system), navigation, mobile bottom nav, welcome page | Done |
| 3 | Sign in, registration, email verification, Google OAuth, password reset, onboarding | Done |
| 4 | Country picker (250 countries/territories) and `/countries/[slug]` dashboards | Done |
| 5 | Database schema, indexes, Row Level Security, private storage bucket, seed data | Done |
| 6 | Cloud upload system | Next |
| 7 | Global search, resource pages, secure downloads | |
| 8 | User dashboard | |
| 9 | Admin dashboard | |
| 10 | AI education assistant | |
| 11 | Security testing (CSP, rate limiting, malware scanning) | |
| 12 | Deployment hardening | |

Navigation only lists pages that exist. Explore / Categories / Upload / Search appear in the nav as their phases land.

## What has and has not been verified

- **Verified:** all 7 SQL migrations apply cleanly to PostgreSQL 16, and `supabase/tests/rls_smoke.sh` passes 106 checks (sign-up trigger, privilege-escalation attempts, visibility rules, counters, moderation RPCs, suspension, storage policies, search). Helper logic (redirect safety, theme script, auth error mapping) is unit-tested. The TypeScript was checked against stubbed third-party types for project-internal errors.
- **Not yet verified:** `npm install`, `next build`, and the app running against a live Supabase project. The build sandbox had no package-registry access. Run the steps below; if the first build reports a type error, send it back and it will be fixed before Phase 6.

## Setup

### 1. Install

```bash
npm install
cp .env.example .env.local
```

### 2. Create a Supabase project

1. https://supabase.com/dashboard -> **New project**.
2. **Project Settings -> API**: copy the **Project URL** and the **anon / publishable key** into `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).

### 3. Create the database

Either paste each file from `supabase/migrations/` into **SQL Editor** and run them **in filename order**, or use the CLI:

```bash
npx supabase init            # once; creates supabase/config.toml, keeps the migrations
npx supabase link --project-ref YOUR-PROJECT-REF
npx supabase db push
```

This creates all tables, RLS policies, the private `resources` storage bucket, and seeds the categories, 250 countries and territories, and the education structure for Sri Lanka, India, the UK, the US and Australia. All other countries start empty and are configured by admins (Phase 9). Seeds are safe to re-run.

### 4. Configure authentication

**Authentication -> URL Configuration**
- Site URL: `http://localhost:3000` (your real domain in production)
- Redirect URLs: `http://localhost:3000/**` and `https://YOUR-DOMAIN/**`

**Authentication -> Providers -> Email**: enabled, **Confirm email = ON**.

**Authentication -> Email Templates**: paste `supabase/templates/confirm-signup.html` (Confirm signup) and `supabase/templates/reset-password.html` (Reset password). These make verification links work on any device. Without them, links only work in the browser the student registered in.

**Email delivery:** Supabase's built-in sender is limited to a few emails per hour. For real users, configure your own SMTP under **Authentication -> SMTP Settings** (Resend, SendGrid, Postmark...).

**Google sign-in (optional but recommended)**
1. https://console.cloud.google.com -> create/select a project -> **APIs & Services -> OAuth consent screen** (External) -> fill in app name and support email.
2. **Credentials -> Create credentials -> OAuth client ID -> Web application.**
   - Authorized JavaScript origins: `http://localhost:3000` and `https://YOUR-DOMAIN`
   - Authorized redirect URI: `https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback`
3. Copy the Client ID and Client secret into **Supabase -> Authentication -> Providers -> Google**, enable it, save.

### 5. Run

```bash
npm run dev      # http://localhost:3000
npm run build    # production build
```

### 6. Make yourself an admin

Register normally, then in the Supabase SQL Editor:

```sql
update public.profiles set role = 'admin' where username = 'YOUR_USERNAME';
```

(Roles can never be set from the browser - only by SQL like this, or by the audited `admin_set_user_role` RPC.)

## Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | browser + server | Canonical site URL (metadata, redirects) |
| `NEXT_PUBLIC_SUPABASE_URL` | browser + server | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | browser + server | Public key; safe to expose, protected by RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | **server only** | Bypasses RLS. Needed from Phase 6. Never prefix with `NEXT_PUBLIC_` |
| `ANTHROPIC_API_KEY` | **server only** | Phase 10 AI assistant |

On Vercel add the same variables under **Project -> Settings -> Environment Variables**.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. https://vercel.com/new -> import it (framework: Next.js, no extra settings).
3. Add the environment variables above, deploy.
4. Add your Vercel/production URL to **Supabase -> Authentication -> URL Configuration** (Site URL and Redirect URLs) and to the Google OAuth authorized origins.

## How it works

- **Countries are data, not code.** `countries`, `education_systems`, `grades`, `subjects` and `country_languages` are independent per country. Nothing from Sri Lanka's structure is applied to any other country; unconfigured countries show an honest empty state.
- **Auth:** Supabase Auth with `@supabase/ssr` cookies. `middleware.ts` refreshes sessions and guards `/onboarding`, `/dashboard`, `/upload`, `/admin`. Security decisions use `getUser()` (server-validated), never `getSession()`. `?next=` redirects are restricted to same-site paths. Registration data (country, language, level, account type) travels as sign-up metadata and is turned into a profile by a database trigger that never trusts it for privileges.
- **Remember me:** unchecked sessions end when the browser is closed.
- **Flags** are images (flagcdn.com), because emoji flags render as plain letters on Windows. Emoji are still stored in the database.
- **Security model in the database:** RLS on every table; least-privilege `GRANT`s so users cannot write counters, status, roles or scan results even on their own rows; moderation, suspension and roles go through audited `SECURITY DEFINER` RPCs; the storage bucket is private (signed URLs only, issued server-side after a permission check - Phase 7); downloads are recorded by the server only, so counts cannot be inflated from the browser.
- **Visibility:** `Country Only` = approved resources visible to signed-in members whose selected country matches; `Worldwide Public` = anyone; `Private` = owner only. New uploads are `pending` until a moderator approves (moderators/admins publish instantly).

## Project structure

```
src/middleware.ts              session refresh + route guards
src/app/(site)/                public pages with header/footer: home, /countries, /countries/[slug]
src/app/(auth)/                focused auth frame: sign-in, register, forgot/reset password, onboarding
src/app/auth/                  route handlers: callback (OAuth/PKCE), confirm (email links), continue (post-login router), sign-out (POST)
src/actions/                   server actions (select country, complete onboarding)
src/components/{ui,layout,home,auth,countries}
src/lib/                       supabase clients, data queries, validation (zod), constants, utils
supabase/migrations/           schema, functions/triggers, RLS + grants, storage, seeds
supabase/tests/                RLS smoke test (+ stand-ins for Supabase-managed schemas)
supabase/templates/            email templates
scripts/                       generators for country seed, education seed, world map, icons
public/                        service worker, offline page, PWA icons
```

Regenerate seeds/assets with `npm run gen:countries`, `gen:education`, `gen:map`, `gen:icons`.

## Running the database tests

```bash
# against a scratch Postgres (never your real project):
psql -d scratch -f supabase/tests/stubs.sql          # stand-ins for auth/storage/roles
for f in supabase/migrations/*.sql; do psql -d scratch -f "$f"; done
PSQL="psql -d scratch" bash supabase/tests/rls_smoke.sh
```

## Notes for future migrations

Supabase grants new tables and functions to `anon` / `authenticated` by default. The RLS migration revokes that and grants only what is needed; **new migrations must add their own explicit `GRANT`s and RLS policies**.
