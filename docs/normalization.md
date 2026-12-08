# SOLACE — Database Normalization (UNF → 1NF → 2NF → 3NF)

This document traces the normalization of the SOLACE gym membership and fitness class booking dataset from an unnormalized studio spreadsheet (UNF) into Third Normal Form (3NF).

---

## 1. Unnormalized Form (UNF)

Imagine the studio originally tracked bookings in a single spreadsheet:

`StudioSheet(member_id, member_name, member_email, member_phone, plan_name, plan_price, plan_duration_days, plan_monthly_limit, plan_started_on, plan_expires_on, booked_classes_list)`

Where `booked_classes_list` is a repeating group containing multiple booked sessions per member, such as:  
`[("Morning Slow Flow | Yoga | 60m | Elena Navarro | 2026-12-10 08:00 | Room A | booked"), ("Tempo Strength Lab | Strength | 55m | Sora Takahashi | 2026-12-11 18:00 | Studio C | booked")]`

**Anomalies in UNF:**
- **Repeating groups:** Multiple bookings packed into one cell (`booked_classes_list`).
- **Insertion anomaly:** Cannot add a new class, trainer, or plan without inventing a dummy member booking.
- **Update anomaly:** Changing a trainer's name or a plan's price requires editing every booking row where they appear.
- **Deletion anomaly:** Deleting a member's last booking erases the only record of that class or trainer.
- **Derived data stored:** `plan_expires_on` is calculated from `plan_started_on + plan_duration_days` and can fall out of sync.

---

## 2. First Normal Form (1NF)

**Rule:** Eliminate repeating groups and multi-valued attributes; ensure every column holds an atomic value and every row is uniquely identifiable.

We flatten `booked_classes_list` into individual columns and rows, assigning a composite or surrogate key `(member_id, schedule_id)` (with surrogate `booking_id` plus `UNIQUE(member_id, schedule_id)`):

`BookingFlat(booking_id, member_id, member_name, member_email, member_phone, role, plan_id, plan_name, plan_price, plan_duration_days, plan_monthly_limit, plan_started_on, schedule_id, class_id, class_title, class_category, class_level, duration_minutes, trainer_id, trainer_name, trainer_specialty, starts_at, capacity, room, schedule_status, booking_status, booked_at)`

**Why 1NF is achieved:**
- Every attribute is atomic (no comma-separated lists or nested tuples).
- Every row has a unique primary key (`booking_id`, plus natural candidate key `(member_id, schedule_id)`).
- Derived `plan_expires_on` and `spots_left` are removed so only base facts are stored.

**Remaining issues (Partial & Transitive Dependencies):**
If viewed by the natural composite key `(member_id, schedule_id)`:
- Member and plan details depend *only* on `member_id` (partial dependency).
- Class, trainer, and session details depend *only* on `schedule_id` (partial dependency).

---

## 3. Second Normal Form (2NF)

**Rule:** Must be in 1NF, and every non-key attribute must be **fully functionally dependent** on the entire primary key (no partial dependencies on part of a composite candidate key).

We split attributes that depend only on `member_id` or only on `schedule_id` into separate entities, leaving `bookings` as the M:N junction table whose attributes (`status`, `booked_at`) depend on the *whole* pair `(profile_id, class_schedule_id)`:

1. **Member-side relation:**  
   `MemberWithPlan(id, full_name, email, phone, role, membership_plan_id, plan_name, price_php, duration_days, monthly_class_limit, plan_description, plan_is_active, membership_started_on, created_at)`
2. **Schedule-side relation:**  
   `ScheduleWithClassAndTrainer(id, class_id, class_title, category, class_description, level, duration_minutes, trainer_id, trainer_name, trainer_specialty, trainer_bio, trainer_is_active, starts_at, capacity, room, status)`
3. **M:N Junction relation:**  
   `bookings(id, profile_id, class_schedule_id, status, booked_at)` with `UNIQUE(profile_id, class_schedule_id)`.

**Why 2NF is achieved:**
- In `bookings`, `status` and `booked_at` depend on the full `(profile_id, class_schedule_id)` relationship (a member's attendance status for *that specific session*).
- Neither `MemberWithPlan` nor `ScheduleWithClassAndTrainer` has partial dependencies because each has a single-column primary key (`id`).

**Remaining issue (Transitive Dependencies):**
- In `MemberWithPlan`: `id → membership_plan_id → {plan_name, price_php, duration_days, monthly_class_limit, plan_description, plan_is_active}`. Plan attributes depend transitively on `id` via `membership_plan_id`.
- In `ScheduleWithClassAndTrainer`:
  - `id → class_id → {class_title, category, class_description, level, duration_minutes}` (transitive dependency via `class_id`).
  - `id → trainer_id → {trainer_name, trainer_specialty, trainer_bio, trainer_is_active}` (transitive dependency via `trainer_id`).

---

## 4. Third Normal Form (3NF)

**Rule:** Must be in 2NF, and **no transitive dependencies** exist (every non-key attribute depends *only* on the primary key: *"the key, the whole key, and nothing but the key"*).

We extract each transitively dependent group into its own table, leaving only foreign keys in `profiles` and `class_schedules`:

1. `membership_plans(id, name, price_php, duration_days, monthly_class_limit, description, is_active, created_at)`
2. `profiles(id, full_name, email, phone, role, membership_plan_id, membership_started_on, created_at)`
3. `trainers(id, full_name, specialty, bio, is_active, created_at)`
4. `classes(id, title, category, description, level, duration_minutes)`
5. `class_schedules(id, class_id, trainer_id, starts_at, capacity, room, status)`
6. `bookings(id, profile_id, class_schedule_id, status, booked_at)`

**Verification of 3NF:**
- **No multi-valued columns:** Every field is atomic.
- **No partial dependencies:** All 6 tables have single-column PKs, and `bookings` stores only relationship-specific attributes (`status`, `booked_at`) for `(profile_id, class_schedule_id)`.
- **No transitive dependencies:**
  - Changing a plan's `price_php` updates one row in `membership_plans`.
  - Changing a class's `duration_minutes` updates one row in `classes`.
  - Updating a trainer's `specialty` updates one row in `trainers`.
- **No stored derived attributes:** Plan expiry (`membership_started_on + duration_days`) and available spots (`capacity - booked_count`) are computed dynamically via triggers and the `class_availability` / `dashboard_summary` SQL views.
