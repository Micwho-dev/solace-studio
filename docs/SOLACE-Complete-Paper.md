# SOLACE: A Full-Stack Gym Membership, Class Scheduling, and 3D Exercise Guidance Platform Using React, Three.js, and Supabase PostgreSQL

> **Document Status:** `[DRAFT — Complete Consolidated Manuscript]`  
> **Formatting Guide:** Copy into Microsoft Word or Google Docs formatted to **A4**, **Times New Roman 12 pt**, **1.5 line spacing**, **1.5-inch left margin** and **1.0-inch top/right/bottom margins**. Review and personalize all `[DRAFT]` narrative text in your own voice, replace bracketed school placeholders, insert the images from `docs/screenshots/`, and verify Appendix E before submission.

---

## Title Page `[Template]`

**SOLACE: A FULL-STACK GYM MEMBERSHIP, CLASS SCHEDULING, AND 3D EXERCISE GUIDANCE PLATFORM USING REACT, THREE.JS, AND SUPABASE POSTGRESQL**

An Undergraduate Capstone / Thesis Manuscript  
Presented to the Faculty of the `[Name of Department / College]`  
`[Name of Institution]`  

In Partial Fulfillment of the Requirements for the Degree  
`[Bachelor of Science in Information Technology / Computer Science]`  

**Author / Developer:** Noel Mico Regulada (`Micwho-dev`)  
**Adviser:** `[Name of Thesis Adviser]`  
**Date:** December 2026  

- **Live Production System:** `https://solace-studio-alpha.vercel.app`  
- **Source Repository:** `https://github.com/Micwho-dev/solace-studio`  
- **Studio Domain & Operating Hours:** SOLACE Movement Studio · City of Mati, Davao Oriental · `Mon–Sun · 5:00 AM – 9:00 PM` (`Asia/Manila`, UTC+08:00)

---

## Abstract `[DRAFT]`

Small-group movement and fitness studios frequently struggle with seat overbooking, manual verification of expired or unactivated memberships, inconsistent class scheduling cutoffs, and front-desk check-ins executed without validating coach availability. **SOLACE (`System #9`)** is a full-stack Gym Membership, Class Scheduling, and Exercise Guidance web application designed for **SOLACE Movement Studio** (City of Mati, Davao Oriental) and deployed live on Vercel backed by Supabase (PostgreSQL 17). The database schema is normalized to **Third Normal Form (3NF)** across six core tables (`membership_plans`, `profiles`, `trainers`, `classes`, `class_schedules`, and `bookings`) paired with `security_invoker = true` SQL views (`class_availability`, `dashboard_summary`) so derived metrics such as plan expiration dates and available class seats are computed dynamically without redundant storage. Authorization and invariants are enforced through **Row Level Security (RLS)** on all CRUD operations and server-side PL/pgSQL triggers (`guard_profile_role_change`, `check_booking_capacity`, `check_booking_plan_rules`, `check_booking_cancel_cutoff`), complemented by pure TypeScript rule engines (`siteConfig.ts` and `checkInRules.ts`) enforcing `05:00–21:00 Asia/Manila` studio operating hours and coach-availability check-in gates. Authentication supports email/password credentials and Google OAuth 2.0 via Supabase Auth. On the presentation layer, the platform pairs a multi-theme public landing showcase with six audited movement disciplines (`Muscle Building`, `Yoga`, `Calisthenics`, `Pilates`, `HIIT`, `Mobility`), interactive **Three.js 3D anatomical exercise demonstrations** (`Male / Female` figures, multiple camera viewpoints, tempo cues, and muscle highlights), post-login build personalization, a member reservation portal (`/app/*`), and an isolated 11-module staff administration console (`/admin/*`). Verification across `25` system, database, security, and browser test cases (`TC-01`–`TC-25`) confirmed zero runtime console errors, clean production compilation (`tsc -b && vite build` in `6.48s`), and working live deployment at `https://solace-studio-alpha.vercel.app`.

**Keywords:** Gym Management System, Class Scheduling, PostgreSQL Row Level Security, Third Normal Form (3NF), React, TypeScript, Three.js, Google OAuth, Supabase.

---

## Table of Contents

- **Chapter 1** — Introduction
- **Chapter 2** — Review of Technical Architecture & Related Concepts
- **Chapter 3** — System Design & Methodology
- **Chapter 4** — Results, Implementation & Testing
- **Chapter 5** — Summary, Conclusions & Recommendations
- **Appendix A** — Database Normalization Proof (UNF → 1NF → 2NF → 3NF)
- **Appendix B** — Complete Data Dictionary (Tables & SQL Views)
- **Appendix C** — Row Level Security (RLS) Policy Matrix & Business Rules
- **Appendix D** — References & Photography Credits
- **Appendix E** — AI-Use Disclosure Log

---

## Chapter 1 — Introduction `[DRAFT]`

