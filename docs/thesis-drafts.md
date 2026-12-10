# SOLACE — Thesis Documentation Drafts (Chapters 1–5 & Appendices)

> **DRAFT NOTICE:** All narrative sections below are marked **DRAFT** for the student to review, personalize in their own voice, and format into their institution's A4 template (Times New Roman 12pt, 1.5 line spacing, 1.5-inch left margin).  
> **Originality & AI Disclosure Reminder:** Your Declaration of Originality **must** honestly disclose AI assistance using the disclosure table in Appendix E.

---

## Chapter 1 — Introduction `[DRAFT]`

### 1.1 Background of the Study
Boutique fitness and movement studios depend on predictable class capacities, transparent membership tracking, clear booking cutoffs, and accurate front-desk verification. When studios coordinate classes manually through spreadsheets, paper sign-in sheets, or chat messages, everyday operations suffer from overbooking, expired plans slipping through, unverified attendance when instructors are unavailable, and delayed schedule updates. **SOLACE Movement Studio** (City of Mati, Davao Oriental) addresses these operational gaps by uniting a calm, editorial member platform with an 11-module staff administration console backed by PostgreSQL (`Supabase`), Row Level Security (RLS), PL/pgSQL database triggers, and interactive Three.js 3D exercise guidance.

### 1.2 Statement of the Problem
Small-group movement studios face four recurring technical and operational problems:
1. **Unenforced room capacity and duplicate bookings:** Without transactional database checks and composite uniqueness constraints, simultaneous bookings can exceed mat capacity (`8–16 mats`) or create duplicate reservations for the same user.
2. **Manual membership & quota validation:** Manually verifying whether a guest's plan is activated, unexpired, or within its monthly class limit causes billing leakage and check-in friction.
3. **Uncontrolled check-ins when instructors or hours conflict:** Allowing front-desk check-in without checking operating hours (`5:00 AM – 9:00 PM` Asia/Manila) or whether an active, non-leave coach is on duty risks unsafe or unstaffed classes.
4. **Weak tenant isolation and guidance gaps:** Exposing fellow members' schedules to peers or presenting unrealistic exercise descriptions without safe form progressions weakens trust and usability.

### 1.3 Objectives of the Study
The objective of this project is to design, implement, and verify **SOLACE (`System #9`)**, a full-stack Gym Membership and Fitness Class Booking System that:
1. Models core membership and booking data in **Third Normal Form (3NF)** across six relational tables (`membership_plans`, `profiles`, `trainers`, `classes`, `class_schedules`, and `bookings`).
2. Enforces strict role-based data isolation using **Supabase Row Level Security (RLS)** on every table across `SELECT`, `INSERT`, `UPDATE`, and `DELETE`.
3. Automates critical invariants—capacity caps, dynamic expiry calculation, monthly class quotas, and a 2-hour cancellation cutoff (clamped to `9:00 PM` the previous evening for early `5:00 AM` classes)—in PostgreSQL triggers and unified client rule helpers (`siteConfig.ts`, `checkInRules.ts`).
4. Provides interactive **3D anatomical exercise demos** (`Three.js`), post-login build-type class recommendations (`bodyTypeMatching.ts`), and an isolated `/admin/*` management console covering Dashboard KPIs, Check-In, Coaches, Schedules, Payments, and Settings.

### 1.4 Scope and Limitations
**Scope:**
- Guest landing experience (`/`): floating hide-on-scroll header, Philosophy accordion, 6 audited exercise tracks (`Muscle Building`, `Yoga`, `Calisthenics`, `Pilates`, `HIIT`, `Mobility`) with 40+ single-named exercises and interactive Three.js 3D `Male / Female` demos, Philippine Peso (`PHP`) plan showcase (`₱299`, `₱899`, `₱1,499`, `₱2,199`), City of Mati Location & `5:00 AM – 9:00 PM` Manila hours card, and `Micwho-dev` attribution.
- Member Portal (`/app/*`): Supabase email/password & Google OAuth authentication, post-login build personalization wizard, 14-day interactive timetable with optimistic booking/cancellation, bookings history, plan switching, and profile editing.
- Admin Console (`/admin/*`): 11 staff modules (Dashboard, Members, Memberships, Schedule, Bookings, Check-In, Coaches, Payments, Announcements, Reports, Settings) with coach-availability check-in gates and studio-hours validation.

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
Relying solely on frontend React route guards (`ProtectedRoute`, `AdminRoute`) is insufficient because REST endpoints can be queried directly from browser DevTools. **Supabase Row Level Security (RLS)** evaluates authorization predicates inside PostgreSQL itself (`auth.uid() = profile_id OR public.is_admin()`). `SECURITY DEFINER` helpers (`public.is_admin()`, `public.get_my_role()`) prevent self-referential infinite recursion when querying `public.profiles`, while triggers (`guard_profile_role_change()`) block self-elevation to `'admin'`.

