-- =============================================================================
-- SOLACE (System #9: Gym Membership & Fitness Class Booking App)
-- File: supabase/schema.sql
-- Purpose: Idempotent 3NF PostgreSQL schema, RLS policies, triggers, and views.
-- Run top-to-bottom in the Supabase SQL Editor.
-- =============================================================================

-- Required for gen_random_uuid() and password hashing in seed scripts if needed
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- =============================================================================
-- 0. CLEANUP (makes script safely re-runnable in Supabase SQL Editor)
-- =============================================================================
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

-- =============================================================================
-- 1. TABLES (3NF, explicit PK/FK/UNIQUE/CHECK/NOT NULL, no calculated columns)
-- =============================================================================

-- 1.1 Membership Plans
CREATE TABLE public.membership_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE CHECK (char_length(trim(name)) > 0),
  price_php NUMERIC(10, 2) NOT NULL CHECK (price_php >= 0),
  duration_days INT NOT NULL CHECK (duration_days > 0),
  -- NULL means unlimited classes per calendar month
  monthly_class_limit INT CHECK (monthly_class_limit IS NULL OR monthly_class_limit > 0),
  description TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 1.2 Member & Admin Profiles (1:1 extension of auth.users)
CREATE TABLE public.profiles (
  -- ON DELETE CASCADE: removing an Auth user automatically removes their profile
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) > 0),
  email TEXT NOT NULL UNIQUE CHECK (char_length(trim(email)) > 0),
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  -- ON DELETE SET NULL: retiring/deleting a plan must not delete member accounts
  membership_plan_id UUID REFERENCES public.membership_plans(id) ON DELETE SET NULL,
  membership_started_on DATE,
  preferred_category TEXT CHECK (
    preferred_category IS NULL
    OR preferred_category IN ('Muscle Building', 'Yoga', 'Calisthenics', 'Strength', 'Pilates', 'HIIT', 'Mobility')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 1.3 Studio Trainers
CREATE TABLE public.trainers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) > 0),
  specialty TEXT NOT NULL CHECK (char_length(trim(specialty)) > 0),
  bio TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 1.4 Class Catalog (abstract class definitions, decoupled from date/time)
CREATE TABLE public.classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
  category TEXT NOT NULL CHECK (category IN ('Muscle Building', 'Yoga', 'Calisthenics', 'Strength', 'Pilates', 'HIIT', 'Mobility')),
  description TEXT NOT NULL DEFAULT '',
  level TEXT NOT NULL CHECK (level IN ('beginner', 'intermediate', 'advanced')),
  duration_minutes INT NOT NULL CHECK (duration_minutes > 0)
);

-- 1.5 Class Schedules (concrete timed sessions linking a class and a trainer)
CREATE TABLE public.class_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- ON DELETE RESTRICT: prevent deleting a class type that has scheduled/historical sessions
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE RESTRICT,
  -- ON DELETE RESTRICT: prevent deleting a trainer assigned to scheduled/historical sessions
  trainer_id UUID NOT NULL REFERENCES public.trainers(id) ON DELETE RESTRICT,
  starts_at TIMESTAMPTZ NOT NULL,
  capacity INT NOT NULL CHECK (capacity > 0),
  room TEXT NOT NULL CHECK (char_length(trim(room)) > 0),
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'cancelled', 'completed'))
);

-- 1.6 Bookings (M:N junction between profiles and class_schedules)
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- ON DELETE CASCADE: deleting a member profile cleans up their bookings
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  -- ON DELETE CASCADE: hard-deleting a schedule removes its booking records
  class_schedule_id UUID NOT NULL REFERENCES public.class_schedules(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'booked' CHECK (status IN ('booked', 'cancelled', 'attended', 'no_show')),
  booked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- Business rule: a member may hold at most one booking record per scheduled session
  CONSTRAINT bookings_profile_schedule_unique UNIQUE (profile_id, class_schedule_id)
);

-- =============================================================================
-- 2. INDEXES (on all foreign keys + class_schedules.starts_at)
-- =============================================================================
CREATE INDEX idx_profiles_membership_plan_id ON public.profiles(membership_plan_id);
CREATE INDEX idx_class_schedules_class_id ON public.class_schedules(class_id);
CREATE INDEX idx_class_schedules_trainer_id ON public.class_schedules(trainer_id);
CREATE INDEX idx_class_schedules_starts_at ON public.class_schedules(starts_at);
CREATE INDEX idx_bookings_profile_id ON public.bookings(profile_id);
CREATE INDEX idx_bookings_class_schedule_id ON public.bookings(class_schedule_id);

