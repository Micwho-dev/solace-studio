# SOLACE — Data Dictionary

All tables live in the `public` schema of PostgreSQL (Supabase).

---

## 1. `membership_plans`
Defines the subscription tiers members can enroll in.

| Column | Data Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier for the membership plan |
| `name` | `TEXT` | `NOT NULL`, `UNIQUE`, `CHECK (char_length(trim(name)) > 0)` | Display name of the plan (e.g., `Studio 8`) |
| `price_php` | `NUMERIC(10,2)` | `NOT NULL`, `CHECK (price_php >= 0)` | Plan price in Philippine Pesos (PHP) |
| `duration_days` | `INT` | `NOT NULL`, `CHECK (duration_days > 0)` | Validity length in days from `membership_started_on` |
| `monthly_class_limit` | `INT` | `NULLABLE`, `CHECK (monthly_class_limit IS NULL OR monthly_class_limit > 0)` | Max bookings per calendar month (`NULL` = unlimited) |
| `description` | `TEXT` | `NOT NULL`, `DEFAULT ''` | Editorial summary of plan benefits |
| `is_active` | `BOOLEAN` | `NOT NULL`, `DEFAULT true` | Whether the plan is currently offered to members |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT now()` | Timestamp when the plan was created |

---

## 2. `profiles`
Application profile extending `auth.users` (1:1). Automatically populated on signup via `handle_new_user()`.

| Column | Data Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY`, `FK -> auth.users(id) ON DELETE CASCADE` | Matches Supabase Auth user UUID |
| `full_name` | `TEXT` | `NOT NULL`, `CHECK (char_length(trim(full_name)) > 0)` | Member or admin display name |
| `email` | `TEXT` | `NOT NULL`, `UNIQUE`, `CHECK (char_length(trim(email)) > 0)` | Account email address |
| `phone` | `TEXT` | `NULLABLE` | Optional contact phone number |
| `role` | `TEXT` | `NOT NULL`, `DEFAULT 'user'`, `CHECK (role IN ('admin', 'user'))` | Authorization role (`admin` or `user`) |
| `membership_plan_id` | `UUID` | `NULLABLE`, `FK -> membership_plans(id) ON DELETE SET NULL`, Indexed | Currently selected membership plan |
| `membership_started_on` | `DATE` | `NULLABLE` | Start date used to compute plan expiry dynamically |
| `preferred_category` | `TEXT` | `NULLABLE`, `CHECK` | Member's selected primary exercise track (`Muscle Building`, `Yoga`, `Calisthenics`, etc.) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT now()` | Profile creation timestamp |

---

## 3. `trainers`
Studio instructors who lead scheduled classes.

| Column | Data Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier for the trainer |
| `full_name` | `TEXT` | `NOT NULL`, `CHECK (char_length(trim(full_name)) > 0)` | Trainer's full name |
| `specialty` | `TEXT` | `NOT NULL`, `CHECK (char_length(trim(specialty)) > 0)` | Primary discipline or coaching focus |
| `bio` | `TEXT` | `NOT NULL`, `DEFAULT ''` | Short editorial biography |
| `is_active` | `BOOLEAN` | `NOT NULL`, `DEFAULT true` | Whether trainer is active on the studio roster |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT now()` | Record creation timestamp |

---

## 4. `classes`
Reusable class definitions (what the class is, independent of when it runs).

| Column | Data Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier for the class template |
| `title` | `TEXT` | `NOT NULL`, `CHECK (char_length(trim(title)) > 0)` | Class title (e.g., `Morning Slow Flow`) |
| `category` | `TEXT` | `NOT NULL`, `CHECK (category IN ('Muscle Building', 'Yoga', 'Calisthenics', 'Strength', 'Pilates', 'HIIT', 'Mobility'))` | Movement discipline category |
| `description` | `TEXT` | `NOT NULL`, `DEFAULT ''` | Class overview shown on catalog and landing page |
| `level` | `TEXT` | `NOT NULL`, `CHECK (level IN ('beginner', 'intermediate', 'advanced'))` | Recommended experience level |
| `duration_minutes` | `INT` | `NOT NULL`, `CHECK (duration_minutes > 0)` | Session length in minutes |

---

## 5. `class_schedules`
Specific dated/timed sessions on the studio timetable.

| Column | Data Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique identifier for the scheduled session |
| `class_id` | `UUID` | `NOT NULL`, `FK -> classes(id) ON DELETE RESTRICT`, Indexed | References the class template |
| `trainer_id` | `UUID` | `NOT NULL`, `FK -> trainers(id) ON DELETE RESTRICT`, Indexed | References the assigned instructor |
| `starts_at` | `TIMESTAMPTZ` | `NOT NULL`, Indexed | Session start date and time (with timezone) |
| `capacity` | `INT` | `NOT NULL`, `CHECK (capacity > 0)` | Maximum number of confirmed attendees |
| `room` | `TEXT` | `NOT NULL`, `CHECK (char_length(trim(room)) > 0)` | Studio room name (e.g., `Room A · Linen`) |
| `status` | `TEXT` | `NOT NULL`, `DEFAULT 'scheduled'`, `CHECK (status IN ('scheduled', 'cancelled', 'completed'))` | Lifecycle status of the session |

---

## 6. `bookings`
Many-to-many (M:N) junction table linking `profiles` and `class_schedules`.

| Column | Data Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Surrogate primary key for the booking |
| `profile_id` | `UUID` | `NOT NULL`, `FK -> profiles(id) ON DELETE CASCADE`, Indexed | Member who owns the booking |
| `class_schedule_id` | `UUID` | `NOT NULL`, `FK -> class_schedules(id) ON DELETE CASCADE`, Indexed | Scheduled class session being booked |
| `status` | `TEXT` | `NOT NULL`, `DEFAULT 'booked'`, `CHECK (status IN ('booked', 'cancelled', 'attended', 'no_show'))` | Reservation / attendance state |
| `booked_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT now()` | Timestamp when the booking was made |
| *(Composite)* | — | `UNIQUE (profile_id, class_schedule_id)` | Prevents duplicate booking rows for the same member and session |

---

## 7. SQL Views (`security_invoker = true`)

| View | Columns | Description |
|---|---|---|
| `class_availability` | `schedule_id`, `class_id`, `trainer_id`, `title`, `category`, `description`, `level`, `duration_minutes`, `trainer_name`, `trainer_specialty`, `starts_at`, `capacity`, `room`, `status`, `booked_count`, `spots_left` | Joins `class_schedules`, `classes`, and `trainers` with live `booked_count` and `spots_left` |
| `dashboard_summary` | `active_members`, `bookings_today`, `upcoming_classes_week`, `fill_rate_pct`, `revenue_estimate_php` | Single-row studio KPI summary for the admin dashboard |
