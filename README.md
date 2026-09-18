# TechSprint — College Student Community Platform

Premium full-stack community hub: events, workshops, hackathons, coding arena, tech talks, projects, certificates, attendance, leaderboard, admin console.

## Quick start (Windows PowerShell)

```powershell
npm install
Copy-Item .env.example .env
npm run seed
npm run dev
```

Open `http://localhost:3000`.

Demo admin: `admin@techsprint.college.edu` / `Admin@12345`
Verify demo certificate: `/verify/CERT-2026-001`

## Architecture

- Next.js 14 App Router + TypeScript + Tailwind + Framer Motion + Recharts
- Built-in JSON database (`data/db.json`, git-ignored) with identical shape to the Postgres/Supabase schema in `supabase/schema.sql`
- JWT cookie auth (`JWT_SECRET` in `.env`), bcrypt passwords, role-based guards
- Points/badges engine in `lib/gamify.ts`; in-app notifications with optional SMTP env hooks
- Real-time-feel: stats/leaderboard/registration counts always read live from DB via API routes
- **LinguaBridge** multi-language layer: English · हिन्दी · ಕನ್ನಡ, with a live language switcher, `ts_locale` cookie persistence and an offline community phrasebook translator at `/translate`

## LinguaBridge (languages & translation)

**Switch language:** the picker sits in the navbar (desktop + mobile drawer) and in the footer. The choice is saved to the `ts_locale` cookie *and* `localStorage`, so it survives reloads and wins over `NEXT_PUBLIC_DEFAULT_LOCALE`.

**How it works**

- `lib/i18n/config.ts` — locale registry (`LOCALES`), cookie/storage keys, `normalizeLocale()` (accepts `hi-IN`, `EN`, …)
- `lib/i18n/{en,hi,kn}.ts` — flat dotted-key dictionaries; English is the source of truth
- `lib/i18n/index.ts` — `translate()` with `{placeholder}` interpolation and automatic English fallback, plus `localeCoverage()`
- `components/i18n/LanguageProvider.tsx` — client context (`useI18n()`), syncs `<html lang>` / `<html dir>`
- `components/i18n/T.tsx` — `<T k="nav.events" />` lets **server** components render translations
- `components/i18n/LanguageSwitcher.tsx` — accessible picker (`variant="compact" | "full"`)

**Adding a language:** add its code to `LocaleCode` + `LOCALES` in `lib/i18n/config.ts`, copy `lib/i18n/en.ts` to `lib/i18n/<code>.ts` and translate the values, then register it in `DICTIONARIES` (`lib/i18n/index.ts`). Untranslated keys fall back to English, so a partial dictionary is safe to ship.

**Translator (`/translate`)** bridges any two supported languages through English:

- `GET /api/translate` reports which engine is active; `POST /api/translate` does the work (`{ text, source, target }`, 5000-char cap)
- With `TRANSLATE_API_URL` set it proxies to a LibreTranslate-compatible provider (15s timeout, `TRANSLATE_API_KEY` supported)
- Without a provider it uses `lib/translate.ts` — an offline phrasebook that rewrites every phrase the UI is translated into and reports honest `coverage`, leaving unrecognised text untouched
- `GET /api/i18n` lists locales + coverage; `GET /api/i18n?locale=hi` returns a whole dictionary

> Note: community-authored content (event titles, admin vision text, taglines) is *data*, not UI copy, so it is not translated by the switcher.

## Supabase / production path

1. Create Supabase project (free) → run `supabase/schema.sql` in SQL editor
2. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` in `.env`
3. Swap `lib/db.ts` file adapter with Supabase client (tables already match `data/db.json` keys). Auth can migrate to Supabase Auth; role column maps 1:1.

## Key routes

- `/` home · `/events` + `/events/[id]` · `/workshops` · `/coding` · `/hackathons` · `/tech-talks` · `/gaming` · `/projects` · `/career` · `/ai-tools` · `/resources` · `/leaderboard` · `/calendar` · `/announcements` · `/outcomes` · `/translate` · `/about` · `/social-impact`
- `/dashboard` student hub · `/verify/[id]` public certificate check · `/admin` role-gated console
- APIs: `/api/auth/*` `/api/events*` `/api/registrations` `/api/attendance` `/api/certificates` `/api/content` `/api/admin` `/api/dashboard` `/api/stats` `/api/leaderboard` `/api/i18n` `/api/translate`

## Workflows

Event: admin draft → publish → student register → attendance code → completed → feedback → certificate → analytics.
Project: student submit → pending → admin approve/reject → showcase + points.