-- =============================================================================
-- 3. SECURITY HELPER FUNCTIONS (placed before RLS policies)
-- =============================================================================

-- Checks if current authenticated user has role = 'admin'.
-- SECURITY DEFINER + SET search_path = public avoids infinite RLS recursion on profiles.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

-- Returns current user's stored role without triggering RLS recursion on profiles.
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role
  FROM public.profiles
  WHERE id = auth.uid();
$$;

-- Returns confirmed booking count for a schedule without exposing individual member rows.
-- Used by class_availability view so security_invoker = true still hides private bookings.
CREATE OR REPLACE FUNCTION public.get_schedule_booked_count(p_schedule_id UUID)
RETURNS INT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::INT
  FROM public.bookings
  WHERE class_schedule_id = p_schedule_id
    AND status IN ('booked', 'attended');
$$;

-- =============================================================================
-- 4. ROW LEVEL SECURITY (RLS) ON ALL 6 TABLES (explicit 4-op policies each)
-- =============================================================================

ALTER TABLE public.membership_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trainers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- 4.1 membership_plans: readable for catalog/landing preview; writes admin-only
CREATE POLICY membership_plans_select_all
  ON public.membership_plans FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY membership_plans_insert_admin
  ON public.membership_plans FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY membership_plans_update_admin
  ON public.membership_plans FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY membership_plans_delete_admin
  ON public.membership_plans FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 4.2 profiles: own row read/update (cannot elevate own role); admin read/write all
CREATE POLICY profiles_select_own_or_admin
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR public.is_admin());

CREATE POLICY profiles_insert_own_or_admin
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK ((auth.uid() = id AND role = 'user') OR public.is_admin());

CREATE POLICY profiles_update_own_or_admin
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (
    public.is_admin()
    OR (auth.uid() = id AND role = public.get_my_role())
  );

CREATE POLICY profiles_delete_admin
  ON public.profiles FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 4.3 trainers: readable for catalog/landing preview; writes admin-only
CREATE POLICY trainers_select_all
  ON public.trainers FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY trainers_insert_admin
  ON public.trainers FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY trainers_update_admin
  ON public.trainers FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY trainers_delete_admin
  ON public.trainers FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 4.4 classes: readable for catalog/landing preview; writes admin-only
CREATE POLICY classes_select_all
  ON public.classes FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY classes_insert_admin
  ON public.classes FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY classes_update_admin
  ON public.classes FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY classes_delete_admin
  ON public.classes FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 4.5 class_schedules: readable for timetable/landing preview; writes admin-only
CREATE POLICY class_schedules_select_all
  ON public.class_schedules FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY class_schedules_insert_admin
  ON public.class_schedules FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY class_schedules_update_admin
  ON public.class_schedules FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY class_schedules_delete_admin
  ON public.class_schedules FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 4.6 bookings: members own rows only; admins all rows
CREATE POLICY bookings_select_own_or_admin
  ON public.bookings FOR SELECT
  TO authenticated
  USING (auth.uid() = profile_id OR public.is_admin());

CREATE POLICY bookings_insert_own_or_admin
  ON public.bookings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = profile_id OR public.is_admin());

CREATE POLICY bookings_update_own_or_admin
  ON public.bookings FOR UPDATE
  TO authenticated
  USING (auth.uid() = profile_id OR public.is_admin())
  WITH CHECK (auth.uid() = profile_id OR public.is_admin());

CREATE POLICY bookings_delete_own_or_admin
  ON public.bookings FOR DELETE
  TO authenticated
  USING (auth.uid() = profile_id OR public.is_admin());

-- =============================================================================
-- 5. TRIGGERS & BUSINESS-RULE GUARD FUNCTIONS
-- =============================================================================

-- 5.1 Auto-create profile row whenever a user signs up in Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 5.2 Defense-in-depth trigger preventing members from changing their own role
-- (Still allows SQL Editor postgres superuser runs where auth.uid() IS NULL)
CREATE OR REPLACE FUNCTION public.guard_profile_role_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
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
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_profile_role_change();

