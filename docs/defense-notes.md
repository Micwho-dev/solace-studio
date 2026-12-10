# SOLACE — Thesis Defense Guide & Live Walkthrough (`System #9`)

> Prepared for the System #9 defense panel presentation. All symbol names, routes, SQL policies, prices, studio hours, and UI behaviors below match the implemented SOLACE codebase.

---

## 1. Elevator Pitch (30 Seconds)

**SOLACE Movement Studio** (City of Mati, Davao Oriental) is a full-stack Gym Membership and Fitness Class Booking system built with React 19, TypeScript, Three.js, Framer Motion, and Supabase (PostgreSQL 17 + Row Level Security). It separates customer self-service (`/app/*`) from an 11-module staff management console (`/admin/*`) while enforcing realistic studio operations—**5:00 AM – 9:00 PM Asia/Manila hours**, **8–16 mat capacities**, **2-hour cancellation cutoffs**, and **coach-availability check-in gates**—both in application logic and PostgreSQL database triggers.

---

## 2. Five-Minute Live Defense Walkthrough Script

1. **Public Landing Page (`/`) — Calm Editorial UX & Discipline Tracks:**
   - Show the floating hide-on-scroll header (`LandingHeader.tsx`), Hero section (`Move at your own pace.`), terracotta stats count-up (`5+ coaches`, `6 tracks`, `8–16 studio caps`), and Hero track jump chips.
   - Expand the Philosophy accordion (`01 Unhurried Tempo`, `02 Small Rooms, Real Attention`, `03 Consistency Over Intensity`).
   - Swipe/scroll the 6 photo track cards (`Muscle Building`, `Yoga`, `Calisthenics`, `Pilates`, `HIIT`, `Mobility`) and open an audited exercise row (e.g., `Goblet Squat` or `Calisthenics -> Advanced -> L-Sit`):
     - Show the **real-time Three.js 3D anatomy mannequin** (`Side / 3/4 / Front` POV, Pause/Play, speed toggle, Form check mistake toggle, and **`Male / Female` body toggle** + `"Women's execution"` tab).
     - Point out **Long-term skill goals** under Calisthenics (separating `Straddle Planche` / `Full Front Lever` / `Muscle-Up` / `One-Arm Push-Up` from standard workouts).
   - Scroll to the Location card (`City of Mati, Davao Oriental`, live `Open now / Opens at 5:00 AM` status in `Asia/Manila`, `Mon–Sun · 5:00 AM – 9:00 PM`, **Get directions**), the `"Step onto the mat."` closing CTA band, and the `Micwho-dev` GitHub link.

2. **Member Flow (`/login` -> Onboarding -> `/app/timetable`):**
   - Demonstrate clicking `"Reserve a class"` while logged out -> redirects cleanly to `/login` / `/signup` preserving intended route (`redirectAfterLogin`).
   - Sign in as `member@solace.studio` -> show the post-login **"Personalize your training"** 3-step modal (`Lean / Athletic / Solid Build` + `Not sure / Mixed` quiz, training goals, Male/Female figure preference) recommending the top 3 matching classes. *(Point out zero diet/calorie/medical claims; directs nutrition/health questions to a qualified professional.)*
   - Visit `/app/timetable`: filter by day/discipline and show Philippine Peso (`PHP`) plans (`₱299`, `₱899`, `₱1,499`, `₱2,199`) plus optimistic seat decrement and cancellation cutoff messages.

3. **Admin Console (`/admin/*` — Role Isolation & Front-Desk Rules):**
   - Try visiting `/admin` while signed in as a member -> immediately redirected to `/app` with staff-only toast.
   - Sign in as Studio Admin (`admin@solace.studio`) -> routed automatically to `/admin` with `ADMIN CONSOLE` badge and 11-module sidebar (`Dashboard`, `Members`, `Memberships`, `Schedule`, `Bookings`, `Check-in`, `Coaches`, `Payments`, `Announcements`, `Reports`, `Settings`).
   - Open **`/admin/checkin`** (Front-Desk Check-In):
     - Show **Quick Member Lookup**: `Frozen membership` and `Membership not activated` (`Danica Mendoza`) block check-in with inline **Activate** action.
     - Show **Today's Class Roster**: toggle **`Coach on duty`** OFF -> check-in pauses (`Check-in paused: no coach available for this class`); switch to an on-leave coach session -> click **`Assign substitute coach`** (filtered only to qualified, free coaches for that discipline & time) -> roster unlocks immediately!
   - Open **`/admin/settings`** & **`/admin/schedules`**:
     - Show **`SITE.hours` (`05:00 – 21:00 Asia/Manila`)** and demonstrate changing opening time to `09:00`: conflicting `07:00 AM` classes are flagged immediately without auto-deleting data.

