import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { Calendar, Search, Sparkles, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { useToast } from '../../lib/toast';
import {
  getCancellationCutoffInfo,
  getManilaNowParts,
  SITE,
  validateClassTimeBounds,
} from '../../lib/siteConfig';
import {
  evaluateMemberPlan,
  isWithinCancelCutoff,
  useDebouncedValue,
} from '../../lib/hooks';
import {
  CLASS_CATEGORIES,
  type Booking,
  type ClassAvailability,
  type ClassLevel,
  type Trainer,
} from '../../lib/types';
import { AppLayout } from '../../components/layout/AppLayout';
import { BookingActionButton } from '../../components/booking/BookingActionButton';

const LEVELS: ClassLevel[] = ['beginner', 'intermediate', 'advanced'];

function toDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildNextDays(count: number) {
  const today = new Date();
  return Array.from({ length: count }, (_, idx) => {
    const d = new Date(today);
    d.setDate(today.getDate() + idx);
    return {
      key: toDayKey(d),
      weekday: idx === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNum: d.getDate(),
      month: d.toLocaleDateString('en-US', { month: 'short' }),
      date: d,
    };
  });
}

export function TimetablePage() {
  const { user, profile } = useAuth();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const reduced = useReducedMotion();
  const days = useMemo(() => buildNextDays(14), []);

  const initialCategory = searchParams.get('category');
  const [selectedDay, setSelectedDay] = useState<string>(
    initialCategory ? 'all' : days[0].key
  );
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput.trim(), 280);
  const [category, setCategory] = useState<string>(
    initialCategory && (CLASS_CATEGORIES as readonly string[]).includes(initialCategory)
      ? initialCategory
      : 'all'
  );
  const [level, setLevel] = useState<string>('all');
  const [trainerId, setTrainerId] = useState<string>('all');

  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [schedules, setSchedules] = useState<ClassAvailability[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [scheduleStartsById, setScheduleStartsById] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingIds, setPendingIds] = useState<Record<string, boolean>>({});
  const [justReservedIds, setJustReservedIds] = useState<Record<string, boolean>>({});

  // Load trainer filter options once
  useEffect(() => {
    supabase
      .from('trainers')
      .select('*')
      .eq('is_active', true)
      .order('full_name')
      .then(({ data }) => {
        if (data) setTrainers(data as Trainer[]);
      });
  }, []);

  // Load user's bookings (plus schedule timestamps for monthly quota count)
  const loadMyBookings = useCallback(async () => {
    if (!user) return;
    const { data, error: bErr } = await supabase
      .from('bookings')
      .select('*, class_schedules(starts_at)')
      .eq('profile_id', user.id);

    if (bErr) {
      showToast(bErr.message, 'error');
      return;
    }

    const rows = (data ?? []) as Array<
      Booking & { class_schedules?: { starts_at: string } | null }
    >;
    const startMap: Record<string, string> = {};
    const cleanBookings: Booking[] = rows.map((row) => {
      if (row.class_schedules?.starts_at) {
        startMap[row.class_schedule_id] = row.class_schedules.starts_at;
      }
      return {
        id: row.id,
        profile_id: row.profile_id,
        class_schedule_id: row.class_schedule_id,
        status: row.status,
        booked_at: row.booked_at,
      };
    });
    setScheduleStartsById(startMap);
    setBookings(cleanBookings);
  }, [user, showToast]);

  useEffect(() => {
    void loadMyBookings();
  }, [loadMyBookings]);

  // Supabase-backed search + filters
  const loadSchedules = useCallback(async () => {
    setLoading(true);
    setError(null);

    let query = supabase
      .from('class_availability')
      .select('*')
      .eq('status', 'scheduled')
      .order('starts_at', { ascending: true });

    if (selectedDay === 'all') {
      const startIso = new Date().toISOString();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + 14);
      query = query.gte('starts_at', startIso).lte('starts_at', endDate.toISOString());
    } else {
      const dayStart = new Date(`${selectedDay}T00:00:00`);
      const dayEnd = new Date(`${selectedDay}T23:59:59.999`);
      query = query
        .gte('starts_at', dayStart.toISOString())
        .lte('starts_at', dayEnd.toISOString());
    }

    if (category !== 'all') query = query.eq('category', category);
    if (level !== 'all') query = query.eq('level', level);
    if (trainerId !== 'all') query = query.eq('trainer_id', trainerId);
    if (debouncedSearch) {
      query = query.or(
        `title.ilike.%${debouncedSearch}%,trainer_name.ilike.%${debouncedSearch}%,room.ilike.%${debouncedSearch}%`
      );
    }

    const { data, error: qErr } = await query;
    if (qErr) {
      setError(qErr.message);
      showToast(qErr.message, 'error');
    } else {
      setSchedules((data ?? []) as ClassAvailability[]);
    }
    setLoading(false);
  }, [selectedDay, category, level, trainerId, debouncedSearch, showToast]);

  useEffect(() => {
    void loadSchedules();
  }, [loadSchedules]);

  // Count confirmed bookings per calendar month (YYYY-MM) for plan-limit evaluation
  const monthlyCountByMonth = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const b of bookings) {
      if (b.status !== 'booked' && b.status !== 'attended') continue;
      const startsAt = scheduleStartsById[b.class_schedule_id];
      if (!startsAt) continue;
      const d = new Date(startsAt);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      counts[key] = (counts[key] ?? 0) + 1;
    }
    return counts;
  }, [bookings, scheduleStartsById]);

  const bookingsBySchedule = useMemo(() => {
    const map: Record<string, Booking> = {};
    for (const b of bookings) {
      map[b.class_schedule_id] = b;
    }
    return map;
  }, [bookings]);

  async function handleBook(item: ClassAvailability) {
    if (!user) return;
    const existing = bookingsBySchedule[item.schedule_id];
    const prevBookings = bookings;
    const prevSchedules = schedules;

    // Optimistic UI update
    const tempBooking: Booking = existing
      ? { ...existing, status: 'booked', booked_at: new Date().toISOString() }
      : {
          id: `temp-${item.schedule_id}`,
          profile_id: user.id,
          class_schedule_id: item.schedule_id,
          status: 'booked',
          booked_at: new Date().toISOString(),
        };

    setPendingIds((p) => ({ ...p, [item.schedule_id]: true }));
    setBookings((prev) =>
      existing
        ? prev.map((b) => (b.id === existing.id ? tempBooking : b))
        : [...prev, tempBooking]
    );
    setScheduleStartsById((prev) => ({
      ...prev,
      [item.schedule_id]: item.starts_at,
    }));
    setSchedules((prev) =>
      prev.map((s) =>
        s.schedule_id === item.schedule_id
          ? {
              ...s,
              booked_count: s.booked_count + 1,
              spots_left: Math.max(s.spots_left - 1, 0),
            }
          : s
      )
    );

    const { data, error: dbErr } = existing
      ? await supabase
          .from('bookings')
          .update({ status: 'booked', booked_at: new Date().toISOString() })
          .eq('id', existing.id)
          .select()
          .single()
      : await supabase
          .from('bookings')
          .insert({
            profile_id: user.id,
            class_schedule_id: item.schedule_id,
            status: 'booked',
          })
          .select()
          .single();

    setPendingIds((p) => ({ ...p, [item.schedule_id]: false }));

    if (dbErr) {
      // Rollback optimistic update on trigger/RLS error and surface exact message
      setBookings(prevBookings);
      setSchedules(prevSchedules);
      showToast(dbErr.message, 'error');
      return;
    }

    if (data) {
      const saved = data as Booking;
      setBookings((prev) =>
        prev.map((b) =>
          b.class_schedule_id === item.schedule_id ? saved : b
        )
      );
    }
    setJustReservedIds((p) => ({ ...p, [item.schedule_id]: true }));
    const cutoffInfo = getCancellationCutoffInfo(item.starts_at, 2, SITE.hours);
    showToast(
      `Reserved spot for ${item.title}. Cancel free until ${cutoffInfo.cutoffLabel}.`,
      'success'
    );
  }

  async function handleCancel(item: ClassAvailability) {
    const existing = bookingsBySchedule[item.schedule_id];
    if (!existing) return;

    const prevBookings = bookings;
    const prevSchedules = schedules;

    setPendingIds((p) => ({ ...p, [item.schedule_id]: true }));
    setBookings((prev) =>
      prev.map((b) => (b.id === existing.id ? { ...b, status: 'cancelled' } : b))
    );
    setSchedules((prev) =>
      prev.map((s) =>
        s.schedule_id === item.schedule_id
          ? {
              ...s,
              booked_count: Math.max(s.booked_count - 1, 0),
              spots_left: s.spots_left + 1,
            }
          : s
      )
    );

    const { error: dbErr } = await supabase
      .from('bookings')
      .update({ status: 'cancelled' })
      .eq('id', existing.id);

    setPendingIds((p) => ({ ...p, [item.schedule_id]: false }));

    if (dbErr) {
      setBookings(prevBookings);
      setSchedules(prevSchedules);
      showToast(dbErr.message, 'error');
      return;
    }

    setJustReservedIds((p) => ({ ...p, [item.schedule_id]: false }));
    showToast(`Cancelled reservation for ${item.title}.`, 'info');
  }

  return (
    <AppLayout
      mode="member"
      title="Weekly timetable"
      subtitle="Browse upcoming studio sessions and reserve your mat."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {profile?.preferred_category && (
            <button
              type="button"
              onClick={() => {
                if (category === profile.preferred_category) {
                  setCategory('all');
                } else {
                  setCategory(profile.preferred_category!);
                  setSelectedDay('all');
                }
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors"
              style={
                category === profile.preferred_category
                  ? {
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--accent)',
                      color: 'var(--accent-ink)',
                    }
                  : {
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--hairline)',
                      color: 'var(--ink)',
                    }
              }
            >
              <Sparkles size={14} strokeWidth={1.6} />
              My focus: {profile.preferred_category}
            </button>
          )}
          {!profile?.membership_plan_id && (
            <Link
              to="/app/plans"
              className="inline-flex min-h-[44px] items-center rounded-full px-5 text-xs font-medium"
              style={{
                backgroundColor: 'var(--accent-strong)',
                color: 'var(--accent-on-strong)',
              }}
            >
              Choose a plan
            </Link>
          )}
        </div>
      }
    >
      {/* Horizontal Snap Day-Picker */}
      <div className="solace-track-strip mb-5 flex gap-2 pb-2">
        <button
          type="button"
          onClick={() => setSelectedDay('all')}
          className="min-h-[56px] shrink-0 snap-start rounded-2xl border px-4 text-xs font-medium transition-colors"
          style={
            selectedDay === 'all'
              ? {
                  backgroundColor: 'var(--accent-strong)',
                  borderColor: 'var(--accent-strong)',
                  color: 'var(--accent-on-strong)',
                }
              : {
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--hairline)',
                  color: 'var(--ink)',
                }
          }
        >
          All 14 days
        </button>

        {days.map((d) => {
          const active = selectedDay === d.key;
          return (
            <button
              key={d.key}
              type="button"
              onClick={() => setSelectedDay(d.key)}
              className="flex min-h-[56px] min-w-[70px] shrink-0 snap-start flex-col items-center justify-center rounded-2xl border px-3 py-2 text-xs transition-colors"
              style={
                active
                  ? {
                      backgroundColor: 'var(--accent-strong)',
                      borderColor: 'var(--accent-strong)',
                      color: 'var(--accent-on-strong)',
                    }
                  : {
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--hairline)',
                      color: 'var(--ink)',
                    }
              }
            >
              <span className="text-[11px] opacity-85">{d.weekday}</span>
              <span className="tabular-nums mt-0.5 text-sm font-semibold">
                {d.dayNum} {d.month}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Filters */}
      <div
        className="theme-surface mb-6 grid gap-3 rounded-[var(--radius-card)] border p-4 sm:grid-cols-2 lg:grid-cols-4"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        <div className="relative">
          <Search
            size={16}
            strokeWidth={1.5}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--muted)' }}
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search class, coach, room…"
            aria-label="Search timetable"
            className="min-h-[44px] w-full rounded-xl border pl-10 pr-8 text-sm"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--hairline)',
              color: 'var(--ink)',
            }}
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1"
              style={{ color: 'var(--muted)' }}
            >
              <X size={14} />
            </button>
          )}
        </div>

        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="min-h-[44px] w-full rounded-xl border px-3 py-2.5 text-sm leading-snug"
          style={{
            backgroundColor: 'var(--bg)',
            borderColor: 'var(--hairline)',
            color: 'var(--ink)',
          }}
        >
          <option value="all">All disciplines</option>
          {CLASS_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by level"
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="min-h-[44px] w-full rounded-xl border px-3 py-2.5 text-sm capitalize leading-snug"
          style={{
            backgroundColor: 'var(--bg)',
            borderColor: 'var(--hairline)',
            color: 'var(--ink)',
          }}
        >
          <option value="all">All levels</option>
          {LEVELS.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by trainer"
          value={trainerId}
          onChange={(e) => setTrainerId(e.target.value)}
          className="min-h-[44px] w-full rounded-xl border px-3 py-2.5 text-sm leading-snug"
          style={{
            backgroundColor: 'var(--bg)',
            borderColor: 'var(--hairline)',
            color: 'var(--ink)',
          }}
        >
          <option value="all">All trainers</option>
          {trainers.map((t) => (
            <option key={t.id} value={t.id}>
              {t.full_name}
            </option>
          ))}
        </select>
      </div>

      {/* Vertical Class Rows */}
      <div
        className="theme-surface overflow-hidden rounded-[var(--radius-card)] border"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        {loading ? (
          <div className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between gap-4 p-5">
                <div className="space-y-2">
                  <div className="skeleton-shimmer h-4 w-28 rounded-full" />
                  <div className="skeleton-shimmer h-5 w-52 rounded-full" />
                </div>
                <div className="skeleton-shimmer h-10 w-24 rounded-full" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-8 text-center text-sm" style={{ color: 'var(--danger)' }}>
            Failed to load timetable: {error}
          </div>
        ) : schedules.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
            <Calendar size={22} strokeWidth={1.5} style={{ color: 'var(--muted)' }} />
            <p className="text-sm" style={{ color: 'var(--muted)' }}>
              No classes match your filters on this day. Try another day or clear filters.
            </p>
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
            {schedules.map((item, idx) => {
              const startDate = new Date(item.starts_at);
              const monthKey = `${startDate.getFullYear()}-${startDate.getMonth()}`;
              const planEval = evaluateMemberPlan(
                profile,
                monthlyCountByMonth[monthKey] ?? 0,
                startDate
              );
              const existingBooking = bookingsBySchedule[item.schedule_id];
              const isBooked =
                existingBooking?.status === 'booked' ||
                existingBooking?.status === 'attended';
              const isPast = startDate.getTime() <= Date.now();
              const manilaStart = getManilaNowParts(startDate.getTime());
              const hoursCheck = validateClassTimeBounds(
                manilaStart.time12h,
                item.duration_minutes,
                manilaStart.dateStr,
                SITE.hours
              );
              const cutoffInfo = getCancellationCutoffInfo(item.starts_at, 2, SITE.hours);

              return (
                <motion.div
                  key={item.schedule_id}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: Math.min(idx * 0.035, 0.28),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="flex flex-col gap-4 px-5 py-5 transition-colors hover:bg-black/[0.015] dark:hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
                    <div className="min-w-[125px]">
                      <p className="tabular-nums text-sm font-semibold">
                        {startDate.toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                      <p className="text-xs" style={{ color: 'var(--muted)' }}>
                        {startDate.toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-editorial text-lg font-normal">
                          {item.title}
                        </h2>
                        <span
                          className="rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize"
                          style={{
                            borderColor: 'var(--hairline)',
                            color: 'var(--muted)',
                          }}
                        >
                          {item.level}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs" style={{ color: 'var(--muted)' }}>
                        {item.category} · {item.trainer_name} · {item.room} ·{' '}
                        <span className="tabular-nums">{item.duration_minutes}m</span>
                      </p>
                      <p
                        className="tabular-nums mt-1 text-xs font-medium"
                        style={{
                          color: item.spots_left <= 0 ? 'var(--danger)' : 'var(--success)',
                        }}
                      >
                        {item.spots_left <= 0
                          ? '0 spots left'
                          : `${item.spots_left} of ${item.capacity} spots left`}
                      </p>
                    </div>
                  </div>

                  <BookingActionButton
                    isBooked={isBooked}
                    isFull={item.spots_left <= 0}
                    isPast={isPast}
                    isCancelledSchedule={item.status !== 'scheduled' || !hoursCheck.valid}
                    outsideHoursReason={!hoursCheck.valid ? hoursCheck.reason : null}
                    cancelCutoffLabel={cutoffInfo.cutoffLabel}
                    inCancelCutoff={
                      profile?.role !== 'admin' && isWithinCancelCutoff(item.starts_at)
                    }
                    planDisabledReason={planEval.reason}
                    pending={Boolean(pendingIds[item.schedule_id])}
                    justReserved={Boolean(justReservedIds[item.schedule_id])}
                    onBook={() => void handleBook(item)}
                    onCancel={() => void handleCancel(item)}
                  />
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
