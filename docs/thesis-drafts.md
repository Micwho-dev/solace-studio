# SOLACE — Thesis Documentation Drafts (A4 Book-Bound Template)

> **DRAFT NOTICE:** All sections below are marked **DRAFT** for the student to review, personalize in their own voice, and format into the Times New Roman 12pt (1.5 spacing, 1.5in left margin) `.docx` template.  
> **Originality & AI Disclosure Reminder:** Your Declaration of Originality **must** honestly disclose AI assistance using the disclosure table at the bottom of this document.

---

## Chapter 1 Drafts (`1.1` – `1.6`)

### 1.1 Background of the Study `[DRAFT]`
Boutique fitness studios rely on predictable class capacities, fair booking policies, and clear communication between members and instructors. Manual coordination through spreadsheets or messaging apps frequently causes overbooking, untracked membership expirations, inconsistent attendance logs, and slow schedule updates. **SOLACE** addresses these operational gaps by uniting a calm, editorial member portal with a normalized PostgreSQL backend in Supabase, enforcing capacity limits, membership eligibility, and cancellation cutoffs directly inside the database.

### 1.2 Statement of the Problem `[DRAFT]`
Small movement studios face three recurring technical and operational challenges:
1. **Unenforced capacity and double-booking:** Without atomic locking and composite uniqueness constraints, concurrent reservations can exceed studio room capacity or duplicate a member's spot.
2. **Manual membership validation:** Tracking whether a member's plan is active, unexpired, and within its monthly class quota by hand leads to inconsistent enforcement.
3. **Lack of tenant isolation and role boundaries:** Exposing administrative scheduling or other members' booking records to regular members compromises data privacy and studio integrity.