### 1.1 Background of the Study
Boutique fitness and movement studios depend on predictable class capacities, transparent membership tracking, clear booking cutoffs, and accurate front-desk verification. When studios coordinate classes manually through spreadsheets, paper sign-in sheets, or chat messages, everyday operations suffer from overbooking, expired plans slipping through, unverified attendance when instructors are unavailable, and delayed schedule updates. **SOLACE Movement Studio** (City of Mati, Davao Oriental) addresses these operational gaps by uniting a calm, editorial member platform with an 11-module staff administration console backed by PostgreSQL (`Supabase`), Row Level Security (RLS), PL/pgSQL database triggers, and interactive Three.js 3D exercise guidance.

### 1.2 Statement of the Problem
Small-group movement studios face four recurring technical and operational problems:
1. **Unenforced room capacity and duplicate bookings:** Without transactional database checks and composite uniqueness constraints, simultaneous bookings can exceed mat capacity (`8–16 mats`) or create duplicate reservations for the same user.
2. **Manual membership and quota validation:** Manually verifying whether a guest's plan is activated, unexpired, or within its monthly class limit causes billing leakage and check-in friction.
3. **Uncontrolled check-ins when instructors or studio hours conflict:** Allowing front-desk check-in without checking operating hours (`5:00 AM – 9:00 PM Asia/Manila`) or whether an active, non-leave coach is on duty risks unsafe or unstaffed classes.
4. **Weak tenant isolation and guidance gaps:** Exposing fellow members' schedules to peers or presenting unrealistic exercise descriptions without safe form progressions weakens trust and usability.

### 1.3 Objectives of the Study
The objective of this project is to design, implement, and verify **SOLACE (`System #9`)**, a full-stack Gym Membership and Fitness Class Booking System that:
1. Models core membership and booking data in **Third Normal Form (3NF)** across six relational tables (`membership_plans`, `profiles`, `trainers`, `classes`, `class_schedules`, and `bookings`).
2. Enforces strict role-based data isolation using **Supabase Row Level Security (RLS)** on every table across `SELECT`, `INSERT`, `UPDATE`, and `DELETE`.
3. Automates critical invariants—capacity caps, dynamic expiry calculation, monthly class quotas, and a 2-hour cancellation cutoff (clamped to `9:00 PM` the previous evening for early `5:00 AM` classes)—in PostgreSQL triggers and unified client rule helpers (`siteConfig.ts`, `checkInRules.ts`).
4. Supports frictionless onboarding via **Supabase Auth** (email/password and Google OAuth 2.0), interactive **3D anatomical exercise demos** (`Three.js`), post-login build-type class recommendations (`bodyTypeMatching.ts`), and an isolated `/admin/*` management console covering Dashboard KPIs, Check-In, Coaches, Schedules, Payments, and Settings.

### 1.4 Scope and Limitations
**Scope:**
- **Guest Landing Experience (`/`):** Floating hide-on-scroll header, Philosophy accordion, 6 audited exercise tracks (`Muscle Building`, `Yoga`, `Calisthenics`, `Pilates`, `HIIT`, `Mobility`) with interactive Three.js 3D `Male / Female` demos, Philippine Peso (`PHP`) plan showcase (`₱299`, `₱899`, `₱1,499`, `₱2,199`), City of Mati Location & `5:00 AM – 9:00 PM` Manila hours status card, and GitHub credit (`Micwho-dev`).
- **Member Portal (`/app/*`):** Supabase email/password and Google OAuth authentication, post-login build personalization wizard, 14-day interactive timetable with optimistic booking/cancellation, bookings history, plan switching, and profile editing.
- **Admin Console (`/admin/*`):** 11 staff modules (`Dashboard`, `Members`, `Memberships`, `Schedule`, `Bookings`, `Check-in`, `Coaches`, `Payments`, `Announcements`, `Reports`, `Settings`) with coach-availability check-in gates and studio-hours validation.

**Limitations:**
- Uses anonymized seed data (`@example.com` and demo accounts) and simulated Philippine Peso (`PHP`) transactions without a live external payment gateway webhook.
- Provides general training progressions without medical, caloric, or dietary advice; clinical or nutritional concerns explicitly defer to qualified professionals.

### 1.5 Significance of the Study
For **studio members**, SOLACE delivers real-time seat visibility, clear cancellation deadlines, accessible exercise demos with safety notes and women's anatomical adjustments, and frictionless booking. For **studio administrators**, it replaces error-prone manual rosters with strict check-in rules tied to coach duty status and operating hours. Academically, it demonstrates defense-in-depth engineering where responsive UI validation works alongside PostgreSQL RLS and triggers.

### 1.6 Project Classification
**Independent Project** — Designed and built independently without an external corporate client, using anonymized mock data only.

---

## Chapter 2 — Review of Technical Architecture & Related Concepts `[DRAFT]`

### 2.1 Web Application Stack (React, TypeScript & Vite)
Modern interactive fitness platforms require instantaneous UI feedback and strict type safety across scheduling, pricing, and role states. **React 19** paired with **TypeScript** ensures compile-time verification of booking payloads, membership states, and admin mutations, while **Vite 7** compiles modular code-split production bundles (`dist/`) with fast hot-module replacement during development. **Tailwind CSS v4** and custom semantic design tokens (`src/styles/tokens.css`) maintain consistent dark/light theme parity with high AA contrast (`#1c1a17` studio stone and `#e07b5a` terracotta accents).