-- 5.3 Overbooking, schedule status, and past-session guard
-- Runs on INSERT and when re-activating a previously cancelled booking to 'booked'/'attended'
CREATE OR REPLACE FUNCTION public.check_booking_capacity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_capacity INT;
  v_status TEXT;
  v_starts_at TIMESTAMPTZ;
  v_confirmed_count INT;
BEGIN
  -- Only enforce capacity/schedule checks when booking enters an active state
  IF TG_OP = 'UPDATE' THEN
    IF NOT (OLD.status NOT IN ('booked', 'attended') AND NEW.status IN ('booked', 'attended')) THEN
      RETURN NEW;
    END IF;
  ELSIF NEW.status NOT IN ('booked', 'attended') THEN
    RETURN NEW;
  END IF;

  -- Lock the schedule row to serialize concurrent bookings and prevent race-condition overbooking
  SELECT capacity, status, starts_at
    INTO v_capacity, v_status, v_starts_at
  FROM public.class_schedules
  WHERE id = NEW.class_schedule_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Class schedule does not exist.';
  END IF;

  IF v_status <> 'scheduled' THEN
    RAISE EXCEPTION 'This class session is % and cannot be booked.', v_status;
  END IF;

  IF v_starts_at <= now() THEN
    RAISE EXCEPTION 'Cannot book a class that has already started or passed.';
  END IF;

  SELECT COUNT(*)::INT
    INTO v_confirmed_count
  FROM public.bookings
  WHERE class_schedule_id = NEW.class_schedule_id
    AND status IN ('booked', 'attended')
    AND (TG_OP = 'INSERT' OR id <> NEW.id);

  IF v_confirmed_count >= v_capacity THEN
    RAISE EXCEPTION 'This class is full (% of % spots taken).', v_confirmed_count, v_capacity;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_01_check_booking_capacity
  BEFORE INSERT OR UPDATE ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.check_booking_capacity();

-- 5.4 Membership plan-rules guard (exempts admins)
CREATE OR REPLACE FUNCTION public.check_booking_plan_rules()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_plan_id UUID;
  v_started_on DATE;
  v_plan RECORD;
  v_starts_at TIMESTAMPTZ;
  v_monthly_count INT;
BEGIN
  -- Only enforce plan rules when booking enters an active state
  IF TG_OP = 'UPDATE' THEN
    IF NOT (OLD.status NOT IN ('booked', 'attended') AND NEW.status IN ('booked', 'attended')) THEN
      RETURN NEW;
    END IF;
  ELSIF NEW.status NOT IN ('booked', 'attended') THEN
    RETURN NEW;
  END IF;

  -- Admins may book or restore on behalf of members without plan restrictions
  IF public.is_admin() THEN
    RETURN NEW;
  END IF;

  SELECT membership_plan_id, membership_started_on
    INTO v_plan_id, v_started_on
  FROM public.profiles
  WHERE id = NEW.profile_id;

  IF v_plan_id IS NULL THEN
    RAISE EXCEPTION 'You need an active membership plan before booking a class.';
  END IF;

  SELECT name, duration_days, monthly_class_limit, is_active
    INTO v_plan
  FROM public.membership_plans
  WHERE id = v_plan_id;

  IF NOT FOUND OR NOT v_plan.is_active THEN
    RAISE EXCEPTION 'Your current membership plan is inactive. Please choose an active plan.';
  END IF;

  SELECT starts_at
    INTO v_starts_at
  FROM public.class_schedules
  WHERE id = NEW.class_schedule_id;

  -- Expiry is derived dynamically from membership_started_on + duration_days (keeps 3NF)
  IF v_started_on IS NULL OR (v_started_on + v_plan.duration_days) < v_starts_at::DATE THEN
    RAISE EXCEPTION 'Your plan has expired. Please renew to book.';
  END IF;

  IF v_plan.monthly_class_limit IS NOT NULL THEN
    SELECT COUNT(*)::INT
      INTO v_monthly_count
    FROM public.bookings b
    JOIN public.class_schedules cs ON cs.id = b.class_schedule_id
    WHERE b.profile_id = NEW.profile_id
      AND b.status IN ('booked', 'attended')
      AND date_trunc('month', cs.starts_at) = date_trunc('month', v_starts_at)
      AND (TG_OP = 'INSERT' OR b.id <> NEW.id);

    IF v_monthly_count >= v_plan.monthly_class_limit THEN
      RAISE EXCEPTION 'You have used all % classes in your % plan this month.',
        v_plan.monthly_class_limit, v_plan.name;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_02_check_booking_plan_rules
  BEFORE INSERT OR UPDATE ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.check_booking_plan_rules();

