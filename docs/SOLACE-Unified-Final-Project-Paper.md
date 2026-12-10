DAVAO ORIENTAL STATE UNIVERSITY  
FACULTY OF COMPUTING, ENGINEERING, AND TECHNOLOGY  
Guang-guang, Dahican, City of Mati, Davao Oriental  

# SOLACE: A FULL-STACK GYM MEMBERSHIP, CLASS SCHEDULING, AND 3D EXERCISE GUIDANCE WEB APPLICATION  
### A Full-Stack Web Application with Supabase PostgreSQL Backend

A Unified Individual Final Project  
Presented to the Faculty of Computing, Engineering, and Technology  
Davao Oriental State University

In Partial Fulfillment of the Requirements for the Courses:  
**ITPFE 1 — Web Technologies**  
**ITP 132 — Advanced Database Systems**

Submitted by:  
**NOEL MICO REGULADA**  
Student ID: **2024-1423** | Program: **BSIT**  

Submitted to:  
**VINZ LLOYD ALFEREZ**

December 9, 2026

---

## APPROVAL AND ENDORSEMENT SHEET

This Unified Final Project documentation and full-stack software system entitled **"SOLACE: A Full-Stack Gym Membership, Class Scheduling, and 3D Exercise Guidance Web Application"**, prepared and submitted by **Noel Mico Regulada (2024-1423)** in partial fulfillment of the requirements for **ITPFE 1 — Web Technologies** and **ITP 132 — Advanced Database Systems**, has been examined and is hereby accepted and approved for final checking, grading, and archival.

| Evaluation Record | Details |
|---|---|
| Student Name & ID | Noel Mico Regulada \| 2024-1423 |
| Live Vercel Production URL | https://solace-studio-alpha.vercel.app |
| GitHub Repository URL | https://github.com/Micwho-dev/solace-studio |
| Checking / Evaluation Date | December 9, 2026 |
| Web Development Grade | ______ / 100 |
| Database Class Grade | ______ / 100 |

________________________________________  
**Vinz Lloyd Alferez**  
Instructor, Web Development & Database Management  
Date Signed: ___________________

---

## DECLARATION OF ORIGINALITY AND RESPONSIBLE AI USE

I hereby declare that this web application, database schema, Entity-Relationship Diagram, and book-bound documentation are the result of my own individual work. All external libraries, references, and permitted AI assistance tools used during learning or debugging have been properly disclosed below. I understand that I am fully accountable for explaining and modifying every line of code and SQL query in this submission.

| AI / Reference Tool Used | Purpose (e.g., Debugging, CSS Help, SQL Syntax) | How I Verified & Learned It |
|---|---|---|
| Antigravity AI Assistant | Assisted in drafting React + TypeScript components, Three.js 3D exercise rigging, `Asia/Manila` operating-hours validation, PostgreSQL RLS/trigger SQL syntax, and documentation outlines | Reviewed all code and SQL line-by-line, executed schema & trigger scripts in Supabase Studio SQL Editor, configured Google Cloud OAuth + Vercel environment variables, and tested user & admin flows live on `https://solace-studio-alpha.vercel.app` |
| Official Documentation (Supabase, React, Vite, Tailwind CSS v4, Three.js) | Reference for Supabase RLS policies, OAuth 2.0 PKCE/redirect settings, Vite SPA rewrites, and WebGL canvas lifecycle | Verified API signatures directly against installed package versions and production browser network logs |

________________________________________  
**Noel Mico Regulada**  
Student Full Name & Signature  
Date: ___________________

---

## ABSTRACT

Boutique movement and fitness studios commonly rely on manual spreadsheets, chat threads, and paper logs that invite class overbooking, missed plan expirations, unverified front-desk check-ins when instructors are unavailable, and poor isolation of member records. **SOLACE** is a full-stack Gym Membership, Class Scheduling, and 3D Exercise Guidance web application designed for **SOLACE Movement Studio** (City of Mati, Davao Oriental) and deployed live to serve two primary user roles: **Studio Administrators** (`admin`) and **Members** (`user`). On the database layer, SOLACE implements a normalized **Third Normal Form (3NF)** PostgreSQL schema in **Supabase** across six core tables (`membership_plans`, `profiles`, `trainers`, `classes`, `class_schedules`, and `bookings`), resolving the many-to-many member-to-schedule relationship via `bookings` with composite uniqueness, **Row Level Security (RLS)** on all CRUD operations, **2 `security_invoker = true` SQL views** (`class_availability`, `dashboard_summary`), and **5 server-side triggers** enforcing capacity caps, plan activity/expiry/monthly quotas, role escalation guards, and a 2-hour cancellation cutoff. On the web layer, SOLACE is built with **React 19, TypeScript, Vite 7, Tailwind CSS v4, Motion, and Three.js**, combining a public showcase featuring real-time interactive 3D anatomical exercise demos (`Male / Female` rigs), **Google OAuth 2.0** plus email/password sign-in, a member booking portal (`/app/*`), and an 11-module admin console (`/admin/*`) enforcing `5:00 AM – 9:00 PM Asia/Manila` studio hours and coach-availability check-in gates. Deployed cleanly via GitHub (`42` commits) to Vercel (`https://solace-studio-alpha.vercel.app`), SOLACE passed compilation (`tsc -b && vite build` in `6.48s`) and 25 functional, security, and responsive test cases (`TC-01`–`TC-25`) with zero console errors.

| Project Quick-Reference Summary | Specification |
|---|---|
| Project Title | SOLACE: A Full-Stack Gym Membership, Class Scheduling, and 3D Exercise Guidance Web Application |
| Live Application URL (Vercel) | https://solace-studio-alpha.vercel.app |
| Source Repository (GitHub) | https://github.com/Micwho-dev/solace-studio |
| Frontend Framework | React 19 + TypeScript + Vite 7 |
| Database & Auth Platform | Supabase (PostgreSQL 17 + Email/Google OAuth + Row Level Security) |
| Normalized Tables (3NF) | 6 tables (`membership_plans`, `profiles`, `trainers`, `classes`, `class_schedules`, and M:N junction `bookings`) |
| User Roles Supported | Admin (`admin`), Standard User / Member (`user`) |
| Partner Business / Individual (Optional) | N/A — Independent Project |

---

## TABLE OF CONTENTS

- **CHAPTER 1** INTRODUCTION — **1**
  - 1.1 Background of the Study — 1
  - 1.2 Statement of the Problem — 1
  - 1.3 Objectives of the Project — 2
  - 1.4 Scope and Limitations — 3
  - 1.5 System Users and Roles — 4
  - 1.6 Partner Business or Individual Profile (Optional) — 4
