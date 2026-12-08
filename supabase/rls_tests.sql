-- =============================================================================
-- SOLACE (System #9)
-- File: supabase/rls_tests.sql
-- Purpose: Repeatable RLS & trigger proof suite runnable in Supabase SQL Editor.
--
-- HOW TO FIND YOUR TEST UUIDs BEFORE RUNNING:
--   1. Run `SELECT id, email, role FROM public.profiles;` in the SQL Editor.
--   2. Copy the UUID of:
--        - <member-a-uuid> : e.g. member@solace.studio (role = 'user')
--        - <member-b-uuid> : e.g. mock.member1@example.test (role = 'user')
--        - <admin-uuid>    : e.g. admin@solace.studio (role = 'admin')
--   3. Replace the three placeholders below (or use Find & Replace) before running.
--   4. Every test runs inside BEGIN ... ROLLBACK, so zero test data is persisted.
-- =============================================================================

-- =============================================================================
-- TC-02: Member A cannot SELECT Member B's bookings (Expected: 0 rows)
-- =============================================================================
BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL request.jwt.claims = '{"sub":"<member-a-uuid>","role":"authenticated"}';

  DO $$
  DECLARE
    v_count INT;
  BEGIN
    SELECT COUNT(*) INTO v_count
    FROM public.bookings
    WHERE profile_id = '<member-b-uuid>'::UUID;

    IF v_count = 0 THEN
      RAISE NOTICE 'TC-02 PASS: Member A sees 0 bookings belonging to Member B.';
    ELSE
      RAISE EXCEPTION 'TC-02 FAIL: Member A could see % booking(s) of Member B.', v_count;
    END IF;
  END $$;
ROLLBACK;

-- =============================================================================
-- TC-03: Member A cannot INSERT a booking for Member B (Expected: RLS error)
-- =============================================================================
BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL request.jwt.claims = '{"sub":"<member-a-uuid>","role":"authenticated"}';

  DO $$
  BEGIN
    INSERT INTO public.bookings (profile_id, class_schedule_id, status)
    VALUES ('<member-b-uuid>'::UUID, '33333333-3333-4333-8333-333333333319', 'booked');

    RAISE EXCEPTION 'TC-03 FAIL: Member A was allowed to insert a booking for Member B.';
  EXCEPTION
    WHEN insufficient_privilege THEN
      RAISE NOTICE 'TC-03 PASS: RLS blocked Member A from inserting a booking for Member B.';
  END $$;
ROLLBACK;

-- =============================================================================
-- TC-04: Member cannot UPDATE their own role to 'admin' (Expected: blocked)
-- =============================================================================
BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL request.jwt.claims = '{"sub":"<member-a-uuid>","role":"authenticated"}';

  DO $$
  BEGIN
    UPDATE public.profiles
    SET role = 'admin'
    WHERE id = '<member-a-uuid>'::UUID;

    RAISE EXCEPTION 'TC-04 FAIL: Member A was allowed to escalate own role to admin.';
  EXCEPTION
    WHEN others THEN
      RAISE NOTICE 'TC-04 PASS: Role escalation blocked (%).', SQLERRM;
  END $$;
ROLLBACK;

-- =============================================================================
-- TC-05: Member cannot INSERT/UPDATE/DELETE catalog tables (Expected: blocked)
-- =============================================================================
BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL request.jwt.claims = '{"sub":"<member-a-uuid>","role":"authenticated"}';

  DO $$
  BEGIN
    -- 5a: INSERT on classes
    BEGIN
      INSERT INTO public.classes (title, category, description, level, duration_minutes)
      VALUES ('Unauthorized Class', 'Yoga', 'Test', 'beginner', 45);
      RAISE EXCEPTION 'TC-05a FAIL: Member inserted into classes.';
    EXCEPTION WHEN insufficient_privilege THEN
      RAISE NOTICE 'TC-05a PASS: Member blocked from INSERT on classes.';
    END;

    -- 5b: UPDATE on trainers
    BEGIN
      UPDATE public.trainers SET full_name = 'Hacked Trainer'
      WHERE id = '11111111-1111-4111-8111-111111111101';
      IF FOUND THEN
        RAISE EXCEPTION 'TC-05b FAIL: Member updated trainers.';
      END IF;
      RAISE NOTICE 'TC-05b PASS: Member blocked from UPDATE on trainers (0 rows affected).';
    EXCEPTION WHEN insufficient_privilege THEN
      RAISE NOTICE 'TC-05b PASS: Member blocked from UPDATE on trainers.';
    END;

    -- 5c: DELETE on class_schedules
    BEGIN
      DELETE FROM public.class_schedules
      WHERE id = '33333333-3333-4333-8333-333333333320';
      IF FOUND THEN
        RAISE EXCEPTION 'TC-05c FAIL: Member deleted from class_schedules.';
      END IF;
      RAISE NOTICE 'TC-05c PASS: Member blocked from DELETE on class_schedules (0 rows affected).';
    EXCEPTION WHEN insufficient_privilege THEN
      RAISE NOTICE 'TC-05c PASS: Member blocked from DELETE on class_schedules.';
    END;

    -- 5d: INSERT on membership_plans
    BEGIN
      INSERT INTO public.membership_plans (name, price_php, duration_days, monthly_class_limit, description)
      VALUES ('Free Forever', 0, 365, NULL, 'Unauthorized');
      RAISE EXCEPTION 'TC-05d FAIL: Member inserted into membership_plans.';
    EXCEPTION WHEN insufficient_privilege THEN
      RAISE NOTICE 'TC-05d PASS: Member blocked from INSERT on membership_plans.';
    END;
  END $$;
ROLLBACK;

-- =============================================================================
-- TC-06: Admin can SELECT all bookings and profiles (Expected: > 0 rows across users)
-- =============================================================================
BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL request.jwt.claims = '{"sub":"<admin-uuid>","role":"authenticated"}';

  DO $$
  DECLARE
    v_profiles INT;
    v_bookings INT;
  BEGIN
    SELECT COUNT(*) INTO v_profiles FROM public.profiles;
    SELECT COUNT(*) INTO v_bookings FROM public.bookings;

    IF v_profiles >= 2 AND v_bookings >= 1 THEN
      RAISE NOTICE 'TC-06 PASS: Admin can read all profiles (%) and bookings (%).', v_profiles, v_bookings;
    ELSE
      RAISE EXCEPTION 'TC-06 FAIL: Admin read unexpected counts (profiles=%, bookings=%).', v_profiles, v_bookings;
    END IF;
  END $$;
ROLLBACK;

-- =============================================================================
-- TC-07: Overbooking a full class schedule is rejected (Expected: exception)
-- =============================================================================
BEGIN;
  -- Setup as superuser inside transaction: create a 1-seat schedule and fill it with Member B
  INSERT INTO public.class_schedules (id, class_id, trainer_id, starts_at, capacity, room, status)
  VALUES ('99999999-9999-4999-8999-999999999901', '22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111101', now() + interval '3 days', 1, 'Test Room', 'scheduled');

  INSERT INTO public.bookings (profile_id, class_schedule_id, status)
  VALUES ('<member-b-uuid>'::UUID, '99999999-9999-4999-8999-999999999901', 'booked');

  -- Ensure Member A has a valid unlimited plan for this test
  UPDATE public.profiles
  SET membership_plan_id = (SELECT id FROM public.membership_plans WHERE name = 'Solace Unlimited' LIMIT 1),
      membership_started_on = CURRENT_DATE
  WHERE id = '<member-a-uuid>'::UUID;

  SET LOCAL ROLE authenticated;
  SET LOCAL request.jwt.claims = '{"sub":"<member-a-uuid>","role":"authenticated"}';

  DO $$
  BEGIN
    INSERT INTO public.bookings (profile_id, class_schedule_id, status)
    VALUES ('<member-a-uuid>'::UUID, '99999999-9999-4999-8999-999999999901', 'booked');
    RAISE EXCEPTION 'TC-07 FAIL: Overbooking was allowed.';
  EXCEPTION
    WHEN others THEN
      IF SQLERRM LIKE '%class is full%' THEN
        RAISE NOTICE 'TC-07 PASS: Overbooking rejected (%).', SQLERRM;
      ELSE
        RAISE EXCEPTION 'TC-07 FAIL: Unexpected error (%).', SQLERRM;
      END IF;
  END $$;
ROLLBACK;

-- =============================================================================
-- TC-08: Duplicate booking for same member & schedule is rejected (UNIQUE)
-- =============================================================================
BEGIN;
  UPDATE public.profiles
  SET membership_plan_id = (SELECT id FROM public.membership_plans WHERE name = 'Solace Unlimited' LIMIT 1),
      membership_started_on = CURRENT_DATE
  WHERE id = '<member-a-uuid>'::UUID;

  SET LOCAL ROLE authenticated;
  SET LOCAL request.jwt.claims = '{"sub":"<member-a-uuid>","role":"authenticated"}';

  DO $$
  BEGIN
    INSERT INTO public.bookings (profile_id, class_schedule_id, status)
    VALUES ('<member-a-uuid>'::UUID, '33333333-3333-4333-8333-333333333320', 'booked');

    INSERT INTO public.bookings (profile_id, class_schedule_id, status)
    VALUES ('<member-a-uuid>'::UUID, '33333333-3333-4333-8333-333333333320', 'booked');

    RAISE EXCEPTION 'TC-08 FAIL: Duplicate booking was allowed.';
  EXCEPTION
    WHEN unique_violation THEN
      RAISE NOTICE 'TC-08 PASS: Composite UNIQUE constraint blocked duplicate booking.';
  END $$;
ROLLBACK;

-- =============================================================================
-- TC-09: Booking with NO membership plan is rejected (Expected: exception)
-- =============================================================================
BEGIN;
  UPDATE public.profiles
  SET membership_plan_id = NULL, membership_started_on = NULL
  WHERE id = '<member-a-uuid>'::UUID;

  SET LOCAL ROLE authenticated;
  SET LOCAL request.jwt.claims = '{"sub":"<member-a-uuid>","role":"authenticated"}';

  DO $$
  BEGIN
    INSERT INTO public.bookings (profile_id, class_schedule_id, status)
    VALUES ('<member-a-uuid>'::UUID, '33333333-3333-4333-8333-333333333320', 'booked');
    RAISE EXCEPTION 'TC-09 FAIL: Member with no plan was allowed to book.';
  EXCEPTION
    WHEN others THEN
      IF SQLERRM LIKE '%need an active membership plan%' THEN
        RAISE NOTICE 'TC-09 PASS: No-plan booking rejected (%).', SQLERRM;
      ELSE
        RAISE EXCEPTION 'TC-09 FAIL: Unexpected error (%).', SQLERRM;
      END IF;
  END $$;
ROLLBACK;

-- =============================================================================
-- TC-10: Booking with an EXPIRED plan is rejected (Expected: exception)
-- =============================================================================
BEGIN;
  UPDATE public.profiles
  SET membership_plan_id = (SELECT id FROM public.membership_plans WHERE name = 'Studio 8' LIMIT 1),
      membership_started_on = CURRENT_DATE - 90
  WHERE id = '<member-a-uuid>'::UUID;

  SET LOCAL ROLE authenticated;
  SET LOCAL request.jwt.claims = '{"sub":"<member-a-uuid>","role":"authenticated"}';

  DO $$
  BEGIN
    INSERT INTO public.bookings (profile_id, class_schedule_id, status)
    VALUES ('<member-a-uuid>'::UUID, '33333333-3333-4333-8333-333333333320', 'booked');
    RAISE EXCEPTION 'TC-10 FAIL: Member with expired plan was allowed to book.';
  EXCEPTION
    WHEN others THEN
      IF SQLERRM LIKE '%plan has expired%' THEN
        RAISE NOTICE 'TC-10 PASS: Expired-plan booking rejected (%).', SQLERRM;
      ELSE
        RAISE EXCEPTION 'TC-10 FAIL: Unexpected error (%).', SQLERRM;
      END IF;
  END $$;
ROLLBACK;

-- =============================================================================
-- TC-11: Booking when monthly class limit is used up is rejected (Expected: exception)
-- =============================================================================
BEGIN;
  -- Drop-In Pass has monthly_class_limit = 1, duration_days = 14
  UPDATE public.profiles
  SET membership_plan_id = (SELECT id FROM public.membership_plans WHERE name = 'Drop-In Pass' LIMIT 1),
      membership_started_on = CURRENT_DATE
  WHERE id = '<member-a-uuid>'::UUID;

  -- Schedule two classes on the same future day (guaranteed same calendar month & within 14-day pass)
  INSERT INTO public.class_schedules (id, class_id, trainer_id, starts_at, capacity, room, status)
  VALUES
    ('99999999-9999-4999-8999-999999999902', '22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111101', date_trunc('day', now() + interval '2 days') + interval '10 hours', 10, 'Test Room', 'scheduled'),
    ('99999999-9999-4999-8999-999999999903', '22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111102', date_trunc('day', now() + interval '2 days') + interval '14 hours', 10, 'Test Room', 'scheduled');

  SET LOCAL ROLE authenticated;
  SET LOCAL request.jwt.claims = '{"sub":"<member-a-uuid>","role":"authenticated"}';

  DO $$
  BEGIN
    -- 1st booking succeeds (uses 1 of 1)
    INSERT INTO public.bookings (profile_id, class_schedule_id, status)
    VALUES ('<member-a-uuid>'::UUID, '99999999-9999-4999-8999-999999999902', 'booked');

    -- 2nd booking in same month exceeds limit (1)
    INSERT INTO public.bookings (profile_id, class_schedule_id, status)
    VALUES ('<member-a-uuid>'::UUID, '99999999-9999-4999-8999-999999999903', 'booked');

    RAISE EXCEPTION 'TC-11 FAIL: Member exceeded monthly class limit.';
  EXCEPTION
    WHEN others THEN
      IF SQLERRM LIKE '%used all % classes%' THEN
        RAISE NOTICE 'TC-11 PASS: Monthly limit enforced (%).', SQLERRM;
      ELSE
        RAISE EXCEPTION 'TC-11 FAIL: Unexpected error (%).', SQLERRM;
      END IF;
  END $$;
ROLLBACK;

-- =============================================================================
-- TC-12: Cancelling inside 2-hour cutoff rejected for member, allowed for admin
-- =============================================================================
BEGIN;
  -- Schedule 1 hour from now (inside 2-hour cutoff) and insert booking as superuser
  INSERT INTO public.class_schedules (id, class_id, trainer_id, starts_at, capacity, room, status)
  VALUES ('99999999-9999-4999-8999-999999999904', '22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111101', now() + interval '1 hour', 10, 'Test Room', 'scheduled');

  INSERT INTO public.bookings (id, profile_id, class_schedule_id, status)
  VALUES ('99999999-9999-4999-8999-999999999905', '<member-a-uuid>'::UUID, '99999999-9999-4999-8999-999999999904', 'booked');

  -- 12a: Member tries to cancel inside 2 hours -> rejected
  SET LOCAL ROLE authenticated;
  SET LOCAL request.jwt.claims = '{"sub":"<member-a-uuid>","role":"authenticated"}';

  DO $$
  BEGIN
    UPDATE public.bookings SET status = 'cancelled'
    WHERE id = '99999999-9999-4999-8999-999999999905';
    RAISE EXCEPTION 'TC-12a FAIL: Member cancelled inside 2-hour cutoff.';
  EXCEPTION
    WHEN others THEN
      IF SQLERRM LIKE '%2 hours before class%' THEN
        RAISE NOTICE 'TC-12a PASS: Member cancellation blocked inside 2-hour cutoff.';
      ELSE
        RAISE EXCEPTION 'TC-12a FAIL: Unexpected error (%).', SQLERRM;
      END IF;
  END $$;

  -- 12b: Admin cancels the same booking inside 2 hours -> allowed
  SET LOCAL request.jwt.claims = '{"sub":"<admin-uuid>","role":"authenticated"}';

  DO $$
  BEGIN
    UPDATE public.bookings SET status = 'cancelled'
    WHERE id = '99999999-9999-4999-8999-999999999905';
    RAISE NOTICE 'TC-12b PASS: Admin cancelled booking inside 2-hour cutoff.';
  END $$;
ROLLBACK;

-- =============================================================================
-- TC-13: Booking a cancelled or past schedule is rejected (Expected: exception)
-- =============================================================================
BEGIN;
  UPDATE public.profiles
  SET membership_plan_id = (SELECT id FROM public.membership_plans WHERE name = 'Solace Unlimited' LIMIT 1),
      membership_started_on = CURRENT_DATE
  WHERE id = '<member-a-uuid>'::UUID;

  SET LOCAL ROLE authenticated;
  SET LOCAL request.jwt.claims = '{"sub":"<member-a-uuid>","role":"authenticated"}';

  DO $$
  BEGIN
    -- Schedule ...3312 is seeded with status = 'cancelled'
    INSERT INTO public.bookings (profile_id, class_schedule_id, status)
    VALUES ('<member-a-uuid>'::UUID, '33333333-3333-4333-8333-333333333312', 'booked');
    RAISE EXCEPTION 'TC-13 FAIL: Member booked a cancelled schedule.';
  EXCEPTION
    WHEN others THEN
      IF SQLERRM LIKE '%cancelled and cannot be booked%' THEN
        RAISE NOTICE 'TC-13 PASS: Cancelled schedule rejected (%).', SQLERRM;
      ELSE
        RAISE EXCEPTION 'TC-13 FAIL: Unexpected error (%).', SQLERRM;
      END IF;
  END $$;
ROLLBACK;