### 2.2 Client-Side Authentication vs. Database Enforcement (RLS)
Relying solely on frontend React route guards (`ProtectedRoute`, `AdminRoute`) is insufficient because REST endpoints can be queried directly from browser DevTools. **Supabase Row Level Security (RLS)** evaluates authorization predicates inside PostgreSQL itself (`auth.uid() = profile_id OR public.is_admin()`). `SECURITY DEFINER` helpers (`public.is_admin()`, `public.get_my_role()`) prevent self-referential infinite recursion when querying `public.profiles`, while triggers (`guard_profile_role_change()`) block members from self-elevating `role` to `'admin'`.

### 2.3 Relational Normalization & Derived Views
Storing pre-computed expiration dates (`plan_expires_on`) or seat counts (`spots_left`) in base tables introduces update anomalies when plans renew or reservations cancel. Applying **Third Normal Form (3NF)** separates base facts across six core tables (**Appendix A**) and computes derived metrics dynamically via **`security_invoker = true`** SQL views (`class_availability` and `dashboard_summary`).

### 2.4 Federated Login with Google OAuth 2.0
To reduce friction for mobile and returning studio members, SOLACE integrates **Google OAuth 2.0** through Supabase Auth (`signInWithOAuth` with `prompt: 'select_account'`). Upon first federated login, PostgreSQL trigger `handle_new_user()` extracts the member's display name (`full_name`, `name`, or email prefix) and email to provision `public.profiles`, assigning `'admin'` solely on the server for authorized studio emails (`admin@solace.studio`, `reguladanoelmico@gmail.com`) and `'user'` for general members.

### 2.5 Real-Time Procedural 3D Exercise Visualization (`Three.js`)
Replacing external video hosts with a deterministic client-side WebGL engine (`anatomyMeshBuilder.ts`, `exerciseRig3d.ts`, `ThreeStageCanvas.tsx`) ensures all exercise demos load reliably regardless of network bandwidth, support `360°` dragging plus `Side / 3/4 / Front` viewpoints, display phase timers aligned to prescribed tempos (e.g., `3-1-1-0`), highlight primary (`100%`) and secondary (`40%`) loaded muscles directly on the mesh, and toggle cleanly between `Male` and `Female` anatomical rigs while respecting `prefers-reduced-motion`.

---

## Chapter 3 — System Design & Methodology `[DRAFT]`

### 3.1 Development Methodology
SOLACE followed an iterative **Feature-Slice & Continuous Verification** workflow:
1. **Relational Foundation:** Schema design (`supabase/schema.sql`), normalization proof (**Appendix A**), RLS policy matrix (**Appendix C**), and SQL transaction rollback verification (`supabase/rls_tests.sql`).
2. **Core Portal & UI Architecture:** Multi-theme editorial token system, member timetable booking, optimistic concurrency state, and role-isolated routing.
3. **Operational Modules & Domain Audits:** 11-page Admin Console, coach-availability Check-In gates (`checkInRules.ts`), `Asia/Manila` studio hours enforcement (`siteConfig.ts`), Google OAuth sign-in (`auth.tsx`), post-login build recommendation engine (`bodyTypeMatching.ts`), and full exercise content audit (`trainingTracks.ts`).
4. **Verification Gate:** Every milestone was validated via strict `tsc -b && vite build` compilation and headless Chromium testing at both mobile (`375px`) and desktop (`1280px`) viewports.

### 3.2 System Architecture & Role Routing
Unauthenticated users browse `/` (`/login` and `/signup` for access). On authentication via `AuthContext` (`src/lib/auth.tsx`), users are partitioned strictly:
- `role === 'user'` → Member Portal (`/app/*`: Overview, Timetable, My Bookings, Plans, Profile) plus post-login build personalization when `onboardingComplete === false`.
- `role === 'admin'` → Isolated Admin Console (`/admin/*`), automatically bypassing member onboarding while retaining a read-only **"View as member"** preview mode.

### 3.3 Entity-Relationship Architecture (`erd.dbml`)
Core data spans six tables with enforced foreign keys:
- `membership_plans (1) ──< (M) profiles` (`ON DELETE SET NULL`)
- `profiles (1) ──< (M) bookings` (`ON DELETE CASCADE`)
- `classes (1) ──< (M) class_schedules` (`ON DELETE RESTRICT`)
- `trainers (1) ──< (M) class_schedules` (`ON DELETE RESTRICT`)
- `class_schedules (1) ──< (M) bookings` (`ON DELETE CASCADE`, `UNIQUE(profile_id, class_schedule_id)`)

