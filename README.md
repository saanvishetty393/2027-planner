# 2027 Planner

A full-stack, interactive 2027 life planner built with **Next.js 14 (App Router)**, **Tailwind CSS**, **PostgreSQL (Prisma)**, **NextAuth.js (Google OAuth)**, and **Resend (email reminders)**.

## Features

- **Goals** — preset categories (Health, Career, Finance, Learning, Personal, Fitness), 3-month deadlines, progress %, milestones with auto-progress, completion checkboxes
- **Exercise plans** — weekly schedule by day of week with title, time, duration, type
- **Daily tasks** — all-day tasks by date with optional time, checkboxes
- **Calendar** — month, week, and day views; track exams, events & birthdays (no time-slot grid — date/month focused)
- **Attendance tracker** — university subjects with 85% threshold, low-attendance flags
- **Journal** — dated diary entries with title, mood, and free-form entry; all entries saved per user
- **Notifications** — in-app + email (Resend), reminders before and on the day
- **Monthly aesthetic themes** — colors change per month (configurable in `lib/theme.ts`)
- **Auth** — Google OAuth via NextAuth.js
- **Backend** — PostgreSQL via Prisma, with localStorage mirror for offline/instant loads
- **Responsive** — mobile + desktop

## Folder structure (key files)

```
app/
  layout.tsx           # Root layout + sidebar + navbar + theme provider
  page.tsx             # Dashboard (server component)
  goals/               # Goals page
  exercise/            # Exercise planner page
  tasks/               # Daily tasks page
  calendar/            # Calendar (month/week/day)
  attendance/          # Attendance tracker
  journal/             # Diary / journal entries
  notifications/       # Notifications + reminders
  settings/            # Settings (dark mode, theme, account)
  auth/signin/         # Google sign-in page
  api/
    auth/[...nextauth]/route.ts   # NextAuth Google OAuth
    goals/route.ts, goals/[id]/route.ts
    milestones/route.ts
    exercise/route.ts
    tasks/route.ts
    events/route.ts
    attendance/route.ts
    journal/route.ts, journal/[id]/route.ts
    notifications/route.ts
lib/
  prisma.ts            # Prisma client singleton
  auth.ts              # NextAuth options (Google provider)
  resend.ts            # Resend email client + sendReminderEmail
  theme.ts             # MONTHLY_THEMES (12 month aesthetics)
  sync.ts              # localStorage mirror helpers
  validations.ts       # Zod schemas
prisma/
  schema.prisma        # Database schema
```

## Setup

### 1. Install dependencies

```bash
cd /home/sashy/2027-planner
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (e.g. from Supabase, Neon, or local Postgres) |
| `NEXTAUTH_URL` | `http://localhost:3000` (dev) / your Vercel URL (prod) |
| `NEXTAUTH_SECRET` | Run `openssl rand -base64 32` to generate |
| `GOOGLE_CLIENT_ID` | From Google Cloud Console OAuth2 credentials |
| `GOOGLE_CLIENT_SECRET` | From Google Cloud Console |
| `RESEND_API_KEY` | From https://resend.com (for email reminders) |
| `RESEND_FROM_EMAIL` | e.g. `Planner <onboarding@resend.dev>` |

### 3. Google OAuth setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → Credentials
2. Create an OAuth 2.0 Client ID (Web application)
3. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google` (dev) and your Vercel URL + `/api/auth/callback/google` (prod)
4. Copy Client ID and Secret into `.env.local`

### 4. Database

```bash
npm run prisma:generate
npm run db:push
```

This creates the tables in your PostgreSQL database. You can also run `npm run prisma:studio` to browse the data visually.

### 5. Run locally

```bash
npm run dev
```

Open http://localhost:3000 and sign in with Google.

### 6. Deploy to Vercel

1. Push this folder to a GitHub repository
2. Import the repo in Vercel
3. Add all environment variables from `.env.local` to Vercel project settings
4. Deploy

## Customizing the monthly themes

Edit `lib/theme.ts` → `MONTHLY_THEMES`. Replace the `title` for each month (Jan–Dec) with your 12 sitcoms/movies and adjust the `colors` to match each title's aesthetic. The `ThemeProvider` applies these as CSS variables on `<html>`, so the whole app restyles automatically when the month changes.

## Notifications

- **In-app:** stored in the `Notification` table, shown on the Notifications page
- **Email:** when a notification's channel is `EMAIL`, `sendReminderEmail` uses Resend to send it. Set `RESEND_API_KEY` to enable.

## Data / offline

Every write goes to the backend API (PostgreSQL) and is mirrored to `localStorage` (`planner_v1_*`). Reads try the backend first and fall back to localStorage, so the app works offline and loads instantly.

## License

MIT — build your 2027 however you like.