### 2.3 Relational Normalization & Derived Views
Storing pre-computed expiration dates (`plan_expires_on`) or seat counts (`spots_left`) in base tables introduces update anomalies when plans renew or reservations cancel. Applying **Third Normal Form (3NF)** separates base facts across six core tables (`docs/normalization.md`) and computes derived metrics dynamically via **`security_invoker = true`** SQL views (`class_availability` and `dashboard_summary`).

### 2.4 Real-Time Procedural 3D Exercise Visualization (`Three.js`)
Replacing external video hosts with a deterministic client-side WebGL engine (`anatomyMeshBuilder.ts`, `exerciseRig3d.ts`, `ThreeStageCanvas.tsx`) ensures all exercise demos load reliably regardless of network bandwidth, support `360°` dragging plus `Side / 3/4 / Front` viewpoints, display phase timers aligned to prescribed tempos (e.g., `3-1-1-0`), highlight primary (`100%`) and secondary (`40%`) loaded muscles on the mesh, and toggle cleanly between `Male` and `Female` anatomical rigs while respecting `prefers-reduced-motion`.

---

## Chapter 3 — System Design & Methodology `[DRAFT]`

### 3.1 Development Methodology
SOLACE followed an iterative **Feature-Slice & Continuous Verification** workflow:
1. **Relational Foundation:** Schema design (`supabase/schema.sql`), normalization proof (`docs/normalization.md`), RLS policy matrix (`docs/rls-matrix.md`), and SQL transaction rollback verification (`supabase/rls_tests.sql`).
2. **Core Portal & UI Architecture:** Multi-theme editorial token system, member timetable booking, optimistic concurrency state, and role-isolated routing.
3. **Operational Modules & Domain Audits:** 11-page Admin Console, coach-availability Check-In gates (`checkInRules.ts`), `Asia/Manila` studio hours enforcement (`siteConfig.ts`), post-login build recommendation engine (`bodyTypeMatching.ts`), and full exercise content audit (`trainingTracks.ts`).
4. **Verification Gate:** Every milestone was validated via strict `tsc -b && vite build` compilation and headless Chromium testing at both mobile (`375px`) and desktop (`1280px`) viewports.

### 3.2 System Architecture & Role Routing
Unauthenticated users browse `/` (`/login` and `/signup` for access). On authentication via `AuthContext` (`src/lib/auth.tsx`), users are partitioned strictly:
- `role === 'user'` → Member Portal (`/app/*`: Overview, Timetable, My Bookings, Plans, Profile) plus post-login build personalization when `onboardingComplete === false`.
- `role === 'admin'` → Isolated Admin Console (`/admin/*`), automatically bypassing member onboarding while retaining a read-only **"View as member"** preview mode.

### 3.3 Single-Source-of-Truth Domain Logic (`siteConfig.ts` & `checkInRules.ts`)
Operational rules reside in pure, reusable TypeScript modules:
- **`src/lib/siteConfig.ts`:** Computes `Asia/Manila` (`UTC+08:00`) wall-clock time via `Intl.DateTimeFormat`, verifies open/closed status (`SITE.hours`: `05:00`–`21:00`), validates scheduled class boundaries `[05:00, 21:00]` (permitting `05:00` starts and exact `21:00` endings), and clamps morning 2-hour cancellation deadlines to `9:00 PM` the previous evening.
- **`src/lib/checkInRules.ts`:** Enforces front-desk check-in eligibility (`evaluateCoachAvailability` + `evaluateMemberCheckIn`), requiring an open studio, an active non-leave non-overlapping `on_duty` coach within `-30m` to `+15m` of class start (never before `05:00 AM`), an `Active` membership, remaining credits, and an un-checked `'Booked'` reservation.

### 3.4 Authentication & Role-Based Access Control (RBAC) `[DRAFT]`
User authentication is handled by **Supabase Auth** (`signInWithPassword`, `signUp`, and `signInWithOAuth` for Google with `prompt: 'select_account'`). On signup or first Google sign-in, the `AFTER INSERT` trigger `handle_new_user()` populates `public.profiles` from `full_name`, `name`, or email prefix, assigns `'admin'` strictly on the server for designated studio administrator emails (`admin@solace.studio`, `reguladanoelmico@gmail.com`), and assigns `'user'` for all other accounts, while `auth.tsx` includes a non-privileged self-healing profile insert fallback and parses OAuth query/hash callback errors cleanly. UI guards (`ProtectedRoute`, `AdminRoute`) enforce instant route isolation, backed by PostgreSQL RLS policies (`docs/rls-matrix.md`) and `guard_profile_role_change()`.