### 3.4 Single-Source-of-Truth Domain Logic (`siteConfig.ts` & `checkInRules.ts`)
Operational rules reside in pure, reusable TypeScript modules:
- **`src/lib/siteConfig.ts`:** Computes `Asia/Manila` (`UTC+08:00`) wall-clock time via `Intl.DateTimeFormat`, verifies open/closed status (`SITE.hours`: `05:00–21:00`), validates scheduled class boundaries `[05:00, 21:00]` (permitting `05:00` starts and exact `21:00` endings), and clamps morning 2-hour cancellation deadlines to `9:00 PM` the previous evening.
- **`src/lib/checkInRules.ts`:** Enforces front-desk check-in eligibility (`evaluateCoachAvailability` + `evaluateMemberCheckIn`), requiring an open studio, an active non-leave non-overlapping `on_duty` coach within `-30m` to `+15m` of class start (never before `05:00 AM`), an `Active` membership, remaining credits, and an un-checked `'Booked'` reservation.

### 3.5 Authentication & Role-Based Access Control (RBAC)
User authentication is handled by **Supabase Auth** (`signInWithPassword`, `signUp`, and `signInWithOAuth` for Google). On signup or first Google sign-in, `handle_new_user()` creates the `public.profiles` row, while `loadProfileWithRetry` in `src/lib/auth.tsx` includes a non-privileged self-healing fallback insert (`role: 'user'`) and strips trailing OAuth `#` artifacts. UI guards (`ProtectedRoute`, `AdminRoute`) enforce route separation alongside PostgreSQL RLS policies and `guard_profile_role_change()`.

### 3.6 Admin CRUD & Operational Modules
Staff administrators operate an isolated `/admin/*` console covering 11 modules: **Dashboard**, **Members**, **Memberships**, **Schedule** (validated within `05:00–21:00` Manila time), **Bookings**, **Check-in** (coach-duty toggle, substitute coach assignment filtered by qualification and free time slot, and cancelled-class member notification/transfer), **Coaches**, **Payments**, **Announcements**, **Reports**, and **Settings** (editable hours & holiday closures). Every create/edit uses accessible modals, and destructive actions (`cancel`, `delete`, `refund`, `deactivate`) require confirmation via `ConfirmDialog`.

### 3.7 Search, Filtering & Dashboards
The member timetable (`/app/timetable`) pairs a horizontal snap 14-day picker with debounced (`280ms`) Supabase-backed keyword search and discipline, level, and trainer filters querying `class_availability`. Reservations use optimistic updates with trigger rollback handling. Both Member Dashboard (`/app`) and Admin Dashboard (`/admin`) render animated `CountUpNumber` KPI cards.

---

## Chapter 4 — Results, Implementation & Testing `[DRAFT]`

### 4.1 Deployment & Environment Configuration (`Table 4.1`)
SOLACE is deployed in production on **Vercel** (`https://solace-studio-alpha.vercel.app`) connected to **GitHub** (`Micwho-dev/solace-studio`) with SPA route rewrites (`vercel.json`) and long-lived immutable caching on compiled assets.

| Variable Name | Scope | Purpose | Secret? | Example / Placeholder |
|---|---|---|---|---|
| `VITE_SUPABASE_URL` | Client (`Vite` / Vercel) | Base URL of the project's Supabase API & Auth gateway | No (public endpoint) | `https://your-project-ref.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Client (`Vite` / Vercel) | Public `anon` key used by `@supabase/supabase-js`; access governed by RLS | No (public client key) | `eyJ...your-anon-key` |

> **Security Note:** The Supabase `service_role` key is **never** stored, referenced, or bundled anywhere in the frontend codebase or `.env.local`.

### 4.2 Summary of Verified Test Results (`Table 4.2`)
Production compilation (`tsc -b && vite build`) completed cleanly in `6.48s`. Live smoke and end-to-end verification on `https://solace-studio-alpha.vercel.app` and local `Vite` across desktop (`1280×800`) and mobile (`375×812`) viewports yielded zero uncaught runtime, network, or WebGL console errors across all 25 test cases below.