---

## 3. Top Panel Questions & Direct Answers

1. **Q: Why keep business rules in PostgreSQL triggers if the React UI already validates bookings and check-ins?**  
   *A:* Client UI state can be bypassed from DevTools or direct REST calls. In SOLACE (`supabase/schema.sql`), **RLS policies** + **`BEFORE INSERT/UPDATE/DELETE` triggers** guarantee at the database engine level that no user can overbook a class, double-book a slot, bypass plan expiry/quotas, cancel inside 2 hours, or promote their own `role` to `'admin'`.

2. **Q: How did you achieve Third Normal Form (3NF) without redundant columns?**  
   *A:* Every table (`membership_plans`, `profiles`, `trainers`, `classes`, `class_schedules`, `bookings`) depends solely on its primary key (`docs/normalization.md`). Derived attributes—such as `expires_on` (`membership_started_on + duration_days`), `spots_left` (`capacity - COUNT(active bookings)`), and revenue sums—are computed dynamically via `class_availability` and `dashboard_summary` SQL views rather than stored as redundant columns.

3. **Q: Why are Coach Availability and Studio Hours (`5:00 AM – 9:00 PM` Manila) centralized in pure helper modules?**  
   *A:* `src/lib/siteConfig.ts` (`SITE.hours`, Manila `Intl.DateTimeFormat`) and `src/lib/checkInRules.ts` (`evaluateCoachAvailability`, `evaluateMemberCheckIn`) act as a single source of truth shared across Public Footer/Hero, Admin Settings, Schedules, Coaches, Timetable booking cutoffs, and Front-Desk Check-In, eliminating conflicting duplicated time checks.

4. **Q: How does the system handle cancellation rules for a 5:00 AM morning class?**  
   *A:* A standard 2-hour cutoff before `5:00 AM` would land at `3:00 AM` while the studio is closed. `getCancellationCutoffInfo` in `siteConfig.ts` detects when `start - 2h` falls prior to `05:00` and clamps the free cancellation deadline to **`9:00 PM` the previous evening** (studio closing hour).

5. **Q: Why use a real-time Three.js WebGL rig instead of external video files for every exercise?**  
   *A:* A procedural articulated mannequin (`anatomyMeshBuilder.ts` + `exerciseRig3d.ts` + `ThreeStageCanvas.tsx`) works offline inside the bundle for all 40+ audited exercises across all 6 tracks, supports instant `Side / 3/4 / Front` POV orbit inspection, highlights primary (`100%`) and secondary (`40%`) loaded muscles on the mesh itself, and switches smoothly between `Male` and `Female` rigs while respecting `prefers-reduced-motion`.

6. **Q: How does SOLACE protect health/safety and avoid misleading fitness claims?**  
   *A:* Every track in `trainingTracks.ts` went through a coaching realism audit: no fat-loss guarantees or medical/diet advice (defers nutrition/health questions to qualified professionals), single named movements per row, beginner/intermediate/advanced regressions, explicit warm-ups & cool-downs, universal pain/dizziness stop warnings, and separating elite skills (e.g., `Straddle Planche`, `Muscle-Up`) into a realistic Long-Term Skill Goals box.

---

## 4. Technical Stack & Verification Summary

- **Frontend:** React 19, Vite 7, TypeScript (`tsc -b`), Tailwind CSS v4, Framer Motion (`motion`), Three.js, Lucide React.
- **Database / Auth:** Supabase Auth (`signInWithPassword`, `signUp`, Google OAuth via `signInWithOAuth`), PostgreSQL 17 with RLS, SQL Views (`security_invoker = true`), and `rls_tests.sql` rollback suite.
- **Deployment Target:** Live on Vercel (`https://solace-studio-alpha.vercel.app`, `vercel.json` SPA rewrites & asset cache headers) + Supabase Auth URL Configuration & Google OAuth provider.
- **Verification Scope:** Public access (`200 OK`), all routes, Light/Dark themes, responsive viewports (`375px` & `1280px`), 3D demos, studio hours validation (`05:00–21:00 Asia/Manila`), admin check-in workflows, and live `/login` Google OAuth redirect verified cleanly via production builds (`tsc -b && vite build` in `6.48s`) and headless Chromium checks (`0` console/network errors).