### 1.3 Objectives of the Study `[DRAFT]`
The objective of this project is to design, implement, and verify **SOLACE (System #9)**, a full-stack Gym Membership and Fitness Class Booking web application that:
1. Models studio operations in **Third Normal Form (3NF)** across six relational tables (`membership_plans`, `profiles`, `trainers`, `classes`, `class_schedules`, and `bookings`).
2. Enforces strict role-based data isolation using **Supabase Row Level Security (RLS)** on every table across all four CRUD operations (`SELECT`, `INSERT`, `UPDATE`, `DELETE`).
3. Automates business invariants—overbooking prevention, dynamic plan expiry and monthly quota validation, and a 2-hour cancellation cutoff—via **PL/pgSQL triggers** and **`security_invoker` views**.
4. Delivers an accessible, responsive React + TypeScript interface tested at mobile (`375px`) and desktop (`1280px+`) viewports.

### 1.4 Scope and Limitations `[DRAFT]`
**Scope:** Guest-accessible landing page (`/`), Supabase email/password authentication with role-based routing (`/app/*` and `/admin/*`), weekly timetable filtering and optimistic booking/cancellation, membership plan selection, profile updates, and full staff CRUD with KPI analytics (`dashboard_summary`).  
**Limitations:** The project uses anonymized mock seed data (`@example.test` and demo credentials) with simulated Philippine Peso (`PHP`) plan pricing and does not integrate a live third-party payment gateway.

### 1.5 Significance of the Study `[DRAFT]`
For studio members, SOLACE provides transparent real-time seat availability, instant feedback on plan limits, and frictionless mobile booking. For studio staff, it replaces error-prone manual tracking with live fill-rate analytics and referentially protected catalog management. Academically, it demonstrates how frontend UX guards work alongside database-level RLS and triggers to guarantee data integrity.

### 1.6 Project Classification `[DRAFT]`
**Independent Project** — Developed independently without an external industry partner, using anonymized mock seed data only.

---

## Chapter 3 Drafts (`3.4` – `3.6`)

### 3.4 Authentication & Role-Based Access Control (RBAC) `[DRAFT]`
User authentication is handled by **Supabase Auth** (`signInWithPassword` and `signUp`). On signup, the `AFTER INSERT` trigger `handle_new_user()` automatically creates a matching row in `public.profiles` with `role = 'user'`. On the client, `ProtectedRoute` redirects unauthenticated visitors to `/login`, while `AdminRoute` verifies `profile.role === 'admin'` and redirects non-admin members to `/app` with a status notification. Crucially, UI route guards act only as a convenience layer; true authorization is enforced in PostgreSQL via RLS policies and the `SECURITY DEFINER` helper `public.is_admin()`, alongside `guard_profile_role_change()` which prevents members from elevating their own role.

### 3.5 CRUD Modules `[DRAFT]`
Staff administrators manage four catalog entities—**Classes**, **Trainers**, **Class Schedules**, and **Membership Plans**—plus **Bookings** and **Member Plans** under `/admin/*`. Every create and edit workflow uses controlled React forms inside keyboard-accessible modal dialogs (`Modal.tsx`) with inline validation and visible Supabase error toasts. Every destructive delete action requires explicit confirmation via `ConfirmDialog.tsx`. Foreign key rules (`ON DELETE RESTRICT` on `class_schedules → classes` and `class_schedules → trainers`) protect historical sessions from accidental deletion while surfacing clear explanations in the UI.

### 3.6 Search, Filtering & Dashboards `[DRAFT]`
The member timetable (`/app/timetable`) pairs a horizontal snap 14-day picker with debounced (`280ms`) Supabase-backed keyword search and discipline, level, and trainer filters querying the `class_availability` SQL view. Member reservations use optimistic UI updates that immediately reflect seat changes and roll back cleanly if a database trigger raises an exception. Both the Member Dashboard (`/app`) and Admin Overview (`/admin`) display animated `CountUpNumber` KPI cards, with the Admin Overview fed directly by the single-row `dashboard_summary` view (`active_members`, `bookings_today`, `upcoming_classes_week`, `fill_rate_pct`, and `revenue_estimate_php`).

---

## Chapter 4 — Table 4.1 Environment Variables `[DRAFT]`

| Variable Name | Scope | Purpose | Secret? | Example / Placeholder |
|---|---|---|---|---|
| `VITE_SUPABASE_URL` | Client (`Vite` / Vercel) | Base URL of the project's Supabase API & Auth gateway | No (public endpoint) | `https://your-project-ref.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Client (`Vite` / Vercel) | Public `anon` key used by `@supabase/supabase-js`; access is governed strictly by PostgreSQL RLS | No (public client key) | `eyJ...your-anon-key` |

> **Security Note:** The Supabase `service_role` key is **never** stored, referenced, or bundled anywhere in the frontend codebase or `.env.local`.

---

## Appendix D — References & Image Credits `[DRAFT]`

- Supabase Documentation — Row Level Security, Auth, and PostgreSQL Triggers: https://supabase.com/docs
- React, Vite, TypeScript, Tailwind CSS v4, and Motion Documentation
- **Stock Photography Credits** (centralized in `src/lib/images.ts`; note that remote URLs may need replacing if an upstream host removes a photo):
  - Apodaca, D. (`@danielapodaca96`). Yoga movement in natural light. *Unsplash*. `https://images.unsplash.com/photo-1544367567-0f2fcb009e0b`
  - Pexels Photo `#8436427`. Two men stretching on studio mats. *Pexels*. `https://www.pexels.com/photo/8436427/`
  - Pexels Photo `#5340280`. Fit man performing barbell deadlift indoors. *Pexels*. `https://www.pexels.com/photo/5340280/`
  - Pexels Photo `#36764399`. Woman practicing yoga floor flow indoors. *Pexels*. `https://www.pexels.com/photo/36764399/`
  - Pexels Photo `#4720317`. Man training on wooden gymnastic rings. *Pexels*. `https://www.pexels.com/photo/4720317/`
  - Pexels Photo `#25596674`. Woman practicing Pilates mat alignment indoors. *Pexels*. `https://www.pexels.com/photo/25596674/`
  - Pexels Photo `#8448833`. Woman conditioning with battle ropes. *Pexels*. `https://www.pexels.com/photo/8448833/`
  - Pexels Photo `#6455779`. Man seated on exercise mat performing mobility stretches. *Pexels*. `https://www.pexels.com/photo/6455779/`

---

## AI-Use Disclosure Log (Complete Honestly for Declaration of Originality) `[DRAFT]`

| Phase / Artifact | AI Tool Used | How AI Assisted | Student Verification / Own Work |
|---|---|---|---|
| Database Schema & RLS (`supabase/schema.sql`, `rls_tests.sql`) | Antigravity AI Assistant | Drafted 3NF table definitions, RLS policies, PL/pgSQL guard triggers, views, and SQL rollback tests | *[Student to fill: reviewed schema, tested queries in Supabase SQL Editor, verified each rule]* |
| Frontend UI & Styling (`src/*`) | Antigravity AI Assistant | Scaffolded React + TypeScript components, Calm Editorial theme tokens, optimistic booking flow, and admin CRUD | *[Student to fill: customized branding/logo, tested all member/admin flows, verified responsiveness]* |
| Documentation Drafts (`docs/*`, `README.md`) | Antigravity AI Assistant | Generated structured ER DBML, normalization proof, test matrix, and chapter drafts | *[Student to fill: rewrote thesis chapters in own words, captured real screenshots, verified citations]* |