| Test ID | Module / Area | Test Case Description | Input / Action | Expected Result | Verification Ref | Status |
|---|---|---|---|---|---|---|
| `TC-01` | Auth & Routing | Unauthenticated guest accesses protected route | Navigate to `/app` or `/app/timetable` without session | Redirects immediately to `/login` preserving redirect target | UI (`ProtectedRoute`) | Pass |
| `TC-02` | RLS (`bookings`) | Member A attempts to read Member B's bookings | `SELECT * FROM bookings WHERE profile_id = <member-b>` as Member A | `0` rows returned (`bookings_select_own_or_admin`) | `supabase/rls_tests.sql` | Pass |
| `TC-03` | RLS (`bookings`) | Member A attempts to insert booking for Member B | `INSERT INTO bookings (profile_id, ...)` with Member B's UUID as Member A | Rejected with `insufficient_privilege` RLS error | `supabase/rls_tests.sql` | Pass |
| `TC-04` | RLS & Trigger (`profiles`) | Member attempts to escalate own `role` to `'admin'` | `UPDATE profiles SET role = 'admin' WHERE id = auth.uid()` | Rejected by `guard_profile_role_change()` trigger & RLS `WITH CHECK` | `supabase/rls_tests.sql` | Pass |
| `TC-05` | RLS (Catalog tables) | Member attempts INSERT/UPDATE/DELETE on catalog tables | DML on `classes`, `trainers`, `class_schedules`, `membership_plans` as Member A | Blocked (`insufficient_privilege` / `0` rows affected) | `supabase/rls_tests.sql` | Pass |
| `TC-06` | RLS (Admin access) | Admin reads all member profiles and bookings | `SELECT` on `profiles` and `bookings` as Admin | Returns all rows across members (`is_admin() = true`) | `supabase/rls_tests.sql` | Pass |
| `TC-07` | Trigger (Capacity) | Overbooking a full class schedule | Insert booking when confirmed count equals `capacity` | Rejected: `"This class is full (1 of 1 spots taken)."` | `supabase/rls_tests.sql` | Pass |
| `TC-08` | Constraint (Uniqueness) | Duplicate booking for same member & schedule | Insert a second booking row with identical `(profile_id, class_schedule_id)` | Rejected by `bookings_profile_schedule_unique` (`unique_violation`) | `supabase/rls_tests.sql` | Pass |
| `TC-09` | Trigger (Plan rules) | Member with no plan attempts to book | Insert booking when `membership_plan_id IS NULL` | Rejected: `"You need an active membership plan before booking a class."` | `supabase/rls_tests.sql` | Pass |
| `TC-10` | Trigger (Plan expiry) | Member with expired plan attempts to book | Insert booking when `membership_started_on + duration_days < class date` | Rejected: `"Your plan has expired. Please renew to book."` | `supabase/rls_tests.sql` | Pass |
| `TC-11` | Trigger (Monthly quota) | Member exceeds monthly class limit | Insert 2nd booking in same month on 1-class `Drop-In Pass` | Rejected: `"You have used all 1 classes in your Drop-In Pass plan this month."` | `supabase/rls_tests.sql` | Pass |
| `TC-12` | Trigger (2h cutoff) | Cancel inside 2-hour window (Member vs Admin) | `UPDATE bookings SET status = 'cancelled'` at `starts_at = now() + 1h` | Rejected for member (`"Cancellations close 2 hours before class."`); allowed for admin | `supabase/rls_tests.sql` | Pass |
| `TC-13` | Trigger (Schedule status) | Member attempts to book a cancelled schedule | Insert booking for schedule with `status = 'cancelled'` | Rejected: `"This class session is cancelled and cannot be booked."` | `supabase/rls_tests.sql` | Pass |
| `TC-14` | RBAC UI Guard | Member visits `/admin` and admin visits `/app` | Cross-role URL navigation between `/admin/*` and `/app/*` | Member redirected to `/app` with staff-only toast; admin isolated in `/admin` (with preview banner when using View as member) | UI (`AdminRoute` / `ProtectedRoute`) | Pass |
| `TC-15` | Admin Console CRUD | Admin manages Members, Plans, Schedules, Check-in, Coaches, Payments, Announcements | Create/edit class, toggle coach duty, assign substitute, confirm destructive dialogs | State updates cleanly; `ConfirmDialog` guards cancel/refund/deactivate actions | UI (`/admin/*`) | Pass |
| `TC-16` | Search & Filter | Debounced keyword search & multi-filter timetable | Type `"Flow"`, filter by discipline/level/trainer/day in `/app/timetable` | Queries `class_availability` cleanly and enforces 2h / evening-before cancellation cutoffs | UI (`/app/timetable`) | Pass |
| `TC-17` | Responsiveness | Zero horizontal overflow & clean layouts across breakpoints | Test `/`, `/app/timetable`, and `/admin/checkin` at `375px` and `1280px` viewports | `scrollWidth <= clientWidth`, swipeable tracks & mobile nav drawer / bottom bar work cleanly | UI (`375px` / `1280px`) | Pass |
| `TC-18` | Theme & Accessibility | Light/Dark theme persistence & reduced motion compliance | Toggle Light/Dark mode, reload page, test keyboard Tab/Enter/Space & `prefers-reduced-motion` | Theme persists without load flash; zero yellow tokens; focus rings visible | UI (`index.html` + `theme.tsx`) | Pass |
| `TC-19` | Studio Hours (`Asia/Manila`) | Schedules, coach shifts, and settings enforce `5:00 AM – 9:00 PM` | Inspect valid slots in `/admin/schedules`, change opening hour to `09:00` in `/admin/settings` | Only `5:00 AM – 8:00 PM` (for 60m) slots offered; conflicting `07:00 AM` classes flagged immediately | UI (`siteConfig.ts` + `Settings.tsx` + `Schedules.tsx`) | Pass |
| `TC-20` | Check-In Coach Gate | Attempt check-in when coach is off-duty, on leave, or unassigned | Toggle `"Coach on duty"` OFF or select on-leave class in `/admin/checkin` | Check-in buttons lock, `"Check-in paused: no coach available"` banner appears; **Assign substitute coach** unlocks roster | UI (`checkInRules.ts` + `CheckIn.tsx`) | Pass |
| `TC-21` | Check-In Membership Gate | Check-in lookup blocks `Frozen`, `Expired`, and `Not activated` accounts | Inspect Andrei (`Frozen`) & Danica (`Not activated`) in Quick Member Lookup | Buttons disabled with exact inline reasons (`Frozen membership`, `Membership not activated`); clicking `Activate` unlocks active booking check-in | UI (`checkInRules.ts` + `CheckIn.tsx`) | Pass |
| `TC-22` | Post-Login Personalization | Body-type modal stays hidden for guests and triggers after first login | Click `Reserve a class` logged out -> log in -> complete Step 1–3 with Male/Female toggle | Logged-out click redirects to login with saved intent; post-login wizard recommends top 3 classes cleanly | UI (`PersonalizeModal.tsx` + `bodyTypeMatching.ts`) | Pass |
| `TC-23` | 3D Exercise Demos | Real-time Three.js anatomy demos match audited single-named exercises | Expand `L-Sit`, `Plank`, `Goblet Squat` (`Male`/`Female`), `Sun Salutation A`, `Shoulder CARs` | Accurate rig poses (`L-Sit` horizontal legs on tall parallettes), tempo hidden on breathing/mobility/holds, 0 WebGL/console errors | UI (`exerciseRig3d.ts` + `ThreeStageCanvas.tsx`) | Pass |
| `TC-24` | Landing Visual & Map Card | Refreshed layout preserves existing copy and shows Manila hours status | Verify Hero track chips, Philosophy accordion, scrollable Track cards, Studio 8 card, Location pin card | All copy & PHP prices intact; clicking Hero chip selects track; `Open now` / `Opens at 5:00 AM` renders cleanly | UI (`Landing.tsx` + `FooterSection.tsx`) | Pass |
| `TC-25` | Google OAuth & Live Deploy | Production site loads publicly and initiates Google OAuth cleanly | Open `https://solace-studio-alpha.vercel.app/`, `/app/timetable`, and click `Continue with Google` on `/login` | Public access (`200 OK`, no Vercel SSO wall), SPA routes rewrite properly, Google OAuth redirects to Supabase `/auth/v1/authorize?provider=google` with `prompt=select_account`, and `handle_new_user()` assigns admin role for `reguladanoelmico@gmail.com` | Live Vercel (`dpl_4r4DtBiYupf59xXe7T8HriB3ddcz`) + `auth.tsx` + `schema.sql` | Pass (redirect verified; live Gmail completion user-verified) |