-- 5.5 Cancellation cutoff guard (2 hours before starts_at; admins exempt)
CREATE OR REPLACE FUNCTION public.check_booking_cancel_cutoff()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  -- Named constant so cutoff window can be tuned easily (e.g. during defense drills)
  cancel_cutoff CONSTANT INTERVAL := interval '2 hours';
  v_starts_at TIMESTAMPTZ;
BEGIN
  -- Admins (and SQL Editor superuser runs where auth.uid() IS NULL) are exempt
  IF auth.uid() IS NULL OR public.is_admin() THEN
    IF TG_OP = 'DELETE' THEN
      RETURN OLD;
    END IF;
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    -- Only enforce cutoff when transitioning into 'cancelled'
    IF OLD.status IS DISTINCT FROM 'cancelled' AND NEW.status = 'cancelled' THEN
      SELECT starts_at INTO v_starts_at
      FROM public.class_schedules
      WHERE id = OLD.class_schedule_id;

      IF v_starts_at - now() < cancel_cutoff THEN
        RAISE EXCEPTION 'Cancellations close 2 hours before class.';
      END IF;
    END IF;
    RETURN NEW;
  END IF;

  IF TG_OP = 'DELETE' THEN
    SELECT starts_at INTO v_starts_at
    FROM public.class_schedules
    WHERE id = OLD.class_schedule_id;

    IF v_starts_at - now() < cancel_cutoff THEN
      RAISE EXCEPTION 'Cancellations close 2 hours before class.';
    END IF;
    RETURN OLD;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_03_check_booking_cancel_cutoff_upd
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.check_booking_cancel_cutoff();

CREATE TRIGGER trg_04_check_booking_cancel_cutoff_del
  BEFORE DELETE ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.check_booking_cancel_cutoff();

-- Trigger functions should not be callable directly via PostgREST RPC
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.guard_profile_role_change() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.check_booking_capacity() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.check_booking_plan_rules() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.check_booking_cancel_cutoff() FROM PUBLIC, anon, authenticated;

-- =============================================================================
-- 6. VIEWS (with security_invoker = true so RLS still applies)
-- =============================================================================

-- 6.1 Schedule catalog joined with class, trainer, and live availability counts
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

-- 6.2 Single-row KPI summary for the Admin Dashboard
CREATE VIEW public.dashboard_summary
WITH (security_invoker = true) AS
SELECT
  (
    SELECT COUNT(*)::INT
    FROM public.profiles p
    JOIN public.membership_plans mp ON mp.id = p.membership_plan_id
    WHERE p.role = 'user'
      AND mp.is_active = true
      AND p.membership_started_on IS NOT NULL
      AND (p.membership_started_on + mp.duration_days) >= CURRENT_DATE
  ) AS active_members,
  (
    SELECT COUNT(*)::INT
    FROM public.bookings b
    JOIN public.class_schedules cs ON cs.id = b.class_schedule_id
    WHERE b.status IN ('booked', 'attended')
      AND cs.starts_at::DATE = CURRENT_DATE
  ) AS bookings_today,
  (
    SELECT COUNT(*)::INT
    FROM public.class_schedules cs
    WHERE cs.status = 'scheduled'
      AND cs.starts_at >= now()
      AND cs.starts_at < now() + interval '7 days'
  ) AS upcoming_classes_week,
  (
    SELECT COALESCE(
      ROUND(
        100.0 * SUM(public.get_schedule_booked_count(cs.id))::NUMERIC
        / NULLIF(SUM(cs.capacity), 0),
        1
      ),
      0
    )
    FROM public.class_schedules cs
    WHERE cs.status = 'scheduled'
      AND cs.starts_at >= now()
      AND cs.starts_at < now() + interval '7 days'
  ) AS fill_rate_pct,
  (
    SELECT COALESCE(SUM(mp.price_php), 0)::NUMERIC(12, 2)
    FROM public.profiles p
    JOIN public.membership_plans mp ON mp.id = p.membership_plan_id
    WHERE p.role = 'user'
      AND mp.is_active = true
      AND p.membership_started_on IS NOT NULL
      AND (p.membership_started_on + mp.duration_days) >= CURRENT_DATE
  ) AS revenue_estimate_php;