- **CHAPTER 2** DATABASE DESIGN AND MODELING — **5**
  - 2.1 Business Rules — 5
  - 2.2 Entity-Relationship Diagram (Crow's Foot Notation) — 6
  - 2.3 Normalization Process (1NF to 3NF) — 7
  - 2.4 Data Dictionary — 8
  - 2.5 Relational Schema and Supabase Implementation — 10
  - 2.6 Row Level Security (RLS) Policy Matrix — 10
  - 2.7 SQL Views, Triggers, and Stored Functions — 12
- **CHAPTER 3** SYSTEM ARCHITECTURE AND WEB IMPLEMENTATION — **14**
  - 3.1 Technology Stack Overview — 14
  - 3.2 System Architecture and Data Flow — 14
  - 3.3 Project Directory Structure — 15
  - 3.4 Authentication and Role-Based Access Control (RBAC) — 16
  - 3.5 Core CRUD Modules and Business Logic — 16
  - 3.6 Search, Filtering, and Summary Dashboard — 17
  - 3.7 Responsive Design Implementation — 17
  - 3.8 Key Source Code Highlights — 18
- **CHAPTER 4** DEPLOYMENT, VERSION CONTROL, AND TESTING — **20**
  - 4.1 GitHub Repository and Commit History Evidence — 20
  - 4.2 Supabase Production Configuration — 20
  - 4.3 Vercel Live Deployment and Environment Variables Security — 21
  - 4.4 Functional, Security (RLS), and Usability Testing Matrix — 21
- **CHAPTER 5** USER MANUAL, CONCLUSION, AND RECOMMENDATIONS — **24**
  - 5.1 Accessing the Application — 24
  - 5.2 Standard User Guide — 24
  - 5.3 Administrator Guide — 25
  - 5.4 Conclusion — 26
  - 5.5 Recommendations for Future Enhancement — 27
- **APPENDICES** SUPPORTING TECHNICAL ARTIFACTS — **28**
  - Appendix A: Complete SQL Schema and RLS Script (`schema.sql`) — 28
  - Appendix B: Approved Project Proposal Form — 33
  - Appendix C: Instructor Evaluation Test Credentials — 34
  - Appendix D: References and Development Tools — 34
  - Appendix E (Optional): Partner / Client Acceptance and Feedback Form — 35

---

## LIST OF FIGURES

| Figure No. | Figure Title | Source / File Reference | Page |
|---|---|---|---|
| Figure 2.1 | Crow's Foot Entity-Relationship Diagram (ERD) | `docs/screenshots/erd-crows-foot.png` (`docs/erd.dbml`) | 7 |
| Figure 3.1 | System Architecture and Data Flow Diagram | `docs/screenshots/architecture-diagram.png` | 15 |
| Figure 3.2 | Desktop Responsive User Interface Screenshot | `docs/screenshots/landing-hero-live.png` & `tracks-mobility-3d.png` | 18 |
| Figure 3.3 | Mobile Responsive User Interface Screenshot | `docs/screenshots/mobile-375-ui.png` (`375×812`) | 18 |
| Figure 4.1 | GitHub Commit History Evidence | `docs/screenshots/github-commit-history.png` | 20 |
| Figure 5.1 | Standard User Workflow Screenshots | `docs/screenshots/login-google-oauth.png` | 25 |
| Figure 5.2 | Administrator Dashboard & Management Screenshots | `docs/screenshots/admin-checkin.png` & `admin-schedule-hours.png` | 26 |

---

## LIST OF TABLES

| Table No. | Table Title | Page |
|---|---|---|
| Table 1.1 | System User Roles and Permissions Matrix | 4 |
| Table 2.1 | Database Normalization Summary (UNF to 3NF) | 7 |
| Table 2.2 | Complete Data Dictionary | 10 |
| Table 2.3 | Supabase Row Level Security (RLS) Policy Matrix | 12 |
| Table 3.1 | Technology Stack Overview | 14 |
| Table 4.1 | Vercel Environment Variables & Security Scope | 21 |
| Table 4.2 | Functional, Security (RLS), and Usability Test Matrix | 23 |

---

# CHAPTER 1  
# INTRODUCTION

### 1.1 Background of the Study
Small-group fitness and movement studios rely on strict room capacities, transparent membership validity, clear booking and cancellation deadlines, and reliable front-desk attendance checks. When a movement studio manages schedules, member rosters, and workout guidance manually across spreadsheets, paper sign-in sheets, and messaging apps, daily operations experience frequent coordination failures: classes exceed mat capacity (`8–16 mats`), expired or unactivated memberships are accidentally admitted, sessions remain open on the timetable even when an instructor is on leave, and early-morning cancellation rules become ambiguous.

**SOLACE Movement Studio** (City of Mati, Davao Oriental; operating daily `5:00 AM – 9:00 PM Asia/Manila`) addresses these operational gaps through a unified, database-driven web platform. SOLACE combines a calm, accessible member interface—equipped with an interactive **Three.js 3D anatomical exercise guide** across six training disciplines—with an isolated 11-module staff administration console backed directly by **Supabase PostgreSQL**, **Row Level Security (RLS)**, and **PL/pgSQL business-rule triggers**.

### 1.2 Statement of the Problem
Small-group studio operations face five concrete software and database management problems:
1. **Concurrency Overbooking and Duplicate Reservations:** Without row-level locking and composite uniqueness in the database, concurrent requests can reserve more spots than a room holds or book the same member twice into one class.
2. **Manual Membership Validity and Quota Tracking:** Relying on staff to visually check expiration dates and monthly session limits causes revenue leakage and scheduling disputes, while storing pre-computed expiry dates creates update anomalies.
3. **Uncontrolled Front-Desk Check-Ins and Operating-Hours Violations:** Checking members in without validating studio hours (`5:00 AM – 9:00 PM Asia/Manila`), check-in time windows (`-30m` to `+15m`), or active non-leave coach availability risks unstaffed or unsafe classes.
4. **Weak Client-Only Authorization:** Frontend route checks alone do not stop unauthorized users from querying other members' bookings or modifying catalog tables via direct REST API calls.
5. **Misleading or Inaccessible Exercise Guidance:** Members attempting unfamiliar movements without clear regressions, posture alignment cues, or interactive viewing angles risk poor form and injury.

### 1.3 Objectives of the Project
**General Objective:**  
Design, model, implement, and deploy **SOLACE**, a full-stack Gym Membership, Class Scheduling, and 3D Exercise Guidance Web Application backed by normalized Supabase PostgreSQL storage and hosted live on Vercel.

**Specific Objectives:**
1. **Relational Database Design (3NF & Integrity):** Model core entities (`membership_plans`, `profiles`, `trainers`, `classes`, `class_schedules`, and M:N junction `bookings`) in Third Normal Form with strict foreign key delete behaviors (`CASCADE`, `RESTRICT`, `SET NULL`), `CHECK` constraints, and zero redundant derived columns.
2. **Database Security & Automation (RLS, Views & Triggers):** Enforce Row Level Security policies across all tables (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) paired with `SECURITY DEFINER` triggers preventing overbooking, plan rule violations, self-role escalation, and late cancellations.
3. **Authenticated Web Application & RBAC:** Implement email/password and **Google OAuth 2.0** sign-in via Supabase Auth, isolating `/app/*` (Member Portal) from `/admin/*` (Admin Console) in React 19 and TypeScript.
4. **Interactive User Experience & Domain Rules:** Deliver six audited exercise tracks with procedural **Three.js 3D (`Male / Female`) demos**, post-login build-type class matching, real-time timetable search/filters, and single-source-of-truth domain rules for `Asia/Manila` hours (`siteConfig.ts`) and coach-gated check-in (`checkInRules.ts`).
5. **Cloud Deployment & Verification:** Version changes incrementally in GitHub (`Micwho-dev/solace-studio`), deploy production builds to Vercel (`https://solace-studio-alpha.vercel.app`), and verify database, API, security, and responsive UI workflows across desktop and mobile viewports.

### 1.4 Scope and Limitations
**Scope:**
- **Public Showcase (`/`):** Floating hide-on-scroll header, Hero with quick track jump chips, Philosophy accordion, interactive 6-track discipline picker (`Muscle Building`, `Yoga`, `Calisthenics`, `Pilates`, `HIIT`, `Mobility`) with 40+ single-named exercises and procedural Three.js 3D demos, live timetable preview, Philippine Peso (`PHP`) plans (`Drop-In Pass ₱299`, `Starter 4 ₱899`, `Studio 8 ₱1,499`, `Solace Unlimited ₱2,199`), City of Mati map card with live Manila Open/Closed status, and footer GitHub credit.
- **Member Portal (`/app/*`):** Sign-up/login (Email & Google OAuth), post-login `"Personalize your training"` build-matching wizard, Member Dashboard, interactive 14-day Timetable with keyword/discipline/level/trainer filters and instant reservation/cancellation, My Bookings, Plans, and Profile management.
- **Admin Console (`/admin/*`):** 11 staff management modules (`Dashboard`, `Members`, `Memberships`, `Schedule`, `Bookings`, `Check-in`, `Coaches`, `Payments`, `Announcements`, `Reports`, `Settings`), read-only `"View as member"` preview mode, CSV export, and confirmation modals (`ConfirmDialog`).

**Limitations:**
- Payment tier selection and admin payment records simulate Philippine Peso (`PHP`) transactions without a live external payment gateway webhook (e.g., PayMongo/GCash).
- Exercise guidance provides standard coaching cues, regressions, and safety warnings without personalized medical, rehabilitative, or caloric prescriptions; clinical concerns explicitly defer to qualified professionals.
- Seed data uses anonymized demonstration identities (`@example.test`, `member@solace.studio`, `admin@solace.studio`) alongside the project owner's Google Admin test account (`reguladanoelmico@gmail.com`).

### 1.5 System Users and Roles
Table 1.1 summarizes the user roles enforced by both the React Router guards and Supabase PostgreSQL Row Level Security.

| Role Name | Description | Key Capabilities & Restrictions |
|---|---|---|
| **Admin (`admin`)** | Studio Owner / Front-Desk Manager (`admin@solace.studio`, `reguladanoelmico@gmail.com`) | Routed strictly to `/admin/*`; full CRUD on classes, schedules, plans, coaches, and announcements; manages member status (`Active`, `Frozen`, `Expired`, `Not activated`); operates coach-gated Front-Desk Check-In; edits studio hours and holiday closures; accesses KPI summary views (`dashboard_summary`); blocked from accidental member actions unless explicitly entering read-only `"View as member"` preview mode. |
| **Standard User / Member (`user`)** | Registered Studio Member (via Email Signup or Google OAuth) | Routed to `/app/*`; completes optional post-login training build wizard; browses public and authenticated timetable (`class_availability`); books future sessions only when holding an active, unexpired plan within monthly quotas; cancels own bookings up to 2 hours prior (or 9:00 PM prior evening for `5:00 AM` classes); reads/updates own `profiles` and `bookings` rows only; blocked from `/admin/*` routes and cannot alter `role`. |

### 1.6 Partner Business or Individual Profile (Optional)
Not Applicable — Independent Project (using anonymized seed records and studio simulation data for SOLACE Movement Studio, City of Mati).

---

# CHAPTER 2  
# DATABASE DESIGN AND MODELING

### 2.1 Business Rules
The relational schema and operational modules of SOLACE enforce the following exact domain rules:
1. **Unique User Identity & Default Role:** Every authenticated user in `auth.users` maps 1:1 to one row in `public.profiles`. Signups initialize with `role = 'user'`, except designated server-side admin emails (`admin@solace.studio`, `reguladanoelmico@gmail.com`) handled inside `SECURITY DEFINER` trigger `handle_new_user()`. Non-admins cannot self-elevate roles (`guard_profile_role_change()`).
2. **Active Membership Prerequisite & Dynamic Expiry:** A member may book only when holding an assigned `membership_plan_id` whose plan has `is_active = true` and whose account is `'Active'`. Validity expires dynamically at `membership_started_on + membership_plans.duration_days` without storing a redundant expiry column.
3. **Monthly Class Quota Enforcement:** If `membership_plans.monthly_class_limit` is non-null, confirmed bookings (`status IN ('booked', 'attended')`) within the schedule's calendar month must remain strictly below `monthly_class_limit`. `NULL` denotes unlimited monthly bookings.
4. **M:N Uniqueness & Capacity Protection:** A member may hold at most one booking record per scheduled class (`UNIQUE(profile_id, class_schedule_id)`), and confirmed bookings for any schedule may never exceed `class_schedules.capacity` (`8–16 mats`), serialized using `SELECT ... FOR UPDATE` row locking inside `check_booking_capacity()`.
5. **Cancellation Cutoff & Early-Morning Clamp:** Members cannot cancel or delete a booking inside `2 hours` before `class_schedules.starts_at`. When `starts_at - 2h` falls prior to the `05:00 AM` studio opening time, the application clamps the deadline to **`9:00 PM` the previous evening**. Administrators remain exempt for operational adjustments.
6. **Single-Source Operating Hours (`05:00–21:00 Asia/Manila`):** Classes may not start before `05:00`, start at/after `21:00`, or finish after `21:00` (exact `21:00` ending allowed). Coach shifts share the `05:00–21:00` constraint.
7. **Coach-Availability Check-In Gate:** Front-desk check-in requires an open studio in `Asia/Manila`, a session within `-30m` to `+15m` of start (never before `05:00 AM`), an active non-leave non-conflicting coach marked `'on_duty'`, and an `'Active'` member holding an un-checked `'Booked'` reservation with remaining class credits.
8. **Referential Integrity on Catalog History:** Deleting `classes` or `trainers` referenced by schedules is blocked (`ON DELETE RESTRICT`); retiring a membership plan sets `profiles.membership_plan_id` to `NULL` (`ON DELETE SET NULL`) without erasing member accounts.

### 2.2 Entity-Relationship Diagram (Crow's Foot Notation)
Figure 2.1 shows the normalized 6-table Crow's Foot Entity-Relationship Diagram matching `supabase/schema.sql` (`docs/erd.dbml`):
- `membership_plans (1)` ──< `profiles (0..N)`
- `profiles (1)` ──< `bookings (0..N)`
- `class_schedules (1)` ──< `bookings (0..N)` *(resolving M:N between members and scheduled sessions)*
- `classes (1)` ──< `class_schedules (0..N)`
- `trainers (1)` ──< `class_schedules (0..N)`

![Crow's Foot Entity-Relationship Diagram](screenshots/erd-crows-foot.png)

**Figure 2.1:** Crow's Foot Entity-Relationship Diagram of the SOLACE Database (`docs/screenshots/erd-crows-foot.png`)

### 2.3 Normalization Process (1NF to 3NF)
Table 2.1 traces the transformation of an unnormalized studio booking spreadsheet (`StudioSheet`) into six 3NF relations.

| Normal Form | Transformation / Rule Applied | Resulting Table Structure |
|---|---|---|
| **UNF** | Raw unnormalized spreadsheet containing multi-valued repeating booking tuples per member and redundant calculated expiry. | `StudioSheet(member_id, member_name, member_email, member_phone, plan_name, plan_price, plan_duration_days, plan_monthly_limit, plan_started_on, plan_expires_on, booked_classes_list)` |
| **1NF** | Eliminate repeating `booked_classes_list` groups into atomic columns; assign unique PK (`booking_id`) and candidate key `(member_id, schedule_id)`; drop derived `plan_expires_on` & `spots_left`. | `BookingFlat(booking_id, member_id, member_name, member_email, member_phone, role, plan_id, plan_name, plan_price, plan_duration_days, plan_monthly_limit, plan_started_on, schedule_id, class_id, class_title, class_category, class_level, duration_minutes, trainer_id, trainer_name, trainer_specialty, starts_at, capacity, room, schedule_status, booking_status, booked_at)` |
| **2NF** | Remove partial dependencies on `(member_id, schedule_id)` by separating member/plan data and schedule/class/trainer data, leaving relationship attributes in M:N junction `bookings`. | `MemberWithPlan(id, full_name, email, phone, role, membership_plan_id, plan_name, price_php, duration_days, monthly_class_limit, description, is_active, membership_started_on, created_at)`<br>`ScheduleWithClassAndTrainer(id, class_id, class_title, category, description, level, duration_minutes, trainer_id, trainer_name, specialty, bio, is_active, starts_at, capacity, room, status)`<br>`bookings(id, profile_id, class_schedule_id, status, booked_at)` |
| **3NF** | Remove transitive dependencies (`membership_plan_id -> plan attributes`, `class_id -> class attributes`, `trainer_id -> trainer attributes`) into independent tables where every non-key attribute depends solely on its PK. | 1. `membership_plans(id, name, price_php, duration_days, monthly_class_limit, description, is_active, created_at)`<br>2. `profiles(id, full_name, email, phone, role, membership_plan_id, membership_started_on, preferred_category, created_at)`<br>3. `trainers(id, full_name, specialty, bio, is_active, created_at)`<br>4. `classes(id, title, category, description, level, duration_minutes)`<br>5. `class_schedules(id, class_id, trainer_id, starts_at, capacity, room, status)`<br>6. `bookings(id, profile_id, class_schedule_id, status, booked_at)` |

**Table 2.1:** Database Normalization Summary (UNF to 3NF)

### 2.4 Data Dictionary
Table 2.2 defines every table, column, PostgreSQL type, constraint, and purpose deployed in `public` schema.

| Table Name | Column Name | Data Type | Constraints / Keys | Description |
|---|---|---|---|---|
| `membership_plans` | `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | Unique membership tier identifier |
| `membership_plans` | `name` | `TEXT` | `NOT NULL`, `UNIQUE`, `CHECK` | Plan title (e.g., `Studio 8`) |
| `membership_plans` | `price_php` | `NUMERIC(10,2)` | `NOT NULL`, `CHECK (price_php >= 0)` | Monthly/pass price in Philippine Pesos |
| `membership_plans` | `duration_days` | `INT` | `NOT NULL`, `CHECK (duration_days > 0)` | Plan validity duration in days |
| `membership_plans` | `monthly_class_limit` | `INT` | `NULLABLE`, `CHECK (> 0)` | Monthly booking cap (`NULL` = unlimited) |
| `membership_plans` | `description` | `TEXT` | `NOT NULL`, `DEFAULT ''` | Editorial summary of plan benefits |
| `membership_plans` | `is_active` | `BOOLEAN` | `NOT NULL`, `DEFAULT true` | Controls whether plan is offered |
| `membership_plans` | `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT now()` | Record creation timestamp |
| `profiles` | `id` | `UUID` | `PK`, `FK -> auth.users(id) ON DELETE CASCADE` | Links 1:1 with Supabase Auth user UUID |
| `profiles` | `full_name` | `TEXT` | `NOT NULL`, `CHECK` | Display name of member or admin |
| `profiles` | `email` | `TEXT` | `NOT NULL`, `UNIQUE`, `CHECK` | Account email address |
| `profiles` | `phone` | `TEXT` | `NULLABLE` | Optional contact phone number |
| `profiles` | `role` | `TEXT` | `NOT NULL`, `DEFAULT 'user'`, `CHECK ('admin','user')` | RBAC authorization role |
| `profiles` | `membership_plan_id` | `UUID` | `NULLABLE`, `FK -> membership_plans(id) ON DELETE SET NULL`, Indexed | Assigned membership tier |
| `profiles` | `membership_started_on` | `DATE` | `NULLABLE` | Start date for dynamic expiry calculation |
| `profiles` | `preferred_category` | `TEXT` | `NULLABLE`, `CHECK` | Saved primary training discipline |
| `profiles` | `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT now()` | Profile creation timestamp |
| `trainers` | `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | Unique coach identifier |
| `trainers` | `full_name` | `TEXT` | `NOT NULL`, `CHECK` | Instructor full name |
| `trainers` | `specialty` | `TEXT` | `NOT NULL`, `CHECK` | Primary discipline specialty |
| `trainers` | `bio` | `TEXT` | `NOT NULL`, `DEFAULT ''` | Instructor biography |
| `trainers` | `is_active` | `BOOLEAN` | `NOT NULL`, `DEFAULT true` | Active coaching roster flag |
| `trainers` | `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT now()` | Record creation timestamp |
| `classes` | `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | Unique class template identifier |
| `classes` | `title` | `TEXT` | `NOT NULL`, `CHECK` | Class title (e.g., `Morning Slow Flow`) |
| `classes` | `category` | `TEXT` | `NOT NULL`, `CHECK` | Discipline (`Muscle Building`, `Yoga`, `Calisthenics`, `Strength`, `Pilates`, `HIIT`, `Mobility`) |
| `classes` | `description` | `TEXT` | `NOT NULL`, `DEFAULT ''` | Class catalog description |
| `classes` | `level` | `TEXT` | `NOT NULL`, `CHECK ('beginner','intermediate','advanced')` | Difficulty level |
| `classes` | `duration_minutes` | `INT` | `NOT NULL`, `CHECK (> 0)` | Session length in minutes |
| `class_schedules` | `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | Scheduled session identifier |
| `class_schedules` | `class_id` | `UUID` | `NOT NULL`, `FK -> classes(id) ON DELETE RESTRICT`, Indexed | Class template reference |
| `class_schedules` | `trainer_id` | `UUID` | `NOT NULL`, `FK -> trainers(id) ON DELETE RESTRICT`, Indexed | Assigned trainer reference |
| `class_schedules` | `starts_at` | `TIMESTAMPTZ` | `NOT NULL`, Indexed | Session start date and time |
| `class_schedules` | `capacity` | `INT` | `NOT NULL`, `CHECK (> 0)` | Maximum confirmed spots (`8–16 mats`) |
| `class_schedules` | `room` | `TEXT` | `NOT NULL`, `CHECK` | Studio room (`Room A · Linen`, etc.) |
| `class_schedules` | `status` | `TEXT` | `NOT NULL`, `DEFAULT 'scheduled'`, `CHECK` | `scheduled`, `cancelled`, or `completed` |
| `bookings` | `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | Surrogate booking identifier |
| `bookings` | `profile_id` | `UUID` | `NOT NULL`, `FK -> profiles(id) ON DELETE CASCADE`, Indexed | Booking owner UUID |
| `bookings` | `class_schedule_id` | `UUID` | `NOT NULL`, `FK -> class_schedules(id) ON DELETE CASCADE`, Indexed | Target class session UUID |
| `bookings` | `status` | `TEXT` | `NOT NULL`, `DEFAULT 'booked'`, `CHECK` | `booked`, `cancelled`, `attended`, or `no_show` |
| `bookings` | `booked_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT now()` | Booking creation timestamp |
| *(bookings unique)* | *(composite)* | `UNIQUE` | `UNIQUE(profile_id, class_schedule_id)` | Prevents duplicate reservations per session |

**Table 2.2:** Complete Data Dictionary (`public` Schema)

### 2.5 Relational Schema and Supabase Implementation
The database script (`supabase/schema.sql`) is written idempotently using `CREATE EXTENSION IF NOT EXISTS pgcrypto;` and explicit `DROP` statements at the top so it deploys cleanly in Supabase's PostgreSQL 17 SQL Editor. Foreign keys enforce `ON DELETE CASCADE` on `profiles.id -> auth.users.id`, `bookings.profile_id -> profiles.id`, and `bookings.class_schedule_id -> class_schedules.id`; `ON DELETE SET NULL` on `profiles.membership_plan_id`; and `ON DELETE RESTRICT` on `class_schedules.class_id` and `class_schedules.trainer_id` to protect historical schedules. Non-unique B-tree indexes cover every foreign key plus `class_schedules.starts_at` for fast range queries.

### 2.6 Row Level Security (RLS) Policy Matrix
Row Level Security is enabled (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`) on all six tables, backed by `SECURITY DEFINER`, `STABLE` helper functions `public.is_admin()` and `public.get_my_role()` (`SET search_path = public`) so queries on `profiles` never cause infinite RLS recursion.

| Table Name | Policy Name | Operation | Target Role | USING / WITH CHECK Expression Summary |
|---|---|---|---|---|
| `membership_plans` | `membership_plans_select_all` | `SELECT` | `anon`, `authenticated` | `USING (true)` (public pricing catalog) |
| `membership_plans` | `membership_plans_insert_admin` | `INSERT` | `authenticated` | `WITH CHECK (public.is_admin())` |
| `membership_plans` | `membership_plans_update_admin` | `UPDATE` | `authenticated` | `USING (public.is_admin()) WITH CHECK (public.is_admin())` |
| `membership_plans` | `membership_plans_delete_admin` | `DELETE` | `authenticated` | `USING (public.is_admin())` |
| `profiles` | `profiles_select_own_or_admin` | `SELECT` | `authenticated` | `USING (auth.uid() = id OR public.is_admin())` |
| `profiles` | `profiles_insert_own_or_admin` | `INSERT` | `authenticated` | `WITH CHECK ((auth.uid() = id AND role = 'user') OR public.is_admin())` |
| `profiles` | `profiles_update_own_or_admin` | `UPDATE` | `authenticated` | `USING (auth.uid() = id OR public.is_admin()) WITH CHECK (public.is_admin() OR (auth.uid() = id AND role = public.get_my_role()))` |
| `profiles` | `profiles_delete_admin` | `DELETE` | `authenticated` | `USING (public.is_admin())` |
| `trainers` | `trainers_select_all` | `SELECT` | `anon`, `authenticated` | `USING (true)` (public trainer catalog) |
| `trainers` | `trainers_insert_admin` / `_update_admin` / `_delete_admin` | `INSERT/UPDATE/DELETE` | `authenticated` | `public.is_admin()` |
| `classes` | `classes_select_all` | `SELECT` | `anon`, `authenticated` | `USING (true)` (public class catalog) |
| `classes` | `classes_insert_admin` / `_update_admin` / `_delete_admin` | `INSERT/UPDATE/DELETE` | `authenticated` | `public.is_admin()` |
| `class_schedules` | `class_schedules_select_all` | `SELECT` | `anon`, `authenticated` | `USING (true)` (public timetable preview) |
| `class_schedules` | `class_schedules_insert_admin` / `_update_admin` / `_delete_admin` | `INSERT/UPDATE/DELETE` | `authenticated` | `public.is_admin()` |
| `bookings` | `bookings_select_own_or_admin` | `SELECT` | `authenticated` | `USING (auth.uid() = profile_id OR public.is_admin())` |
| `bookings` | `bookings_insert_own_or_admin` | `INSERT` | `authenticated` | `WITH CHECK (auth.uid() = profile_id OR public.is_admin())` |
| `bookings` | `bookings_update_own_or_admin` | `UPDATE` | `authenticated` | `USING (auth.uid() = profile_id OR public.is_admin()) WITH CHECK (auth.uid() = profile_id OR public.is_admin())` |
| `bookings` | `bookings_delete_own_or_admin` | `DELETE` | `authenticated` | `USING (auth.uid() = profile_id OR public.is_admin())` |

**Table 2.3:** Supabase Row Level Security (RLS) Policy Matrix

### 2.7 SQL Views, Triggers, and Stored Functions
SOLACE defines two **`WITH (security_invoker = true)`** views (`class_availability` and `dashboard_summary`) so aggregate availability and KPI cards never bypass caller RLS, alongside five trigger functions (`handle_new_user`, `guard_profile_role_change`, `check_booking_capacity`, `check_booking_plan_rules`, and `check_booking_cancel_cutoff`) whose direct RPC execution is revoked from `PUBLIC, anon, authenticated`.

**Listing 2.1: Implemented SQL View and Trigger Snippets**

```sql
-- Dynamic timetable availability view (computes spots_left without stored redundancy)
CREATE VIEW public.class_availability
WITH (security_invoker = true) AS
SELECT
  cs.id AS schedule_id,
  cs.class_id,
  cs.trainer_id,
  c.title,
  c.category,
  c.description,
  c.level,
  c.duration_minutes,
  t.full_name AS trainer_name,
  t.specialty AS trainer_specialty,
  cs.starts_at,
  cs.capacity,
  cs.room,
  cs.status,
  public.get_schedule_booked_count(cs.id) AS booked_count,
  GREATEST(cs.capacity - public.get_schedule_booked_count(cs.id), 0) AS spots_left
FROM public.class_schedules cs
JOIN public.classes c ON c.id = cs.class_id
JOIN public.trainers t ON t.id = cs.trainer_id;

-- Overbooking trigger with FOR UPDATE row serialization
CREATE OR REPLACE FUNCTION public.check_booking_capacity()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_capacity INT; v_status TEXT; v_starts_at TIMESTAMPTZ; v_confirmed_count INT;
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NOT (OLD.status NOT IN ('booked', 'attended') AND NEW.status IN ('booked', 'attended')) THEN
      RETURN NEW;
    END IF;
  ELSIF NEW.status NOT IN ('booked', 'attended') THEN
    RETURN NEW;
  END IF;

  SELECT capacity, status, starts_at INTO v_capacity, v_status, v_starts_at
  FROM public.class_schedules WHERE id = NEW.class_schedule_id FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Class schedule does not exist.'; END IF;
  IF v_status <> 'scheduled' THEN RAISE EXCEPTION 'This class session is % and cannot be booked.', v_status; END IF;
  IF v_starts_at <= now() THEN RAISE EXCEPTION 'Cannot book a class that has already started or passed.'; END IF;

  SELECT COUNT(*)::INT INTO v_confirmed_count
  FROM public.bookings WHERE class_schedule_id = NEW.class_schedule_id
    AND status IN ('booked', 'attended') AND (TG_OP = 'INSERT' OR id <> NEW.id);

  IF v_confirmed_count >= v_capacity THEN
    RAISE EXCEPTION 'This class is full (% of % spots taken).', v_confirmed_count, v_capacity;
  END IF;
  RETURN NEW;
END;
$$;
```

---

# CHAPTER 3  
# SYSTEM ARCHITECTURE AND WEB IMPLEMENTATION

### 3.1 Technology Stack Overview

| Layer | Technology / Service | Version / Purpose |
|---|---|---|
| Frontend Framework | React (`react`, `react-dom`), React Router (`react-router-dom`), TypeScript | `19.0.0`, `7.2.0`, `5.7.3` — Strict typed component architecture and client-side RBAC routing |
| Build Tooling | Vite (`vite`, `@vitejs/plugin-react`) | `7.3.8` (`^4.3.4` plugin) — Fast bundling and code splitting (`react`, `motion`, `three`, `supabase`) |
| Styling & Motion | Tailwind CSS v4 (`@tailwindcss/vite`), Motion (`motion`), Lucide React (`lucide-react`) | `4.0.9`, `12.4.7`, `0.475.0` — Semantic light/dark CSS tokens (`tokens.css`) and reduced-motion-safe UI |
| 3D Graphics | Three.js (`three`, `@types/three`) | `0.187.0` — Procedural WebGL anatomical figures (`Male` / `Female`) and POV controls |
| Backend & Database | Supabase (PostgreSQL 17, Auth, PostgREST, RLS, `@supabase/supabase-js`) | `2.49.1` — Normalized storage, email + Google OAuth 2.0 authentication, triggers & views |
| Version Control | Git & GitHub (`Micwho-dev/solace-studio`) | `42` commits on `main` across iterative build phases |
| Cloud Hosting | Vercel (`https://solace-studio-alpha.vercel.app`) | Automated CI/CD builds, immutable asset caching, and SPA history fallback (`vercel.json`) |

**Table 3.1:** Technology Stack Overview

### 3.2 System Architecture and Data Flow
SOLACE separates the presentation layer (hosted as a Vite SPA on Vercel) from Supabase's managed PostgreSQL and GoTrue authentication services. Public requests fetch catalog rows (`membership_plans`, `trainers`, `class_availability`) using the public `anon` key under read-only RLS policies, while authenticated mutations send short-lived JWTs evaluated by PostgreSQL RLS and `BEFORE`/`AFTER` triggers before committing.

![System Architecture and Request Flow Diagram](screenshots/architecture-diagram.png)

**Figure 3.1:** System Architecture and Request Flow Diagram (`docs/screenshots/architecture-diagram.png`)

### 3.3 Project Directory Structure

**Listing 3.1: Repository Folder Structure**

```text
solace-studio/
  index.html
  package.json
  vercel.json
  docs/
    erd.dbml
    normalization.md
    data-dictionary.md
    rls-matrix.md
    business-rules.md
    test-matrix.md
    defense-notes.md
    thesis-drafts.md
    SOLACE-Unified-Final-Project-Paper.md
    screenshots/
  supabase/
    schema.sql
    seed.sql
    rls_tests.sql
  src/
    App.tsx
    main.tsx
    styles/
      index.css
      tokens.css
    lib/
      supabase.ts
      auth.tsx
      siteConfig.ts
      checkInRules.ts
      bodyTypeMatching.ts
      trainingTracks.ts
      trainingProfileContext.tsx
      adminStoreContext.tsx
      adminMockData.ts
      hooks.ts
      images.ts
      theme.tsx
      toast.tsx
      types.ts
    components/
      auth/ (AdminRoute.tsx, ProtectedRoute.tsx, GoogleAuthButton.tsx)
      booking/ (BookingActionButton.tsx, ExerciseBoxSelector.tsx)
      landing/ (HeroSection, PhilosophySection, ClassesIndexSection, ExerciseDemoPanel,
                ExerciseMotionDemo, ThreeStageCanvas, exerciseRig3d, anatomyMeshBuilder,
                TimetablePreviewSection, TrainersSection, PlansSection, FooterSection)
      layout/ (LandingHeader.tsx, AppLayout.tsx, AdminLayout.tsx)
      personalization/ (PersonalizeModal.tsx, BuildIllustrations.tsx)
      ui/ (BrandLogo, ConfirmDialog, CountUpNumber, EditorialImage, Modal, ThemeToggle)
    pages/
      Landing.tsx
      Login.tsx
      Signup.tsx
      app/ (Dashboard.tsx, Timetable.tsx, MyBookings.tsx, Plans.tsx, Profile.tsx)
      admin/ (Overview.tsx, Members.tsx, Memberships.tsx, Schedules.tsx, Bookings.tsx,
              CheckIn.tsx, Coaches.tsx, Payments.tsx, Announcements.tsx, Reports.tsx, Settings.tsx)
```

### 3.4 Authentication and Role-Based Access Control (RBAC)
Authentication (`src/lib/auth.tsx`) integrates **Supabase Auth** with session persistence (`persistSession: true`, `autoRefreshToken: true`, `detectSessionInUrl: true`). Users sign in via email/password (`signInWithPassword`), register via `signUp`, or click **Continue with Google** (`GoogleAuthButton.tsx` calling `signInWithOAuth` with `prompt: 'select_account'`). After authentication, `loadProfileWithRetry` fetches the user's `profiles` row (including a non-privileged fallback insert if a profile row is absent) and strips trailing OAuth `#` artifacts. Route wrappers strictly enforce RBAC:
- `ProtectedRoute`: Redirects guests to `/login` preserving target route, allows members into `/app/*`, and redirects admins to `/admin` unless in read-only `"View as member"` preview mode.
- `AdminRoute`: Redirects non-admin users back to `/app` with a staff-only notification toast.

### 3.5 Core CRUD Modules and Business Logic
- **Member Portal (`/app/*`):** Members view plan usage (`/app`), reserve/cancel classes on `/app/timetable` with optimistic spot updates and rollback on PostgreSQL trigger errors, inspect attendance status (`/app/bookings`), choose/renew PHP plans & primary exercise track (`/app/plans`), and update profile/training preferences (`/app/profile`). Upon first login, `PersonalizeModal` recommends the top 3 timetable sessions matching body build, goals, experience level, and figure preference (`Male` / `Female`) with zero dietary or medical claims.
- **Admin Console (`/admin/*`):** Eleven dedicated modules manage studio operations end-to-end: Dashboard analytics, Member drawer CRUD + CSV export, Membership tier lifecycle, Weekly Schedule CRUD constrained by `SITE.hours`, Booking waitlist promotion & attendance marking, Front-Desk Check-In gated by `evaluateCoachAvailability` and `evaluateMemberCheckIn`, Coach roster/availability (`05:00–21:00`), Payments ledger & refunds, Announcements, Reports, and editable Settings & holiday closures. Destructive actions require confirmation through `ConfirmDialog`.

### 3.6 Search, Filtering, and Summary Dashboard
`/app/timetable` combines a snap-scrollable 14-day selector with debounced (`280ms`) keyword search and filters (discipline, level, trainer) backed by `class_availability` (`src/lib/hooks.ts`). Member and Admin dashboards animate KPI metrics via `CountUpNumber` (respecting `prefers-reduced-motion`). Admin `/admin/members`, `/admin/bookings`, and `/admin/payments` add table sorting, pagination, multi-filter pills, and instant CSV export (`downloadCsv`).

### 3.7 Responsive Design Implementation
Layouts adapt from 1-column mobile stacks (`375px`) with collapsible navigation drawers and touch-friendly `44px+` controls to multi-column desktop grids (`1280px+`) using CSS grid/flexbox breakpoints and `tokens.css` variables.

![Desktop Live Production Interface](screenshots/landing-hero-live.png)

![Interactive Discipline Cards and 3D Exercise Anatomy Demo](screenshots/tracks-mobility-3d.png)

**Figure 3.2:** Desktop Viewport (`1280px+`) Interface Screenshots (`docs/screenshots/landing-hero-live.png` & `tracks-mobility-3d.png`)

![Mobile 375px Live Interface](screenshots/mobile-375-ui.png)

**Figure 3.3:** Mobile Viewport (`375px`) Responsive Layout Screenshot (`docs/screenshots/mobile-375-ui.png`)

### 3.8 Key Source Code Highlights
The following excerpts illustrate SOLACE's pure domain rule enforcement (`siteConfig.ts`) and RBAC route guard (`AdminRoute.tsx`):

```ts
// src/lib/siteConfig.ts — Early-morning 2-hour cancellation clamp in Asia/Manila
export function getCancellationCutoffInfo(
  startMinutes: number,
  operatingHours: StudioOperatingHours = SITE.hours
): { cutoffLabel: string; clampedToPreviousEvening: boolean } {
  const openMins = parseHHMM(operatingHours.open); // 05:00 -> 300
  const rawCutoff = startMinutes - 120;
  if (rawCutoff < openMins) {
    return {
      cutoffLabel: `${formatMinutes12h(parseHHMM(operatingHours.close))} the evening before`,
      clampedToPreviousEvening: true,
    };
  }
  return { cutoffLabel: `${formatMinutes12h(rawCutoff)} (2h before class)`, clampedToPreviousEvening: false };
}
```

```tsx
// src/components/auth/AdminRoute.tsx — Enforces staff-only /admin/* access
export function AdminRoute() {
  const { user, profile, loading, isAdmin } = useAuth();
  const location = useLocation();
  if (loading || (user && !profile)) return <SkeletonLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!isAdmin) return <Navigate to="/app" replace />;
  return <Outlet />;
}
```

---

# CHAPTER 4  
# DEPLOYMENT, VERSION CONTROL, AND TESTING

### 4.1 GitHub Repository and Commit History Evidence
All source code, SQL scripts, and documentation are tracked in GitHub at **`https://github.com/Micwho-dev/solace-studio`** (`main` branch, **42 incremental commits** as of commit `8ccb3e7`), including schema milestones, UI polish, 3D anatomy modeling, operating-hours enforcement, audit updates, Vercel deployment, and Google OAuth authentication.

![GitHub Commit History](screenshots/github-commit-history.png)

**Figure 4.1:** GitHub Insights / Commit History Screenshot (`docs/screenshots/github-commit-history.png`)

### 4.2 Supabase Production Configuration
The production Supabase project (`fboqsuafnkfthuslxhsy`) runs `supabase/schema.sql` and `supabase/seed.sql` with RLS active on all six tables. Under **Authentication → URL Configuration**, **Site URL** is set to `https://solace-studio-alpha.vercel.app` with **Redirect URLs** allowing `https://solace-studio-alpha.vercel.app/**` and `http://localhost:5173/**`. Under **Sign In / Providers → Google**, Google OAuth is enabled using the dedicated Google Cloud **`SOLACE Web`** Web Application Client ID and Client Secret pointing back to `https://fboqsuafnkfthuslxhsy.supabase.co/auth/v1/callback`. Trigger `handle_new_user()` assigns `'admin'` automatically on the server for `admin@solace.studio` and `reguladanoelmico@gmail.com`.

### 4.3 Vercel Live Deployment and Environment Variables Security
SOLACE is deployed live on Vercel (**`https://solace-studio-alpha.vercel.app`**, deployment `dpl_4r4DtBiYupf59xXe7T8HriB3ddcz`, state `READY`) with Production Deployment Protection open to public visitors while keeping preview builds protected (`ssoProtection.deploymentType = "preview"`). Table 4.1 documents every environment variable configured in Vercel.

| Variable Name | Configured In | Exposed to Browser? | Purpose |
|---|---|---|---|
| `VITE_SUPABASE_URL` | Vercel Env Vars + `.env.local` | Yes (Public URL) | Connects the Vite client bundle to the project's Supabase API & Auth endpoint |
| `VITE_SUPABASE_ANON_KEY` | Vercel Env Vars + `.env.local` | Yes (Public Anon Key; Protected by RLS) | Authenticates browser REST/Auth requests under PostgreSQL Row Level Security |

**Table 4.1:** Vercel Environment Variables & Security Scope  
*(Security Note: The Supabase `service_role` secret key is never stored in `.env.local`, GitHub, or Vercel client variables.)*

### 4.4 Functional, Security (RLS), and Usability Testing Matrix
Table 4.2 summarizes all 25 test cases verified across `supabase/rls_tests.sql` (`BEGIN ... ROLLBACK` transactions on PostgreSQL 17), production Vite compilation (`tsc -b && vite build` in `6.48s`), and headless Chromium checks (`1280×800` and `375×812`) with zero console errors.

| Test ID | Module / Role | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| `TC-01` | Auth / Guest | Access `/app` or `/app/timetable` without logging in | Redirected to `/login` preserving intended destination | Redirected cleanly to `/login` on live Vercel site | PASS |
| `TC-02` | RLS / Member | Member A attempts to `SELECT` Member B's bookings (`bookings`) | `0` rows returned (`bookings_select_own_or_admin`) | `0` rows returned in `rls_tests.sql` | PASS |
| `TC-03` | RLS / Member | Member A attempts to `INSERT` a booking using Member B's `profile_id` | Rejected by RLS (`insufficient_privilege`) | Blocked cleanly in PostgreSQL | PASS |
| `TC-04` | Trigger / Member | Member attempts `UPDATE profiles SET role = 'admin'` | Blocked by `guard_profile_role_change()` & RLS `WITH CHECK` | Exception raised; role unchanged | PASS |
| `TC-05` | RLS / Member | Member attempts DML (`INSERT`/`UPDATE`/`DELETE`) on catalog tables | Blocked across `classes`, `trainers`, `class_schedules`, `membership_plans` | Blocked (`insufficient_privilege` / `0` rows) | PASS |
| `TC-06` | RLS / Admin | Admin queries all `profiles` and `bookings` | Returns all rows (`is_admin() = true`) | Full roster returned cleanly | PASS |
| `TC-07` | Trigger / Capacity | Concurrent or excess booking on full `class_schedule` | Rejected with capacity error message | Rejected: `"This class is full (1 of 1 spots taken)."` | PASS |
| `TC-08` | Constraint / Unique | Member inserts second booking for identical `(profile_id, class_schedule_id)` | Rejected by `bookings_profile_schedule_unique` | Rejected with `unique_violation` | PASS |
| `TC-09` | Trigger / Plan Rules | Member with `membership_plan_id IS NULL` books class | Rejected by `check_booking_plan_rules()` | Rejected: `"You need an active membership plan before booking a class."` | PASS |
| `TC-10` | Trigger / Expiry | Member with expired plan (`started_on + duration_days < class date`) books | Rejected dynamically without stored expiry column | Rejected: `"Your plan has expired. Please renew to book."` | PASS |
| `TC-11` | Trigger / Quota | Member exceeds `monthly_class_limit` (2nd booking on `Drop-In Pass`) | Rejected by monthly count check | Rejected: `"You have used all 1 classes in your Drop-In Pass plan this month."` | PASS |
| `TC-12` | Trigger / Cutoff | Member cancels within 2 hours of class start vs Admin cancel | Member blocked; Admin allowed | Member rejected (`"Cancellations close 2 hours before class."`); Admin succeeded | PASS |
| `TC-13` | Trigger / Status | Member books schedule with `status = 'cancelled'` | Rejected by `check_booking_capacity()` | Rejected: `"This class session is cancelled and cannot be booked."` | PASS |
| `TC-14` | RBAC / Routing | Member opens `/admin/*`; Admin opens `/app/*` | Member redirected to `/app` with toast; Admin stays in `/admin` (preview mode optional) | Cross-role routes strictly isolated | PASS |
| `TC-15` | CRUD / Admin | Admin creates/edits schedule, toggles coach duty, refunds, confirms dialog | Persists cleanly; `ConfirmDialog` protects destructive actions | Verified across `/admin/*` pages (`0` errors) | PASS |
| `TC-16` | Search & Filter | Debounced keyword search & category/level filters on `/app/timetable` | Queries `class_availability` accurately and updates seat counts | Live booking (`10 -> 9 spots left`) & cancel (`9 -> 10`) verified on Vercel | PASS |
| `TC-17` | Responsive UI | Render `/`, `/app/timetable`, `/admin/checkin` at `375px` and `1280px` | Zero horizontal overflow (`scrollWidth <= clientWidth`) | Clean stacking and mobile navigation drawer | PASS |
| `TC-18` | Theme & A11y | Toggle Dark/Light theme, reload, keyboard Tab/Enter, reduced motion | Persists theme cleanly; visible focus outlines; zero yellow tokens | Verified in Dark & Light modes | PASS |
| `TC-19` | Studio Hours | Schedules, coach shifts, and Settings enforce `05:00–21:00 Asia/Manila` | Out-of-bounds slots blocked; changing open time flags conflicting classes | `07:00 AM` classes flagged immediately on change | PASS |
| `TC-20` | Check-In / Coach | Toggle `"Coach on duty"` OFF or pick on-leave coach in `/admin/checkin` | Roster locks (`Check-in paused: no coach available`); substitute coach unlocks | Verified on live Vercel `/admin/checkin` | PASS |
| `TC-21` | Check-In / Member | Inspect `Frozen`, `Expired`, `Not activated` accounts in Quick Lookup | Check-in button disabled with inline reason until activated | Blocked cleanly with explicit reasons | PASS |
| `TC-22` | Onboarding | Logged-out guest clicks `Reserve a class` -> logs in -> Personalize modal | Redirects to login with saved intent; post-login wizard returns Top 3 classes | Verified live on `https://solace-studio-alpha.vercel.app` | PASS |
| `TC-23` | 3D Demos | Expand audited exercises across 6 tracks (`Goblet Squat`, `L-Sit`, `Frog Stand`) | Accurate `Male / Female` WebGL rigs, tempo labels, `0` WebGL errors | Verified locally and live (`0` console errors) | PASS |
| `TC-24` | Landing / Map | Hero track chips, Philosophy accordion, Studio 8 highlight, City of Mati map | Copy/PHP pricing intact; Manila Open/Closed indicator updates | `Open now` / `Opens at 5:00 AM` & `Micwho-dev` link verified | PASS |
| `TC-25` | Google OAuth & Live | Click `Continue with Google` on live Vercel `/login` & `/signup` | Initiates Supabase Google OAuth redirect with `prompt=select_account`; SQL trigger promotes `reguladanoelmico@gmail.com` | Redirect verified live (`0` console errors); SQL trigger applied | PASS |

**Table 4.2:** Functional, Security (RLS), and Usability Testing Matrix

---

# CHAPTER 5  
# USER MANUAL, CONCLUSION, AND RECOMMENDATIONS

### 5.1 Accessing the Application
1. Open any desktop or mobile browser and go to **`https://solace-studio-alpha.vercel.app`**.
2. Browse featured disciplines, interactive **3D exercise demos** (with `Male / Female` toggle and camera angles), coaches, timetable preview, membership plans (`PHP`), and City of Mati operating hours (`Mon–Sun · 5:00 AM – 9:00 PM`).
3. Click **Log in** or **Reserve a class** in the header to sign in with email/password or click **Continue with Google**.

### 5.2 Standard User Guide
1. **Register / Sign In:** On `/signup` or `/login`, create an account, click **Continue with Google**, or click **Fill Member** for demo testing.
2. **Personalize Training Profile (First Login):** Choose your closest build (`Lean`, `Athletic`, `Solid`, or `Not sure / Mixed` quiz), goals, level, and demo figure preference (`Male` / `Female`), then review your top 3 class recommendations.
3. **Select a Plan & Track:** Open **Plans** (`/app/plans`) to pick a membership tier (`Drop-In Pass`, `Starter 4`, `Studio 8`, or `Solace Unlimited`) and preferred exercise discipline.
4. **Book & Manage Sessions:** Open **Timetable** (`/app/timetable`), search or filter by discipline/level/coach/date, and click **Book**. Cancel freely under **My Bookings** (`/app/bookings`) up to `2 hours` before class (`9:00 PM` prior evening for `5:00 AM` sessions).

![Member Login & Google OAuth Flow](screenshots/login-google-oauth.png)

**Figure 5.1:** Standard User Sign-In Interface (`docs/screenshots/login-google-oauth.png`)

### 5.3 Administrator Guide
1. **Access Admin Console:** Log in with an administrator account (`admin@solace.studio` or Google Admin `reguladanoelmico@gmail.com`) to enter `/admin` (`ADMIN CONSOLE`). Use **View as member** anytime for a read-only member preview.
2. **Manage Schedules & Studio Hours:** In **Schedule** (`/admin/schedules`) and **Settings** (`/admin/settings`), create classes strictly inside `5:00 AM – 9:00 PM Asia/Manila` or add holiday/special hours; review any flagged schedule conflicts before saving.
3. **Front-Desk Check-In (`/admin/checkin`):** Verify the studio is open, ensure the assigned coach is toggled **Coach on duty: ON** (or click **Assign substitute coach** if on leave), then check in eligible `'Active'` members from **Quick Member Lookup** or **Today's Class Roster**.
4. **Members, Plans, Payments & Reports:** Review member profiles, activate pending plans, export CSV reports, publish studio announcements, and confirm destructive changes via dialog prompts.

![Admin Front-Desk Check-In Console](screenshots/admin-checkin.png)

![Admin Schedule Modal Enforcing 05:00-21:00 Asia/Manila Hours](screenshots/admin-schedule-hours.png)

**Figure 5.2:** Administrator Front-Desk Check-In & Scheduling Interfaces (`docs/screenshots/admin-checkin.png` & `admin-schedule-hours.png`)

### 5.4 Conclusion
**SOLACE** successfully fulfills both Web Development and Database Management objectives by pairing a refined React + TypeScript + Three.js web interface with a normalized 3NF Supabase PostgreSQL backend. Database invariants—capacity locking, dynamic plan expiration, monthly quotas, tenant isolation via RLS, and role-change protection—work together with pure client rule modules (`siteConfig.ts`, `checkInRules.ts`) to prevent double-booking, unstaffed check-ins, and privilege escalation, deployed reliably in production at `https://solace-studio-alpha.vercel.app`.

### 5.5 Recommendations for Future Enhancement
1. **Live Payment Gateway Webhooks:** Integrate PayMongo or Stripe webhooks to automatically activate Philippine Peso (`PHP`) memberships upon payment confirmation.
2. **Automated Class & Cutoff Notifications:** Use Supabase Edge Functions with email/SMS alerts 2 hours before class start (and evening reminders for `5:00 AM` sessions).
3. **QR Member Pass Check-In:** Add scannable member QR passes inside `/app/profile` linked directly to `/admin/checkin`.
4. **Database Audit Log Table:** Record immutable check-in, role-change, and refund events in a dedicated audit table with PDF report exports.

---

# APPENDICES  
# SUPPORTING TECHNICAL ARTIFACTS

## Appendix A: Complete SQL Schema and RLS Script (`schema.sql`)

```sql
-- =============================================================================
-- SOLACE (System #9: Gym Membership & Fitness Class Booking App)
-- File: supabase/schema.sql
-- Purpose: Idempotent 3NF PostgreSQL schema, RLS policies, triggers, and views.
-- Run top-to-bottom in the Supabase SQL Editor.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 0. CLEANUP
DROP VIEW IF EXISTS public.dashboard_summary;
DROP VIEW IF EXISTS public.class_availability;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

DROP TABLE IF EXISTS public.bookings CASCADE;
DROP TABLE IF EXISTS public.class_schedules CASCADE;
DROP TABLE IF EXISTS public.classes CASCADE;
DROP TABLE IF EXISTS public.trainers CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TABLE IF EXISTS public.membership_plans CASCADE;

DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;
DROP FUNCTION IF EXISTS public.is_admin() CASCADE;
DROP FUNCTION IF EXISTS public.get_my_role() CASCADE;
DROP FUNCTION IF EXISTS public.get_schedule_booked_count(UUID) CASCADE;
DROP FUNCTION IF EXISTS public.guard_profile_role_change() CASCADE;
DROP FUNCTION IF EXISTS public.check_booking_capacity() CASCADE;
DROP FUNCTION IF EXISTS public.check_booking_plan_rules() CASCADE;
DROP FUNCTION IF EXISTS public.check_booking_cancel_cutoff() CASCADE;

-- 1. TABLES (3NF, explicit PK/FK/UNIQUE/CHECK/NOT NULL, no calculated columns)
CREATE TABLE public.membership_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE CHECK (char_length(trim(name)) > 0),
  price_php NUMERIC(10, 2) NOT NULL CHECK (price_php >= 0),
  duration_days INT NOT NULL CHECK (duration_days > 0),
  monthly_class_limit INT CHECK (monthly_class_limit IS NULL OR monthly_class_limit > 0),
  description TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) > 0),
  email TEXT NOT NULL UNIQUE CHECK (char_length(trim(email)) > 0),
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  membership_plan_id UUID REFERENCES public.membership_plans(id) ON DELETE SET NULL,
  membership_started_on DATE,
  preferred_category TEXT CHECK (
    preferred_category IS NULL
    OR preferred_category IN ('Muscle Building', 'Yoga', 'Calisthenics', 'Strength', 'Pilates', 'HIIT', 'Mobility')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.trainers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) > 0),
  specialty TEXT NOT NULL CHECK (char_length(trim(specialty)) > 0),
  bio TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
  category TEXT NOT NULL CHECK (category IN ('Muscle Building', 'Yoga', 'Calisthenics', 'Strength', 'Pilates', 'HIIT', 'Mobility')),
  description TEXT NOT NULL DEFAULT '',
  level TEXT NOT NULL CHECK (level IN ('beginner', 'intermediate', 'advanced')),
  duration_minutes INT NOT NULL CHECK (duration_minutes > 0)
);

CREATE TABLE public.class_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE RESTRICT,
  trainer_id UUID NOT NULL REFERENCES public.trainers(id) ON DELETE RESTRICT,
  starts_at TIMESTAMPTZ NOT NULL,
  capacity INT NOT NULL CHECK (capacity > 0),
  room TEXT NOT NULL CHECK (char_length(trim(room)) > 0),
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'cancelled', 'completed'))
);

CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  class_schedule_id UUID NOT NULL REFERENCES public.class_schedules(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'booked' CHECK (status IN ('booked', 'cancelled', 'attended', 'no_show')),
  booked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT bookings_profile_schedule_unique UNIQUE (profile_id, class_schedule_id)
);

-- 2. INDEXES
CREATE INDEX idx_profiles_membership_plan_id ON public.profiles(membership_plan_id);
CREATE INDEX idx_class_schedules_class_id ON public.class_schedules(class_id);
CREATE INDEX idx_class_schedules_trainer_id ON public.class_schedules(trainer_id);
CREATE INDEX idx_class_schedules_starts_at ON public.class_schedules(starts_at);
CREATE INDEX idx_bookings_profile_id ON public.bookings(profile_id);
CREATE INDEX idx_bookings_class_schedule_id ON public.bookings(class_schedule_id);

-- 3. SECURITY HELPER FUNCTIONS
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.get_schedule_booked_count(p_schedule_id UUID)
RETURNS INT LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COUNT(*)::INT FROM public.bookings
  WHERE class_schedule_id = p_schedule_id AND status IN ('booked', 'attended');
$$;

-- 4. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.membership_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trainers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY membership_plans_select_all ON public.membership_plans FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY membership_plans_insert_admin ON public.membership_plans FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY membership_plans_update_admin ON public.membership_plans FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY membership_plans_delete_admin ON public.membership_plans FOR DELETE TO authenticated USING (public.is_admin());

CREATE POLICY profiles_select_own_or_admin ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id OR public.is_admin());
CREATE POLICY profiles_insert_own_or_admin ON public.profiles FOR INSERT TO authenticated WITH CHECK ((auth.uid() = id AND role = 'user') OR public.is_admin());
CREATE POLICY profiles_update_own_or_admin ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (public.is_admin() OR (auth.uid() = id AND role = public.get_my_role()));
CREATE POLICY profiles_delete_admin ON public.profiles FOR DELETE TO authenticated USING (public.is_admin());

CREATE POLICY trainers_select_all ON public.trainers FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY trainers_insert_admin ON public.trainers FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY trainers_update_admin ON public.trainers FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY trainers_delete_admin ON public.trainers FOR DELETE TO authenticated USING (public.is_admin());

CREATE POLICY classes_select_all ON public.classes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY classes_insert_admin ON public.classes FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY classes_update_admin ON public.classes FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY classes_delete_admin ON public.classes FOR DELETE TO authenticated WITH CHECK (public.is_admin());

CREATE POLICY class_schedules_select_all ON public.class_schedules FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY class_schedules_insert_admin ON public.class_schedules FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY class_schedules_update_admin ON public.class_schedules FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY class_schedules_delete_admin ON public.class_schedules FOR DELETE TO authenticated USING (public.is_admin());

CREATE POLICY bookings_select_own_or_admin ON public.bookings FOR SELECT TO authenticated USING (auth.uid() = profile_id OR public.is_admin());
CREATE POLICY bookings_insert_own_or_admin ON public.bookings FOR INSERT TO authenticated WITH CHECK (auth.uid() = profile_id OR public.is_admin());
CREATE POLICY bookings_update_own_or_admin ON public.bookings FOR UPDATE TO authenticated
  USING (auth.uid() = profile_id OR public.is_admin())
  WITH CHECK (auth.uid() = profile_id OR public.is_admin());
CREATE POLICY bookings_delete_own_or_admin ON public.bookings FOR DELETE TO authenticated USING (auth.uid() = profile_id OR public.is_admin());

-- 5. TRIGGERS & GUARD FUNCTIONS
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(
      NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''),
      NULLIF(trim(NEW.raw_user_meta_data->>'name'), ''),
      NULLIF(split_part(COALESCE(NEW.email, ''), '@', 1), ''),
      'New Member'
    ),
    NEW.email,
    CASE
      WHEN lower(trim(COALESCE(NEW.email, ''))) IN ('admin@solace.studio', 'reguladanoelmico@gmail.com')
        THEN 'admin'
      ELSE 'user'
    END
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.guard_profile_role_change()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
      RAISE EXCEPTION 'Permission denied: members cannot change their own role.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_guard_profile_role_change
  BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.guard_profile_role_change();

CREATE OR REPLACE FUNCTION public.check_booking_capacity()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_capacity INT; v_status TEXT; v_starts_at TIMESTAMPTZ; v_confirmed_count INT;
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NOT (OLD.status NOT IN ('booked', 'attended') AND NEW.status IN ('booked', 'attended')) THEN RETURN NEW; END IF;
  ELSIF NEW.status NOT IN ('booked', 'attended') THEN
    RETURN NEW;
  END IF;

  SELECT capacity, status, starts_at INTO v_capacity, v_status, v_starts_at
  FROM public.class_schedules WHERE id = NEW.class_schedule_id FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Class schedule does not exist.'; END IF;
  IF v_status <> 'scheduled' THEN RAISE EXCEPTION 'This class session is % and cannot be booked.', v_status; END IF;
  IF v_starts_at <= now() THEN RAISE EXCEPTION 'Cannot book a class that has already started or passed.'; END IF;

  SELECT COUNT(*)::INT INTO v_confirmed_count FROM public.bookings
  WHERE class_schedule_id = NEW.class_schedule_id AND status IN ('booked', 'attended') AND (TG_OP = 'INSERT' OR id <> NEW.id);

  IF v_confirmed_count >= v_capacity THEN
    RAISE EXCEPTION 'This class is full (% of % spots taken).', v_confirmed_count, v_capacity;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_01_check_booking_capacity
  BEFORE INSERT OR UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.check_booking_capacity();

CREATE OR REPLACE FUNCTION public.check_booking_plan_rules()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_plan_id UUID; v_started_on DATE; v_plan RECORD; v_starts_at TIMESTAMPTZ; v_monthly_count INT;
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NOT (OLD.status NOT IN ('booked', 'attended') AND NEW.status IN ('booked', 'attended')) THEN RETURN NEW; END IF;
  ELSIF NEW.status NOT IN ('booked', 'attended') THEN
    RETURN NEW;
  END IF;

  IF public.is_admin() THEN RETURN NEW; END IF;

  SELECT membership_plan_id, membership_started_on INTO v_plan_id, v_started_on
  FROM public.profiles WHERE id = NEW.profile_id;
  IF v_plan_id IS NULL THEN RAISE EXCEPTION 'You need an active membership plan before booking a class.'; END IF;

  SELECT name, duration_days, monthly_class_limit, is_active INTO v_plan
  FROM public.membership_plans WHERE id = v_plan_id;
  IF NOT FOUND OR NOT v_plan.is_active THEN
    RAISE EXCEPTION 'Your current membership plan is inactive. Please choose an active plan.';
  END IF;

  SELECT starts_at INTO v_starts_at FROM public.class_schedules WHERE id = NEW.class_schedule_id;
  IF v_started_on IS NULL OR (v_started_on + v_plan.duration_days) < v_starts_at::DATE THEN
    RAISE EXCEPTION 'Your plan has expired. Please renew to book.';
  END IF;

  IF v_plan.monthly_class_limit IS NOT NULL THEN
    SELECT COUNT(*)::INT INTO v_monthly_count
    FROM public.bookings b JOIN public.class_schedules cs ON cs.id = b.class_schedule_id
    WHERE b.profile_id = NEW.profile_id AND b.status IN ('booked', 'attended')
      AND date_trunc('month', cs.starts_at) = date_trunc('month', v_starts_at)
      AND (TG_OP = 'INSERT' OR b.id <> NEW.id);
    IF v_monthly_count >= v_plan.monthly_class_limit THEN
      RAISE EXCEPTION 'You have used all % classes in your % plan this month.', v_plan.monthly_class_limit, v_plan.name;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_02_check_booking_plan_rules
  BEFORE INSERT OR UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.check_booking_plan_rules();

CREATE OR REPLACE FUNCTION public.check_booking_cancel_cutoff()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  cancel_cutoff CONSTANT INTERVAL := interval '2 hours';
  v_starts_at TIMESTAMPTZ;
BEGIN
  IF auth.uid() IS NULL OR public.is_admin() THEN
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF OLD.status IS DISTINCT FROM 'cancelled' AND NEW.status = 'cancelled' THEN
      SELECT starts_at INTO v_starts_at FROM public.class_schedules WHERE id = OLD.class_schedule_id;
      IF v_starts_at - now() < cancel_cutoff THEN RAISE EXCEPTION 'Cancellations close 2 hours before class.'; END IF;
    END IF;
    RETURN NEW;
  END IF;

  IF TG_OP = 'DELETE' THEN
    SELECT starts_at INTO v_starts_at FROM public.class_schedules WHERE id = OLD.class_schedule_id;
    IF v_starts_at - now() < cancel_cutoff THEN RAISE EXCEPTION 'Cancellations close 2 hours before class.'; END IF;
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_03_check_booking_cancel_cutoff_upd BEFORE UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.check_booking_cancel_cutoff();
CREATE TRIGGER trg_04_check_booking_cancel_cutoff_del BEFORE DELETE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.check_booking_cancel_cutoff();

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.guard_profile_role_change() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.check_booking_capacity() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.check_booking_plan_rules() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.check_booking_cancel_cutoff() FROM PUBLIC, anon, authenticated;

-- 6. VIEWS
CREATE VIEW public.class_availability WITH (security_invoker = true) AS
SELECT
  cs.id AS schedule_id, cs.class_id, cs.trainer_id, c.title, c.category, c.description, c.level,
  c.duration_minutes, t.full_name AS trainer_name, t.specialty AS trainer_specialty,
  cs.starts_at, cs.capacity, cs.room, cs.status,
  public.get_schedule_booked_count(cs.id) AS booked_count,
  GREATEST(cs.capacity - public.get_schedule_booked_count(cs.id), 0) AS spots_left
FROM public.class_schedules cs
JOIN public.classes c ON c.id = cs.class_id
JOIN public.trainers t ON t.id = cs.trainer_id;

CREATE VIEW public.dashboard_summary WITH (security_invoker = true) AS
SELECT
  (SELECT COUNT(*)::INT FROM public.profiles p JOIN public.membership_plans mp ON mp.id = p.membership_plan_id
   WHERE p.role = 'user' AND mp.is_active = true AND p.membership_started_on IS NOT NULL
     AND (p.membership_started_on + mp.duration_days) >= CURRENT_DATE) AS active_members,
  (SELECT COUNT(*)::INT FROM public.bookings b JOIN public.class_schedules cs ON cs.id = b.class_schedule_id
   WHERE b.status IN ('booked', 'attended') AND cs.starts_at::DATE = CURRENT_DATE) AS bookings_today,
  (SELECT COUNT(*)::INT FROM public.class_schedules cs
   WHERE cs.status = 'scheduled' AND cs.starts_at >= now() AND cs.starts_at < now() + interval '7 days') AS upcoming_classes_week,
  (SELECT COALESCE(ROUND(100.0 * SUM(public.get_schedule_booked_count(cs.id))::NUMERIC / NULLIF(SUM(cs.capacity), 0), 1), 0)
   FROM public.class_schedules cs WHERE cs.status = 'scheduled' AND cs.starts_at >= now() AND cs.starts_at < now() + interval '7 days') AS fill_rate_pct,
  (SELECT COALESCE(SUM(mp.price_php), 0)::NUMERIC(12, 2) FROM public.profiles p JOIN public.membership_plans mp ON mp.id = p.membership_plan_id
   WHERE p.role = 'user' AND mp.is_active = true AND p.membership_started_on IS NOT NULL
     AND (p.membership_started_on + mp.duration_days) >= CURRENT_DATE) AS revenue_estimate_php;
```

---

## Appendix B: Approved Project Proposal Form

| Proposal Field | Student Entry |
|---|---|
| Proposed System Title | SOLACE: A Full-Stack Gym Membership, Class Scheduling, and 3D Exercise Guidance Web Application |
| Problem Statement Summary | Small-group fitness studios face class overbooking, manual membership expiration errors, unchecked check-ins when coaches or studio hours conflict, and lack of accessible form guidance. SOLACE solves these via a 3NF Supabase PostgreSQL database with RLS and triggers paired with a React + Three.js web platform. |
| Target User Roles (2+) | Studio Administrator (`admin`), Standard Member (`user`) |
| Proposed Tables (5-6+) | `membership_plans`, `profiles`, `trainers`, `classes`, `class_schedules`, and M:N junction `bookings` (6 tables total) |
| Partner Business / Individual (Optional) | None (Independent) |
| Partner Representative & Contact (Optional) | N/A |
| Phase 1 Approval Signature & Date | Approved by: _____________________ Date: _____________ |

---

## Appendix C: Instructor Evaluation Test Credentials

Use the dedicated demo accounts below (or the quick-fill buttons on `/login`) to test role-based features on `https://solace-studio-alpha.vercel.app/login`:

| Role | Demo Email | Demo Password | Notes |
|---|---|---|---|
| **Admin** | `admin@solace.studio` *(or Google OAuth: `reguladanoelmico@gmail.com`)* | `SolaceAdmin2026!` | Full `/admin/*` access (11 modules, Schedule, Coach Check-In, Settings) |
| **Standard User** | `member@solace.studio` *(or any Google/Sign-up account)* | `SolaceMember2026!` | Member portal access (`/app/*`, own profile & bookings only; active Studio 8 plan) |

---

## Appendix D: References and Development Tools

- Supabase Documentation (PostgreSQL, Auth, Google OAuth, Row Level Security) — https://supabase.com/docs
- Vercel Documentation (Deployments & Environment Variables) — https://vercel.com/docs
- React, TypeScript & Vite Documentation — https://react.dev | https://vite.dev
- Three.js Documentation (`WebGLRenderer`, procedural geometry & skeletal animation) — https://threejs.org/docs
- Tailwind CSS v4 & Motion Documentation — https://tailwindcss.com | https://motion.dev
- ERD Tool Used: dbdiagram.io (`docs/erd.dbml`) — https://dbdiagram.io

---

## Appendix E (Optional): Partner / Client Acceptance and Feedback Form

*(Independent project — delete Appendix E prior to book binding if required by your instructor.)*

| Partner Acceptance Field | Details / Sign-Off |
|---|---|
| Partner Business / Individual Name | Not Applicable — Independent Project |
| Partner Representative & Role | N/A |
| Student Developer Name & ID | Noel Mico Regulada \| 2024-1423 |
| Live System Demonstrated | SOLACE (https://solace-studio-alpha.vercel.app) |
| Partner Feedback on Usability & Fit | N/A |
| Data Privacy Confirmation | `[x]` Confirmed only anonymized mock/demo records are stored in the project database. |
| Partner Signature & Date | Signature: ___________________________ Date: _______________ |