### 4.3 Visual System Documentation (Figures 4.1–4.5)
- **Figure 4.1:** Public Landing Page (`/` — `docs/screenshots/landing-hero-live.png`) — Hero (`Move at your own pace.`), `5+ expert coaches` badge, discipline jump chips, and live deployment on Vercel.
- **Figure 4.2:** Sign-In Page with Google OAuth (`/login` — `docs/screenshots/login-google-oauth.png`) — `Continue with Google`, email/password authentication, and demo quick-fill accounts.
- **Figure 4.3:** Interactive Discipline Cards & Three.js 3D Exercise Anatomy Demo (`docs/screenshots/tracks-mobility-3d.png`) — Dual viewpoints, active terracotta muscle highlights, and coached execution cues.
- **Figure 4.4:** Admin Front-Desk Check-In (`/admin/checkin` — `docs/screenshots/admin-checkin.png`) — Quick Member Lookup inline eligibility messages and Coach-On-Duty Roster gate.
- **Figure 4.5:** Admin Studio Schedule (`/admin/schedules` — `docs/screenshots/admin-schedule-hours.png`) — Weekly session timetable constrained to `5:00 AM – 9:00 PM Asia/Manila`.

---

## Chapter 5 — Summary, Conclusions & Recommendations `[DRAFT]`

### 5.1 Summary of Findings
SOLACE successfully demonstrates that a small movement studio can combine an editorial, welcoming member experience with strict operational reliability. By modeling six 3NF tables protected by Row Level Security, reinforcing booking rules through PostgreSQL triggers, supporting federated Google OAuth sign-in, and enforcing real-world constraints (`05:00–21:00 Asia/Manila` operating hours, coach duty/leave checks, and membership activation status) in pure TypeScript rule engines, the system prevents overbooking, unstaffed sessions, and unauthorized role escalation.

### 5.2 Conclusions
1. **Defense-in-Depth Integrity:** Pairing client-side optimistic UX guards with database-level RLS and PL/pgSQL triggers guarantees zero booking or role bypasses.
2. **Operational Consistency:** Centralizing time zones (`Asia/Manila`), studio hours, and check-in gates in `siteConfig.ts` and `checkInRules.ts` eliminates discrepancies across landing UI, member booking, and front-desk check-in.
3. **Accessible Coaching Guidance:** Interactive Three.js 3D anatomy demonstrations paired with audited, progressive exercise prescriptions improve form clarity without external video dependencies.

### 5.3 Recommendations for Future Enhancements
1. **Live Payment Integration:** Connect PayMongo or Stripe webhooks for automated Philippine Peso (`PHP`) plan activation upon payment settlement.
2. **Automated Email / SMS Reminders:** Trigger transactional reminders 2 hours prior to class start (or prior evening for `5:00 AM` classes) via Supabase Edge Functions.
3. **QR Member Pass Check-In:** Generate member QR passes linked directly into `/admin/checkin` for one-tap front-desk mat confirmation.

