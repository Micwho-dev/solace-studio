# SOLACE — Gym Membership & Fitness Class Booking App

**Live URL:** _https://your-solace-app.vercel.app (replace after Vercel deploy — see [docs/deploy-vercel.md](docs/deploy-vercel.md))_

A calm, editorial-style boutique fitness studio web application (**System #9**) built with React, TypeScript, Tailwind CSS, Framer Motion (`motion`), and Supabase (PostgreSQL + Auth + Row Level Security).

---

## Screenshots

| Desktop (`1280px+`) | Mobile (`375px`) |
|---|---|
| _[Add desktop landing/timetable screenshot here]_ | _[Add mobile timetable/bottom-bar screenshot here]_ |

---

## Tech Stack

- **Frontend:** React 19, Vite 7, TypeScript, React Router DOM, Tailwind CSS v4, Framer Motion (`motion`), Lucide React
- **Backend / Auth / Database:** Supabase (PostgreSQL 17, Supabase Auth, Row Level Security, PL/pgSQL Triggers & Views)
- **Hosting:** Vercel (SPA routing via `vercel.json`)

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
   - Run `supabase/seed.sql` to populate 5 plans, 5 trainers, 8 classes, 20 relative-date schedules, anonymized mock members, and ~15 mock bookings.
   - Optionally run `supabase/rls_tests.sql` (after replacing the 3 UUID placeholders) to verify RLS and triggers.
4. **Start the development server:**
   ```bash
   npm run dev
   ```

---

## Database & ERD Summary (3NF)

Six normalized tables in Third Normal Form (`docs/erd.dbml` for Crow's Foot export):
- `membership_plans` — Subscription tiers, PHP pricing, duration days, monthly class quota (`NULL` = unlimited).
- `profiles` — 1:1 extension of `auth.users` (`ON DELETE CASCADE`), role (`admin` | `user`), and `membership_plan_id` (`ON DELETE SET NULL`).
- `trainers` — Studio instructors and specialties.
- `classes` — Abstract class catalog (Yoga, Pilates, Strength, HIIT, Mobility).
- `class_schedules` — Timed sessions linking `classes` and `trainers` (`ON DELETE RESTRICT`), capacity, and room.
- `bookings` — M:N junction (`profiles` ↔ `class_schedules`) with `UNIQUE (profile_id, class_schedule_id)` and triggers for overbooking, plan rules, and the 2-hour cancellation cutoff.
- **Views (`security_invoker = true`):** `class_availability` and `dashboard_summary`.

---

## Roles & Mock Demo Credentials

> All demo accounts and seeded members use **anonymized mock data only**.

| Role | Email | Password | Capabilities |
|---|---|---|---|
| **Admin** | `admin@solace.studio` | `SolaceAdmin2026!` | Full CRUD on classes, schedules, trainers, plans; view/update all bookings & member plans; KPI dashboard |
| **Member** | `member@solace.studio` | `SolaceMember2026!` | Browse timetable, book/cancel own reservations (2h cutoff enforced), switch plan, edit own profile |

---

## Folder Structure

```text
SOLACE website/
├── public/solace-logo.png
├── src/
│   ├── components/
│   │   ├── auth/        # ProtectedRoute, AdminRoute
│   │   ├── booking/     # BookingActionButton (optimistic morphing button)
│   │   ├── landing/     # 7 editorial landing page sections
│   │   ├── layout/      # LandingHeader, AppLayout (desktop sidebar + mobile bottom bar)
│   │   └── ui/          # BrandLogo, ThemeToggle, EditorialImage, Modal, ConfirmDialog, CountUpNumber
│   ├── lib/             # supabase.ts, auth.tsx, theme.tsx, toast.tsx, hooks.ts, images.ts, types.ts
│   ├── pages/
│   │   ├── app/         # Dashboard, Timetable, MyBookings, Plans, Profile
│   │   ├── admin/       # Overview, Classes, Schedules, Trainers, Plans, Bookings, Members
│   │   ├── Landing.tsx
│   │   ├── Login.tsx
│   │   └── Signup.tsx
│   └── styles/          # tokens.css, index.css
├── supabase/            # schema.sql, seed.sql, rls_tests.sql
├── docs/                # business-rules, rls-matrix, erd.dbml, normalization, data-dictionary, test-matrix, deploy-vercel, thesis-drafts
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
- Hero movement scene: **Daniel Apodaca** (`@danielapodaca96`) on Unsplash (`photo-1544367567-0f2fcb009e0b`)
- Philosophy studio mat stretching: Pexels Photo `#8436427`
- Muscle Building (barbell deadlift): Pexels Photo `#5340280`
- Yoga (floor flow): Pexels Photo `#36764399`
- Calisthenics (wooden gymnastic rings): Pexels Photo `#4720317`
- Pilates (mat alignment): Pexels Photo `#25596674`
- HIIT (battle ropes conditioning): Pexels Photo `#8448833`
- Mobility (mat hip/shoulder stretch): Pexels Photo `#6455779`
