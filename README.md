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

## Supabase / production path

1. Create Supabase project (free) → run `supabase/schema.sql` in SQL editor
2. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` in `.env`
3. Swap `lib/db.ts` file adapter with Supabase client (tables already match `data/db.json` keys). Auth can migrate to Supabase Auth; role column maps 1:1.

## Key routes

- `/` home · `/events` + `/events/[id]` · `/workshops` · `/coding` · `/hackathons` · `/tech-talks` · `/gaming` · `/projects` · `/career` · `/ai-tools` · `/resources` · `/leaderboard` · `/calendar` · `/announcements` · `/outcomes` · `/about` · `/social-impact`
- `/dashboard` student hub · `/verify/[id]` public certificate check · `/admin` role-gated console
- APIs: `/api/auth/*` `/api/events*` `/api/registrations` `/api/attendance` `/api/certificates` `/api/content` `/api/admin` `/api/dashboard` `/api/stats` `/api/leaderboard`

## Workflows

Event: admin draft → publish → student register → attendance code → completed → feedback → certificate → analytics.
Project: student submit → pending → admin approve/reject → showcase + points.