---

## Appendix A — Database Normalization Proof (UNF → 1NF → 2NF → 3NF)

1. **Unnormalized Form (UNF):** Single studio spreadsheet `StudioSheet(member_id, member_name, member_email, member_phone, plan_name, plan_price, plan_duration_days, plan_monthly_limit, plan_started_on, plan_expires_on, booked_classes_list)` suffers from repeating groups, insertion/update/deletion anomalies, and stored derived expiry (`plan_expires_on`).
2. **First Normal Form (1NF):** Flatten repeating `booked_classes_list` into atomic columns (`BookingFlat`) with unique primary key `booking_id` and candidate key `(member_id, schedule_id)`, removing derived `plan_expires_on` and `spots_left`.
3. **Second Normal Form (2NF):** Eliminate partial dependencies on `(member_id, schedule_id)` by splitting `MemberWithPlan`, `ScheduleWithClassAndTrainer`, and the M:N junction `bookings(id, profile_id, class_schedule_id, status, booked_at)`.
4. **Third Normal Form (3NF):** Remove transitive dependencies (`membership_plan_id → plan details`, `class_id → class details`, `trainer_id → trainer details`) into six normalized tables:
   - `membership_plans(id, name, price_php, duration_days, monthly_class_limit, description, is_active, created_at)`
   - `profiles(id, full_name, email, phone, role, membership_plan_id, membership_started_on, preferred_category, created_at)`
   - `trainers(id, full_name, specialty, bio, is_active, created_at)`
   - `classes(id, title, category, description, level, duration_minutes)`
   - `class_schedules(id, class_id, trainer_id, starts_at, capacity, room, status)`
   - `bookings(id, profile_id, class_schedule_id, status, booked_at)`

---

## Appendix B — Complete Data Dictionary (`public` Schema)

### B.1 `membership_plans`
| Column | Data Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier for the membership plan |
| `name` | `TEXT` | `NOT NULL`, `UNIQUE`, `CHECK` | Display name of the plan (e.g., `Studio 8`) |
| `price_php` | `NUMERIC(10,2)` | `NOT NULL`, `CHECK (price_php >= 0)` | Plan price in Philippine Pesos (PHP) |
| `duration_days` | `INT` | `NOT NULL`, `CHECK (duration_days > 0)` | Validity length in days from `membership_started_on` |
| `monthly_class_limit` | `INT` | `NULLABLE`, `CHECK (> 0)` | Max bookings per calendar month (`NULL` = unlimited) |
| `description` | `TEXT` | `NOT NULL`, `DEFAULT ''` | Editorial summary of plan benefits |
| `is_active` | `BOOLEAN` | `NOT NULL`, `DEFAULT true` | Whether the plan is currently offered |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT now()` | Plan creation timestamp |

### B.2 `profiles`
| Column | Data Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY`, `FK -> auth.users(id) ON DELETE CASCADE` | Matches Supabase Auth user UUID |
| `full_name` | `TEXT` | `NOT NULL`, `CHECK` | Member or admin display name |
| `email` | `TEXT` | `NOT NULL`, `UNIQUE`, `CHECK` | Account email address |
| `phone` | `TEXT` | `NULLABLE` | Optional contact phone number |
| `role` | `TEXT` | `NOT NULL`, `DEFAULT 'user'`, `CHECK ('admin','user')` | Authorization role |
| `membership_plan_id` | `UUID` | `NULLABLE`, `FK -> membership_plans(id) ON DELETE SET NULL` | Selected membership plan |
| `membership_started_on` | `DATE` | `NULLABLE` | Start date used to compute plan expiry dynamically |
| `preferred_category` | `TEXT` | `NULLABLE`, `CHECK` | Member's selected primary exercise track |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT now()` | Profile creation timestamp |

