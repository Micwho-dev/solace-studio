# SOLACE — Gym Membership & Fitness Class Booking App

**Live URL:** https://solace-studio-alpha.vercel.app  
**GitHub Repository:** https://github.com/Micwho-dev/solace-studio  
**Studio Location:** City of Mati, Davao Oriental ([View Map](https://www.google.com/maps/@6.9351003,126.2557775,16z))  
**Operating Hours:** `Mon–Sun · 5:00 AM – 9:00 PM` (`Asia/Manila`, UTC+08:00)  
**Developer:** [Micwho-dev](https://github.com/Micwho-dev)  
**Deployment Guide:** [docs/deploy-vercel.md](docs/deploy-vercel.md)

A calm, editorial-style boutique movement studio web application (**System #9**) built with React 19, TypeScript, Tailwind CSS v4, Three.js, Framer Motion (`motion`), and Supabase (PostgreSQL 17 + Auth + Row Level Security).

---

## Tech Stack

- **Frontend:** React 19, Vite 7, TypeScript, React Router DOM, Tailwind CSS v4, Framer Motion (`motion`), Three.js (real-time 3D anatomical exercise demos), Lucide React
- **Backend / Auth / Database:** Supabase (PostgreSQL 17, Supabase Auth, Row Level Security, PL/pgSQL Triggers & `security_invoker` Views)
- **Hosting:** Vercel (SPA routing & cache headers via `vercel.json`)

---

## Key Features

- **Six Audited Exercise Tracks & 3D Anatomy Demos:** `Muscle Building`, `Yoga`, `Calisthenics`, `Pilates`, `HIIT`, and `Mobility` with Beginner / Intermediate / Advanced progressions, Women's execution variations, Long-term skill goals, warm-up/cool-down prescriptions, and interactive Three.js 3D mannequin demos (`Male / Female` figures, `Side / 3/4 / Front` camera views, and muscle activation callouts).
- **Single Source of Truth Operating Hours (`5:00 AM – 9:00 PM` Asia/Manila):** Configured in `SITE.hours` (`src/lib/siteConfig.ts`) and enforced across public Live Open/Closed badges, Admin Settings & Holiday Overrides, Timetable class slot validation, morning 9:00 PM evening-before cancellation cutoffs, Coach shift validation, and Front-Desk Check-In windows.
- **Post-Login Build Personalization:** Logged-out `"Reserve a class"` actions redirect cleanly to login/signup first; after authentication, a 3-step personalization modal recommends top classes tailored to body build, goals, experience level, and demo figure preference.
- **Role-Isolated Member Portal (`/app/*`) & 11-Module Admin Console (`/admin/*`):** Includes KPI Dashboard, Members (`₱299` Drop-In Pass, `₱899` Starter 4, `₱1,499` Studio 8, `₱2,199` Solace Unlimited), Memberships, Weekly Schedule, Bookings, Coach-Availability Gated Check-In, Coaches, Payments, Announcements, Reports, and Settings.

---

## Setup Guide

1. **Clone the repository and install dependencies:**
   ```bash
   git clone <your-repo-url>
   cd "SOLACE website"
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your Supabase project values (never put `service_role` in client files):
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
3. **Provision the database (Supabase SQL Editor):**
   - Run `supabase/schema.sql` top-to-bottom.
   - Create two demo accounts in **Authentication → Users** (`admin@solace.studio` and `member@solace.studio`).
   - Run `supabase/seed.sql` to populate plans, trainers, classes, and relative-date schedules.
   - Optionally run `supabase/rls_tests.sql` inside `BEGIN ... ROLLBACK` to verify RLS and triggers.
4. **Start the development server:**
   ```bash
   npm run dev
   ```

---

## Database & ERD Summary (3NF)

Six normalized tables in Third Normal Form (`docs/erd.dbml` for Crow's Foot export):
- `membership_plans` — Subscription tiers, PHP pricing (`₱299`–`₱2,199`), duration days, monthly class quota (`NULL` = unlimited).
- `profiles` — 1:1 extension of `auth.users` (`ON DELETE CASCADE`), role (`admin` | `user`), and `membership_plan_id` (`ON DELETE SET NULL`).
- `trainers` — Studio instructors and specialties.
- `classes` — Discipline catalog (`Muscle Building`, `Yoga`, `Calisthenics`, `Pilates`, `HIIT`, `Mobility`).
- `class_schedules` — Timed sessions linking `classes` and `trainers` (`ON DELETE RESTRICT`), capacity, and room.
- `bookings` — M:N junction (`profiles` ↔ `class_schedules`) with `UNIQUE (profile_id, class_schedule_id)` and triggers for overbooking, plan rules, and the 2-hour cancellation cutoff.
- **Views (`security_invoker = true`):** `class_availability` and `dashboard_summary`.

---

## Roles & Mock Demo Credentials

> All demo accounts and seeded members use **anonymized mock data only**.

| Role | Email | Password | Capabilities |
|---|---|---|---|
| **Admin** | `admin@solace.studio` | `SolaceAdmin2026!` | Full `/admin/*` console CRUD, Check-in coach duty & substitute assignment, studio hours & holidays, KPI dashboard |
| **Member** | `member@solace.studio` | `SolaceMember2026!` | Browse timetable, book/cancel own reservations (cutoff enforced), switch plan, edit training profile |

---

## Folder Structure

```text
SOLACE website/
├── public/
│   ├── solace-logo.png
│   └── images/builds/   # Custom Male/Female studio mannequin build portraits
├── src/
│   ├── components/
│   │   ├── admin/       # ConfirmDialog
│   │   ├── auth/        # ProtectedRoute, AdminRoute
│   │   ├── booking/     # BookingActionButton, ExerciseBoxSelector
│   │   ├── landing/     # Hero, Philosophy, TimetablePreview, ClassesIndex, Trainers, Plans, Footer + Three.js 3D exercise demos
│   │   ├── layout/      # Floating hide-on-scroll LandingHeader, AppLayout, AdminLayout
│   │   ├── personalization/ # Post-login 3-step PersonalizeModal + BuildIllustrations
│   │   └── ui/          # BrandLogo, ThemeToggle, EditorialImage, Modal, ConfirmDialog, CountUpNumber
│   ├── lib/             # siteConfig.ts, checkInRules.ts, trainingTracks.ts, bodyTypeMatching.ts, adminMockData.ts, adminStoreContext.tsx, supabase.ts, auth.tsx, hooks.ts, images.ts, types.ts
│   ├── pages/
│   │   ├── app/         # Dashboard, Timetable, MyBookings, Plans, Profile
│   │   ├── admin/       # Overview, Members, Memberships, Schedules, Bookings, CheckIn, Coaches, Payments, Announcements, Reports, Settings
│   │   ├── Landing.tsx
│   │   ├── Login.tsx
│   │   └── Signup.tsx
│   └── styles/          # tokens.css, index.css
├── supabase/            # schema.sql, seed.sql, rls_tests.sql
├── docs/                # business-rules, rls-matrix, erd.dbml, normalization, data-dictionary, test-matrix, deploy-vercel, thesis-drafts, defense-notes
├── vercel.json
└── .env.example
```

---

## Scripts

- `npm run dev` — Start local Vite dev server
- `npm run build` — Run TypeScript check (`tsc -b`) and build production bundle (`vite build`)
- `npm run preview` — Preview production build locally

---

## Image Credits & Attribution

All studio photos are centralized in `src/lib/images.ts` (`images` track map & `STUDIO_IMAGES`) as remote stock URLs (links may need replacing if an upstream host removes a photo):
- Hero studio floor scene: **Risen Wang** on Unsplash (`photo-1534438327276-14e5300c3a48`)
- Philosophy studio mat stretching: Pexels Photo `#8436427`
- Muscle Building (barbell bicep curl): **Anastase Maragos** on Unsplash (`photo-1581009146145-b5ef050c2e1e`)
- Yoga (floor flow): Pexels Photo `#36764399`
- Calisthenics (wooden gymnastic rings): Pexels Photo `#4720317`
- Pilates (wooden reformer stretch): Pexels Photo `#25596674`
- HIIT (battle ropes conditioning): Pexels Photo `#6455779`
- Mobility (mat hip/shoulder stretch): Unsplash (`photo-1599901860904-17e6ed7083a0`)