### 3.5 Admin CRUD & Operational Modules `[DRAFT]`
Staff administrators operate an isolated `/admin/*` console covering 11 modules: **Dashboard**, **Members**, **Memberships**, **Schedule** (validated within `05:00–21:00` Manila time), **Bookings**, **Check-in** (coach-duty toggle, substitute coach assignment filtered by qualification and free time slot, and cancelled-class member notification/transfer), **Coaches**, **Payments**, **Announcements**, **Reports**, and **Settings** (editable hours & holiday closures). Every create/edit uses accessible modals, and destructive actions (`cancel`, `delete`, `refund`, `deactivate`) require confirmation via `ConfirmDialog`. Foreign key rules (`ON DELETE RESTRICT` on `class_schedules → classes` and `class_schedules → trainers`) preserve schedule history cleanly.

### 3.6 Search, Filtering & Dashboards `[DRAFT]`
The member timetable (`/app/timetable`) pairs a horizontal snap 14-day picker with debounced (`280ms`) Supabase-backed keyword search and discipline, level, and trainer filters querying `class_availability`. Reservations use optimistic updates with trigger rollback handling. Both Member Dashboard (`/app`) and Admin Dashboard (`/admin`) render animated `CountUpNumber` KPI cards.

---

## Chapter 4 — Results, Testing & Implementation `[DRAFT]`

### 4.1 Environment Configuration (`Table 4.1`)

| Variable Name | Scope | Purpose | Secret? | Example / Placeholder |
|---|---|---|---|---|
| `VITE_SUPABASE_URL` | Client (`Vite` / Vercel) | Base URL of the project's Supabase API & Auth gateway | No (public endpoint) | `https://your-project-ref.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Client (`Vite` / Vercel) | Public `anon` key used by `@supabase/supabase-js`; access governed by RLS | No (public client key) | `eyJ...your-anon-key` |

> **Security Note:** The Supabase `service_role` key is **never** stored, referenced, or bundled anywhere in the frontend codebase or `.env.local`.

### 4.2 Summary of Verified Test Results (`Table 4.2`)
Full database trigger, RLS isolation, scheduling boundary, check-in coach-gate, 3D visualization, Google OAuth, and responsive UI test cases (`TC-01` through `TC-25`) are documented in [docs/test-matrix.md](docs/test-matrix.md). Production compilation (`tsc -b && vite build`) completed cleanly in `6.48s`, the live Vercel deployment (`https://solace-studio-alpha.vercel.app`, repository `https://github.com/Micwho-dev/solace-studio`) served `200 OK` across public and SPA routes with zero runtime, network, or WebGL console errors across desktop (`1280×800`) and mobile (`375×812`) viewports, and interactive `Continue with Google` initiated the Supabase OAuth redirect cleanly.

### 4.3 Visual Results Checklist *(Screenshots Saved in `docs/screenshots/`)*
- **Figure 4.1:** Live Public Landing Page (`/` — `docs/screenshots/landing-hero-live.png`) — Hero (`Move at your own pace.`), `5+ expert coaches` pill, track chips, and `https://solace-studio-alpha.vercel.app`.
- **Figure 4.2:** Sign-In Interface with Google OAuth (`/login` — `docs/screenshots/login-google-oauth.png`) — `Continue with Google`, `or with email`, and quick demo access.
- **Figure 4.3:** Interactive Discipline Cards & Three.js 3D Exercise Anatomy Demo (`docs/screenshots/tracks-mobility-3d.png`).
- **Figure 4.4:** Admin Front-Desk Check-In (`/admin/checkin` — `docs/screenshots/admin-checkin.png`) showing Quick Member Lookup inline block reasons (`Frozen membership`, `Membership not activated`) and Coach-On-Duty Roster gate.
- **Figure 4.5:** Admin Studio Schedule (`/admin/schedules` — `docs/screenshots/admin-schedule-hours.png`) showing `5:00 AM – 9:00 PM` `Asia/Manila` studio operating bounds.

---

## Chapter 5 — Summary, Conclusions & Recommendations `[DRAFT]`

