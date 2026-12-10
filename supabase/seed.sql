-- =============================================================================
-- SOLACE (System #9)
-- File: supabase/seed.sql
-- Purpose: Anonymized mock seed data with schedules relative to now().
-- Prerequisites:
--   1. Run supabase/schema.sql first.
--   2. Create the two demo users in Supabase Dashboard -> Authentication -> Users:
--        - admin@solace.studio  (password: e.g. SolaceAdmin2026!)
--        - member@solace.studio (password: e.g. SolaceMember2026!)
--   3. Run this file top-to-bottom in the Supabase SQL Editor.
-- =============================================================================

BEGIN;

-- 1. Promote studio admins (if already created in Supabase Auth)
UPDATE public.profiles
SET role = 'admin',
    full_name = CASE
      WHEN lower(email) = 'reguladanoelmico@gmail.com' THEN 'Micwho (Studio Admin)'
      ELSE 'Clara Mendoza (Studio Admin)'
    END
WHERE lower(email) IN ('admin@solace.studio', 'reguladanoelmico@gmail.com');

-- 2. Membership Plans (5 plans)
INSERT INTO public.membership_plans (name, price_php, duration_days, monthly_class_limit, description, is_active)
VALUES
  ('Drop-In Pass', 299.00, 14, 1, 'A single guided studio session valid for 14 days. Ideal for first-time guests.', true),
  ('Starter 4', 899.00, 30, 4, 'Four classes per month across any discipline. A gentle weekly ritual.', true),
  ('Studio 8', 1499.00, 30, 8, 'Eight classes per month with priority access to morning and sunset slots.', true),
  ('Solace Unlimited', 2199.00, 30, NULL, 'Unlimited monthly classes across Yoga, Pilates, Strength, HIIT, and Mobility.', true),
  ('Legacy Founding 6', 1199.00, 30, 6, 'Retired founding tier kept for historical records.', false)
ON CONFLICT (name) DO UPDATE
SET price_php = EXCLUDED.price_php,
    duration_days = EXCLUDED.duration_days,
    monthly_class_limit = EXCLUDED.monthly_class_limit,
    description = EXCLUDED.description,
    is_active = EXCLUDED.is_active;

-- Give the demo member account an active Studio 8 plan if it exists
UPDATE public.profiles
SET full_name = 'Marco Reyes',
    phone = '+63 917 555 0101',
    membership_plan_id = (SELECT id FROM public.membership_plans WHERE name = 'Studio 8' LIMIT 1),
    membership_started_on = CURRENT_DATE - 5
WHERE email = 'member@solace.studio';

-- 3. Trainers (5 anonymized trainers)
INSERT INTO public.trainers (id, full_name, specialty, bio, is_active)
VALUES
  ('11111111-1111-4111-8111-111111111101', 'Elena Navarro', 'Vinyasa & Breathwork', 'Teaches unhurried, alignment-led flows focused on breath pacing and nervous-system recovery.', true),
  ('11111111-1111-4111-8111-111111111102', 'Mateo Villanueva', 'Calisthenics & Pilates Control', 'Blends gymnastic rings, bodyweight strength progressions, and core stability.', true),
  ('11111111-1111-4111-8111-111111111103', 'Sora Takahashi', 'Muscle Building & Hypertrophy', 'Coaches progressive barbell, dumbbell, and tempo hypertrophy cycles with clean joint mechanics.', true),
  ('11111111-1111-4111-8111-111111111104', 'Dante Mercado', 'Low-Impact Conditioning & HIIT', 'Designs structured interval blocks that elevate heart rate without joint overload.', true),
  ('11111111-1111-4111-8111-111111111105', 'Linnea Cruz', 'Mobility & Fascia Release', 'Focuses on end-range joint health, thoracic rotation, and evening restorative down-regulation.', true)
ON CONFLICT (id) DO NOTHING;

-- 4. Classes (8 classes spotlighting Muscle Building, Yoga, Calisthenics, Pilates, HIIT & Mobility)
INSERT INTO public.classes (id, title, category, description, level, duration_minutes)
VALUES
  ('22222222-2222-4222-8222-222222222201', 'Morning Slow Flow', 'Yoga', 'Grounding vinyasa sequence linking breath to unhurried spinal and hip mobility.', 'beginner', 60),
  ('22222222-2222-4222-8222-222222222202', 'Sculpt & Lengthen Mat', 'Pilates', 'Precision core work using light resistance rings and controlled breathing.', 'intermediate', 50),
  ('22222222-2222-4222-8222-222222222203', 'Strength & Hypertrophy Lab', 'Muscle Building', 'Progressive compound lifts and controlled tempo built to support muscle growth and joint strength over time.', 'intermediate', 55),
  ('22222222-2222-4222-8222-222222222204', 'Low-Impact Pulse Intervals', 'HIIT', 'Low-impact conditioning blocks (30:30 & 40:20) with warm-up and cool-down to build aerobic capacity safely.', 'advanced', 50),
  ('22222222-2222-4222-8222-222222222205', 'Joint Space & Reset', 'Mobility', 'Guided articular rotations and end-range mobility drills for stiff hips, shoulders, and spine.', 'beginner', 50),
  ('22222222-2222-4222-8222-222222222206', 'Candlelit Yin Restore', 'Yoga', 'Long-held floor postures (3–5 min) with bolsters to quiet the nervous system at dusk.', 'beginner', 60),
  ('22222222-2222-4222-8222-222222222207', 'Calisthenics & Rings Practice', 'Calisthenics', 'Bodyweight strength using rings, parallettes, and strict core tension for pull-ups, dips, and L-sit progressions.', 'intermediate', 55),
  ('22222222-2222-4222-8222-222222222208', 'Beginner Calisthenics Foundations', 'Calisthenics', 'Foundational calisthenics class covering scapular control, frog stand with support, incline push-ups, and bodyweight squats.', 'beginner', 50)
ON CONFLICT (id) DO NOTHING;

-- 5. Class Schedules (20 schedules across the next 14 days relative to Asia/Manila)
-- Uses Asia/Manila day anchor so every class stays cleanly within 5:00 AM – 9:00 PM PHT.
INSERT INTO public.class_schedules (id, class_id, trainer_id, starts_at, capacity, room, status)
VALUES
  -- Day 0 (Today)
  ('33333333-3333-4333-8333-333333333301', '22222222-2222-4222-8222-222222222205', '11111111-1111-4111-8111-111111111105', (date_trunc('day', now() AT TIME ZONE 'Asia/Manila') + interval '17 hours') AT TIME ZONE 'Asia/Manila', 12, 'Room A · Linen', 'scheduled'),
  ('33333333-3333-4333-8333-333333333302', '22222222-2222-4222-8222-222222222206', '11111111-1111-4111-8111-111111111101', (date_trunc('day', now() AT TIME ZONE 'Asia/Manila') + interval '19 hours') AT TIME ZONE 'Asia/Manila', 14, 'Room B · Cedar', 'scheduled'),
  -- Day +1
  ('33333333-3333-4333-8333-333333333303', '22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111101', (date_trunc('day', now() AT TIME ZONE 'Asia/Manila') + interval '1 day 8 hours') AT TIME ZONE 'Asia/Manila', 16, 'Room A · Linen', 'scheduled'),
  ('33333333-3333-4333-8333-333333333304', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111103', (date_trunc('day', now() AT TIME ZONE 'Asia/Manila') + interval '1 day 18 hours') AT TIME ZONE 'Asia/Manila', 10, 'Studio C · Stone', 'scheduled'),
  -- Day +2
  ('33333333-3333-4333-8333-333333333305', '22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111102', (date_trunc('day', now() AT TIME ZONE 'Asia/Manila') + interval '2 days 9 hours') AT TIME ZONE 'Asia/Manila', 12, 'Room B · Cedar', 'scheduled'),
  ('33333333-3333-4333-8333-333333333306', '22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111104', (date_trunc('day', now() AT TIME ZONE 'Asia/Manila') + interval '2 days 19 hours') AT TIME ZONE 'Asia/Manila', 12, 'Studio C · Stone', 'scheduled'),
  -- Day +3
  ('33333333-3333-4333-8333-333333333307', '22222222-2222-4222-8222-222222222208', '11111111-1111-4111-8111-111111111103', (date_trunc('day', now() AT TIME ZONE 'Asia/Manila') + interval '3 days 10 hours') AT TIME ZONE 'Asia/Manila', 10, 'Studio C · Stone', 'scheduled'),
  ('33333333-3333-4333-8333-333333333308', '22222222-2222-4222-8222-222222222205', '11111111-1111-4111-8111-111111111105', (date_trunc('day', now() AT TIME ZONE 'Asia/Manila') + interval '3 days 17 hours 30 minutes') AT TIME ZONE 'Asia/Manila', 14, 'Room A · Linen', 'scheduled'),
  -- Day +4
  ('33333333-3333-4333-8333-333333333309', '22222222-2222-4222-8222-222222222207', '11111111-1111-4111-8111-111111111102', (date_trunc('day', now() AT TIME ZONE 'Asia/Manila') + interval '4 days 8 hours') AT TIME ZONE 'Asia/Manila', 8, 'Room B · Cedar', 'scheduled'),
  ('33333333-3333-4333-8333-333333333310', '22222222-2222-4222-8222-222222222206', '11111111-1111-4111-8111-111111111101', (date_trunc('day', now() AT TIME ZONE 'Asia/Manila') + interval '4 days 19 hours 30 minutes') AT TIME ZONE 'Asia/Manila', 16, 'Room A · Linen', 'scheduled'),
  -- Day +5
  ('33333333-3333-4333-8333-333333333311', '22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111101', (date_trunc('day', now() AT TIME ZONE 'Asia/Manila') + interval '5 days 9 hours') AT TIME ZONE 'Asia/Manila', 14, 'Room A · Linen', 'scheduled'),
  ('33333333-3333-4333-8333-333333333312', '22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111104', (date_trunc('day', now() AT TIME ZONE 'Asia/Manila') + interval '5 days 18 hours') AT TIME ZONE 'Asia/Manila', 12, 'Studio C · Stone', 'cancelled'),
  -- Day +6
  ('33333333-3333-4333-8333-333333333313', '22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111102', (date_trunc('day', now() AT TIME ZONE 'Asia/Manila') + interval '6 days 10 hours') AT TIME ZONE 'Asia/Manila', 12, 'Room B · Cedar', 'scheduled'),
  -- Day +7
  ('33333333-3333-4333-8333-333333333314', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111103', (date_trunc('day', now() AT TIME ZONE 'Asia/Manila') + interval '7 days 8 hours') AT TIME ZONE 'Asia/Manila', 10, 'Studio C · Stone', 'scheduled'),
  -- Day +8
  ('33333333-3333-4333-8333-333333333315', '22222222-2222-4222-8222-222222222205', '11111111-1111-4111-8111-111111111105', (date_trunc('day', now() AT TIME ZONE 'Asia/Manila') + interval '8 days 17 hours') AT TIME ZONE 'Asia/Manila', 14, 'Room A · Linen', 'scheduled'),
  -- Day +9
  ('33333333-3333-4333-8333-333333333316', '22222222-2222-4222-8222-222222222208', '11111111-1111-4111-8111-111111111103', (date_trunc('day', now() AT TIME ZONE 'Asia/Manila') + interval '9 days 18 hours') AT TIME ZONE 'Asia/Manila', 10, 'Studio C · Stone', 'scheduled'),
  -- Day +10
  ('33333333-3333-4333-8333-333333333317', '22222222-2222-4222-8222-222222222207', '11111111-1111-4111-8111-111111111102', (date_trunc('day', now() AT TIME ZONE 'Asia/Manila') + interval '10 days 9 hours') AT TIME ZONE 'Asia/Manila', 8, 'Room B · Cedar', 'scheduled'),
  -- Day +11
  ('33333333-3333-4333-8333-333333333318', '22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111104', (date_trunc('day', now() AT TIME ZONE 'Asia/Manila') + interval '11 days 19 hours') AT TIME ZONE 'Asia/Manila', 12, 'Studio C · Stone', 'scheduled'),
  -- Day +12
  ('33333333-3333-4333-8333-333333333319', '22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111101', (date_trunc('day', now() AT TIME ZONE 'Asia/Manila') + interval '12 days 8 hours') AT TIME ZONE 'Asia/Manila', 16, 'Room A · Linen', 'scheduled'),
  -- Day +13
  ('33333333-3333-4333-8333-333333333320', '22222222-2222-4222-8222-222222222206', '11111111-1111-4111-8111-111111111101', (date_trunc('day', now() AT TIME ZONE 'Asia/Manila') + interval '13 days 19 hours') AT TIME ZONE 'Asia/Manila', 16, 'Room A · Linen', 'scheduled')
ON CONFLICT (id) DO NOTHING;

-- 6. Anonymized Mock Members (5 members via auth.users -> handle_new_user() creates profiles)
INSERT INTO auth.users (
  id, instance_id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at, confirmation_token, email_change,
  email_change_token_new, recovery_token
)
VALUES
  ('44444444-4444-4444-8444-444444444401', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'mock.member1@example.test', crypt('MockOnly!2026', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Maya Santos"}'::jsonb, now(), now(), '', '', '', ''),
  ('44444444-4444-4444-8444-444444444402', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'mock.member2@example.test', crypt('MockOnly!2026', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Liam Bautista"}'::jsonb, now(), now(), '', '', '', ''),
  ('44444444-4444-4444-8444-444444444403', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'mock.member3@example.test', crypt('MockOnly!2026', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Tessa Lim"}'::jsonb, now(), now(), '', '', '', ''),
  ('44444444-4444-4444-8444-444444444404', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'mock.member4@example.test', crypt('MockOnly!2026', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Rafael Aquino"}'::jsonb, now(), now(), '', '', '', ''),
  ('44444444-4444-4444-8444-444444444405', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'mock.member5@example.test', crypt('MockOnly!2026', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Noelle Garcia"}'::jsonb, now(), now(), '', '', '', '')
ON CONFLICT (id) DO NOTHING;

-- Assign active plans to mock members so bookings obey plan-rules trigger
UPDATE public.profiles
SET membership_plan_id = (SELECT id FROM public.membership_plans WHERE name = 'Solace Unlimited' LIMIT 1),
    membership_started_on = CURRENT_DATE - 3,
    phone = '+63 917 555 0111'
WHERE id = '44444444-4444-4444-8444-444444444401';

UPDATE public.profiles
SET membership_plan_id = (SELECT id FROM public.membership_plans WHERE name = 'Studio 8' LIMIT 1),
    membership_started_on = CURRENT_DATE - 7,
    phone = '+63 917 555 0112'
WHERE id = '44444444-4444-4444-8444-444444444402';

UPDATE public.profiles
SET membership_plan_id = (SELECT id FROM public.membership_plans WHERE name = 'Starter 4' LIMIT 1),
    membership_started_on = CURRENT_DATE - 10,
    phone = '+63 917 555 0113'
WHERE id = '44444444-4444-4444-8444-444444444403';

UPDATE public.profiles
SET membership_plan_id = (SELECT id FROM public.membership_plans WHERE name = 'Studio 8' LIMIT 1),
    membership_started_on = CURRENT_DATE - 2,
    phone = '+63 917 555 0114'
WHERE id = '44444444-4444-4444-8444-444444444404';

UPDATE public.profiles
SET membership_plan_id = (SELECT id FROM public.membership_plans WHERE name = 'Solace Unlimited' LIMIT 1),
    membership_started_on = CURRENT_DATE - 12,
    phone = '+63 917 555 0115'
WHERE id = '44444444-4444-4444-8444-444444444405';

-- 7. ~15 Mock Member Bookings across upcoming schedules
INSERT INTO public.bookings (profile_id, class_schedule_id, status)
VALUES
  ('44444444-4444-4444-8444-444444444401', '33333333-3333-4333-8333-333333333301', 'booked'),
  ('44444444-4444-4444-8444-444444444402', '33333333-3333-4333-8333-333333333301', 'booked'),
  ('44444444-4444-4444-8444-444444444403', '33333333-3333-4333-8333-333333333302', 'booked'),
  ('44444444-4444-4444-8444-444444444404', '33333333-3333-4333-8333-333333333302', 'booked'),
  ('44444444-4444-4444-8444-444444444405', '33333333-3333-4333-8333-333333333303', 'booked'),
  ('44444444-4444-4444-8444-444444444401', '33333333-3333-4333-8333-333333333303', 'booked'),
  ('44444444-4444-4444-8444-444444444402', '33333333-3333-4333-8333-333333333304', 'booked'),
  ('44444444-4444-4444-8444-444444444403', '33333333-3333-4333-8333-333333333305', 'booked'),
  ('44444444-4444-4444-8444-444444444404', '33333333-3333-4333-8333-333333333305', 'booked'),
  ('44444444-4444-4444-8444-444444444405', '33333333-3333-4333-8333-333333333306', 'booked'),
  ('44444444-4444-4444-8444-444444444401', '33333333-3333-4333-8333-333333333307', 'booked'),
  ('44444444-4444-4444-8444-444444444402', '33333333-3333-4333-8333-333333333308', 'booked'),
  ('44444444-4444-4444-8444-444444444404', '33333333-3333-4333-8333-333333333309', 'booked'),
  ('44444444-4444-4444-8444-444444444405', '33333333-3333-4333-8333-333333333310', 'booked'),
  ('44444444-4444-4444-8444-444444444401', '33333333-3333-4333-8333-333333333311', 'booked')
ON CONFLICT (profile_id, class_schedule_id) DO NOTHING;

COMMIT;