### B.3 `trainers`
| Column | Data Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier for the trainer |
| `full_name` | `TEXT` | `NOT NULL`, `CHECK` | Trainer's full name |
| `specialty` | `TEXT` | `NOT NULL`, `CHECK` | Primary discipline or coaching focus |
| `bio` | `TEXT` | `NOT NULL`, `DEFAULT ''` | Short editorial biography |
| `is_active` | `BOOLEAN` | `NOT NULL`, `DEFAULT true` | Active status on studio roster |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT now()` | Record creation timestamp |

### B.4 `classes`
| Column | Data Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier for class template |
| `title` | `TEXT` | `NOT NULL`, `CHECK` | Class title |
| `category` | `TEXT` | `NOT NULL`, `CHECK` | Discipline (`Muscle Building`, `Yoga`, `Calisthenics`, `Strength`, `Pilates`, `HIIT`, `Mobility`) |
| `description` | `TEXT` | `NOT NULL`, `DEFAULT ''` | Class overview |
| `level` | `TEXT` | `NOT NULL`, `CHECK ('beginner','intermediate','advanced')` | Experience level |
| `duration_minutes` | `INT` | `NOT NULL`, `CHECK (> 0)` | Session length in minutes |

### B.5 `class_schedules`
| Column | Data Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier for scheduled session |
| `class_id` | `UUID` | `NOT NULL`, `FK -> classes(id) ON DELETE RESTRICT` | Class template reference |
| `trainer_id` | `UUID` | `NOT NULL`, `FK -> trainers(id) ON DELETE RESTRICT` | Assigned instructor reference |
| `starts_at` | `TIMESTAMPTZ` | `NOT NULL`, Indexed | Session start timestamp |
| `capacity` | `INT` | `NOT NULL`, `CHECK (> 0)` | Maximum confirmed attendees |
| `room` | `TEXT` | `NOT NULL`, `CHECK` | Studio room name |
| `status` | `TEXT` | `NOT NULL`, `DEFAULT 'scheduled'`, `CHECK` | `scheduled`, `cancelled`, or `completed` |

### B.6 `bookings`
| Column | Data Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Surrogate key |
| `profile_id` | `UUID` | `NOT NULL`, `FK -> profiles(id) ON DELETE CASCADE` | Member reference |
| `class_schedule_id` | `UUID` | `NOT NULL`, `FK -> class_schedules(id) ON DELETE CASCADE` | Scheduled session reference |
| `status` | `TEXT` | `NOT NULL`, `DEFAULT 'booked'`, `CHECK` | `booked`, `cancelled`, `attended`, or `no_show` |
| `booked_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT now()` | Booking timestamp |
| *(Composite)* | — | `UNIQUE (profile_id, class_schedule_id)` | Prevents duplicate reservations |

### B.7 SQL Views (`security_invoker = true`)
- `class_availability`: Joins `class_schedules`, `classes`, and `trainers` with computed `booked_count` and `spots_left`.
- `dashboard_summary`: Single-row aggregate KPI view (`active_members`, `bookings_today`, `upcoming_classes_week`, `fill_rate_pct`, `revenue_estimate_php`).

---

## Appendix C — Row Level Security (RLS) & Core Business Rules

- **`membership_plans`, `trainers`, `classes`, `class_schedules`:** `SELECT` allowed to `anon` and `authenticated`; `INSERT`, `UPDATE`, and `DELETE` restricted to `public.is_admin()`.
- **`profiles`:** Own row `SELECT`/`INSERT` (`role = 'user'`) or admin full access; self `UPDATE` restricted so `role = public.get_my_role()` unless `public.is_admin()`; `DELETE` admin-only.
- **`bookings`:** `SELECT`, `INSERT`, `UPDATE`, `DELETE` scoped to `auth.uid() = profile_id OR public.is_admin()`, governed by `BEFORE` triggers for capacity, plan activity/expiry/monthly quota, schedule status, and the 2-hour (`9:00 PM` prior-evening clamp for `5:00 AM` classes) cancellation cutoff.
- **Studio Hours & Coach Gate:** `SITE.hours` (`05:00–21:00 Asia/Manila`) restricts timetables, coach shifts, and front-desk check-ins (`-30m` to `+15m`, active on-duty non-leave non-conflicting coach required).

*(Full policy-by-policy table in `docs/rls-matrix.md`; full business rule enumeration in `docs/business-rules.md`.)*

---

## Appendix D — References & Photography Credits

- Supabase Documentation — Row Level Security, Auth (OAuth 2.0), and PostgreSQL Triggers: https://supabase.com/docs
- React, Vite, TypeScript, Tailwind CSS v4, Three.js, and Motion Documentation
- Stock Photography Credits (centralized in `src/lib/images.ts`): Unsplash (`photo-1534438327276-14e5300c3a48`, `b5ef050c2e1e`, `photo-1599901860904-17e6ed7083a0`) and Pexels (`#8436427`, `#36764399`, `#4720317`, `#25596674`, `#6455779`).

---

## Appendix E — AI-Use Disclosure Log (Complete Honestly for Declaration of Originality) `[DRAFT]`

| Phase / Artifact | AI Tool Used | How AI Assisted | Student Verification / Own Work |
|---|---|---|---|
| Database Schema & RLS (`supabase/schema.sql`, `rls_tests.sql`) | Antigravity AI Assistant | Drafted 3NF table definitions, RLS policies, PL/pgSQL guard triggers, views, and SQL rollback tests | *[Student to fill: reviewed schema, ran SQL in Supabase Studio, configured admin role for `reguladanoelmico@gmail.com`]* |
| Frontend UI, 3D Engine & Auth (`src/*`) | Antigravity AI Assistant | Built React + TypeScript components, Three.js anatomy demos, Manila hours & check-in rule engines, Google OAuth flow, and responsive layouts | *[Student to fill: customized studio branding/Mati location/pricing, configured Google Cloud OAuth & Vercel deployment, verified flows live]* |
| Documentation & Paper Drafts (`docs/*`, `README.md`) | Antigravity AI Assistant | Drafted ER DBML, normalization proof, test matrix (`TC-01`–`TC-25`), defense notes, and Chapters 1–5 | *[Student to fill: reviewed and personalized manuscript in own words, verified captured screenshots and live URLs]* |