### 5.1 Summary of Findings
SOLACE successfully demonstrates that a small movement studio can combine an editorial, welcoming member experience with strict operational reliability. By modeling six 3NF tables protected by Row Level Security, reinforcing booking rules through PostgreSQL triggers, and enforcing real-world constraints (`05:00–21:00 Asia/Manila` operating hours, coach duty/leave checks, and membership activation status) in pure TypeScript rule engines, the system prevents overbooking, unstaffed sessions, and unauthorized role escalation.

### 5.2 Conclusions
1. **Defense-in-Depth Integrity:** Pairing client-side optimistic UX guards with database-level RLS and PL/pgSQL triggers guarantees zero booking or role bypasses.
2. **Operational Consistency:** Centralizing time zones (`Asia/Manila`), studio hours, and check-in gates in `siteConfig.ts` and `checkInRules.ts` eliminates discrepancies across landing UI, member booking, and front-desk check-in.
3. **Accessible Coaching Guidance:** Interactive Three.js 3D anatomy demonstrations paired with audited, progressive exercise prescriptions improve form clarity without external video dependencies.

### 5.3 Recommendations for Future Enhancements
1. **Live Payment Integration:** Connect PayMongo or Stripe webhooks for automated Philippine Peso (`PHP`) plan activation upon payment settlement.
2. **Automated Email / SMS Reminders:** Trigger transactional reminders 2 hours prior to class start (or prior evening for `5:00 AM` classes) via Supabase Edge Functions.
3. **QR Member Pass Check-In:** Generate member QR passes linked directly into `/admin/checkin` for one-tap front-desk mat confirmation.

---

## Appendix D — References & Image Credits `[DRAFT]`

- Supabase Documentation — Row Level Security, Auth, and PostgreSQL Triggers: https://supabase.com/docs
- React, Vite, TypeScript, Tailwind CSS v4, Three.js, and Motion Documentation
- **Stock Photography Credits** (centralized in `src/lib/images.ts`; note that remote URLs may need replacing if an upstream host removes a photo):
  - Wang, R. Gym studio interior lighting. *Unsplash*. `https://images.unsplash.com/photo-1534438327276-14e5300c3a48`
  - Pexels Photo `#8436427`. Two men stretching on studio mats. *Pexels*. `https://www.pexels.com/photo/8436427/`
  - Maragos, A. Man performing barbell curl in dark studio (`Muscle Building`). *Unsplash*. `https://unsplash.com/photos/b5ef050c2e1e`
  - Pexels Photo `#36764399`. Woman practicing yoga floor flow indoors (`Yoga`). *Pexels*. `https://www.pexels.com/photo/36764399/`
  - Pexels Photo `#4720317`. Man training on wooden gymnastic rings (`Calisthenics`). *Pexels*. `https://www.pexels.com/photo/4720317/`
  - Pexels Photo `#25596674`. Woman practicing Pilates reformer stretch indoors (`Pilates`). *Pexels*. `https://www.pexels.com/photo/25596674/`
  - Pexels Photo `#6455779`. Athletes training interval battle ropes (`HIIT`). *Pexels*. `https://www.pexels.com/photo/6455779/`
  - Unsplash Fitness Collection (`photo-1599901860904-17e6ed7083a0`). Mat hip and hamstring mobility (`Mobility`). *Unsplash*. `https://unsplash.com/photos/1599901860904-17e6ed7083a0`

---

## Appendix E — AI-Use Disclosure Log (Complete Honestly for Declaration of Originality) `[DRAFT]`

| Phase / Artifact | AI Tool Used | How AI Assisted | Student Verification / Own Work |
|---|---|---|---|
| Database Schema & RLS (`supabase/schema.sql`, `rls_tests.sql`) | Antigravity AI Assistant | Drafted 3NF table definitions, RLS policies, PL/pgSQL guard triggers, views, and SQL rollback tests | *[Student to fill: reviewed schema, tested queries in Supabase SQL Editor, verified each rule]* |
| Frontend UI, 3D Engine & Admin Console (`src/*`) | Antigravity AI Assistant | Built React + TypeScript components, Three.js anatomy demos, Manila hours & check-in rule engines, and responsive layouts | *[Student to fill: customized studio branding/location/pricing, verified every user & admin flow in browser]* |
| Documentation Drafts (`docs/*`, `README.md`) | Antigravity AI Assistant | Drafted ER DBML, normalization proof, test matrix, deployment checklist, defense Q&A, and Chapters 1–5 | *[Student to fill: rewrote thesis chapters in own words, captured real screenshots, verified citations]* |
