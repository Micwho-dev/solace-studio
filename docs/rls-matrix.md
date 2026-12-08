# SOLACE — Row Level Security (RLS) Policy Matrix

All six core tables have `ALTER TABLE ... ENABLE ROW LEVEL SECURITY`.  
Helper functions `public.is_admin()` and `public.get_my_role()` are `SECURITY DEFINER`, `STABLE`, with `SET search_path = public` so policies on `profiles` never trigger recursive lookups.

| Table | Policy Name | Operation | Target Role(s) | Expression Summary |
|---|---|---|---|---|
| `membership_plans` | `membership_plans_select_all` | `SELECT` | `anon`, `authenticated` | `USING (true)` — readable for catalog & public landing page |
| `membership_plans` | `membership_plans_insert_admin` | `INSERT` | `authenticated` | `WITH CHECK (public.is_admin())` |
| `membership_plans` | `membership_plans_update_admin` | `UPDATE` | `authenticated` | `USING (public.is_admin()) WITH CHECK (public.is_admin())` |
| `membership_plans` | `membership_plans_delete_admin` | `DELETE` | `authenticated` | `USING (public.is_admin())` |
| `profiles` | `profiles_select_own_or_admin` | `SELECT` | `authenticated` | `USING (auth.uid() = id OR public.is_admin())` |
| `profiles` | `profiles_insert_own_or_admin` | `INSERT` | `authenticated` | `WITH CHECK ((auth.uid() = id AND role = 'user') OR public.is_admin())` |
| `profiles` | `profiles_update_own_or_admin` | `UPDATE` | `authenticated` | `USING (auth.uid() = id OR public.is_admin()) WITH CHECK (public.is_admin() OR (auth.uid() = id AND role = public.get_my_role()))` |
| `profiles` | `profiles_delete_admin` | `DELETE` | `authenticated` | `USING (public.is_admin())` |
| `trainers` | `trainers_select_all` | `SELECT` | `anon`, `authenticated` | `USING (true)` — readable for catalog & public landing page |
| `trainers` | `trainers_insert_admin` | `INSERT` | `authenticated` | `WITH CHECK (public.is_admin())` |
| `trainers` | `trainers_update_admin` | `UPDATE` | `authenticated` | `USING (public.is_admin()) WITH CHECK (public.is_admin())` |
| `trainers` | `trainers_delete_admin` | `DELETE` | `authenticated` | `USING (public.is_admin())` |
| `classes` | `classes_select_all` | `SELECT` | `anon`, `authenticated` | `USING (true)` — readable for catalog & public landing page |
| `classes` | `classes_insert_admin` | `INSERT` | `authenticated` | `WITH CHECK (public.is_admin())` |
| `classes` | `classes_update_admin` | `UPDATE` | `authenticated` | `USING (public.is_admin()) WITH CHECK (public.is_admin())` |
| `classes` | `classes_delete_admin` | `DELETE` | `authenticated` | `USING (public.is_admin())` |
| `class_schedules` | `class_schedules_select_all` | `SELECT` | `anon`, `authenticated` | `USING (true)` — readable for timetable & public landing page |
| `class_schedules` | `class_schedules_insert_admin` | `INSERT` | `authenticated` | `WITH CHECK (public.is_admin())` |
| `class_schedules` | `class_schedules_update_admin` | `UPDATE` | `authenticated` | `USING (public.is_admin()) WITH CHECK (public.is_admin())` |
| `class_schedules` | `class_schedules_delete_admin` | `DELETE` | `authenticated` | `USING (public.is_admin())` |
| `bookings` | `bookings_select_own_or_admin` | `SELECT` | `authenticated` | `USING (auth.uid() = profile_id OR public.is_admin())` |
| `bookings` | `bookings_insert_own_or_admin` | `INSERT` | `authenticated` | `WITH CHECK (auth.uid() = profile_id OR public.is_admin())` |
| `bookings` | `bookings_update_own_or_admin` | `UPDATE` | `authenticated` | `USING (auth.uid() = profile_id OR public.is_admin()) WITH CHECK (auth.uid() = profile_id OR public.is_admin())` |
| `bookings` | `bookings_delete_own_or_admin` | `DELETE` | `authenticated` | `USING (auth.uid() = profile_id OR public.is_admin())` |

> **Views Note:** Both `public.class_availability` and `public.dashboard_summary` are created with `WITH (security_invoker = true)`, ensuring underlying RLS policies execute under the calling user's identity. `class_availability` calls `public.get_schedule_booked_count(schedule_id)` (`SECURITY DEFINER`) so aggregate seat counts remain accurate without exposing individual `bookings` rows.
