import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { Bookmark, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { useToast } from '../../lib/toast';
import { isWithinCancelCutoff } from '../../lib/hooks';
import type { BookingStatus } from '../../lib/types';
import { AppLayout } from '../../components/layout/AppLayout';

interface BookingRow {
  id: string;
  status: BookingStatus;
  booked_at: string;
  class_schedule_id: string;
  class_schedules: {
    id: string;
    starts_at: string;
    room: string;
    status: string;
    classes: { title: string; category: string; duration_minutes: number } | null;
    trainers: { full_name: string } | null;
  } | null;
}

type BookingTab = 'upcoming' | 'past' | 'cancelled';

export function MyBookingsPage() {
  const { user, profile } = useAuth();
  const { showToast } = useToast();
  const reduced = useReducedMotion();
  const [rows, setRows] = useState<BookingRow[]>([]);
  const [tab, setTab] = useState<BookingTab>('upcoming');
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('bookings')
      .select(
        'id, status, booked_at, class_schedule_id, class_schedules(id, starts_at, room, status, classes(title, category, duration_minutes), trainers(full_name))'
      )
      .eq('profile_id', user.id)
      .order('booked_at', { ascending: false });

    if (error) {
      showToast(error.message, 'error');
    } else {
      setRows((data ?? []) as unknown as BookingRow[]);
    }
    setLoading(false);
  }, [user, showToast]);

  useEffect(() => {
    void fetchBookings();
  }, [fetchBookings]);

  const filtered = useMemo(() => {
    const now = Date.now();
    return rows
      .filter((r) => {
        const startsAt = r.class_schedules?.starts_at
          ? new Date(r.class_schedules.starts_at).getTime()
          : 0;
        if (tab === 'cancelled') return r.status === 'cancelled';
        if (tab === 'past') {
          return (
            r.status === 'attended' ||
            r.status === 'no_show' ||
            (r.status === 'booked' && startsAt <= now)
          );
        }
        return r.status === 'booked' && startsAt > now;
      })
      .sort((a, b) => {
        const ta = new Date(a.class_schedules?.starts_at ?? 0).getTime();
        const tb = new Date(b.class_schedules?.starts_at ?? 0).getTime();
        return tab === 'upcoming' ? ta - tb : tb - ta;
      });
  }, [rows, tab]);

  async function handleCancel(row: BookingRow) {
    const prev = rows;
    setPendingId(row.id);
    setRows((list) =>
      list.map((r) => (r.id === row.id ? { ...r, status: 'cancelled' } : r))
    );

    const { error } = await supabase
      .from('bookings')
      .update({ status: 'cancelled' })
      .eq('id', row.id);

    setPendingId(null);

    if (error) {
      setRows(prev);
      showToast(error.message, 'error');
      return;
    }
    showToast('Booking cancelled.', 'info');
  }

  return (
    <AppLayout
      mode="member"
      title="My bookings"
      subtitle="Manage upcoming reservations and view your attendance history."
      actions={
        <Link
          to="/app/timetable"
          className="inline-flex min-h-[44px] items-center rounded-full px-5 text-xs font-medium"
          style={{
            backgroundColor: 'var(--accent-strong)',
            color: 'var(--accent-on-strong)',
          }}
        >
          Browse timetable
        </Link>
      }
    >
      {/* Gliding Filter Tabs */}
      <div
        className="mb-5 inline-flex w-full max-w-full flex-wrap gap-1.5 rounded-2xl border p-1.5 sm:w-auto sm:rounded-full sm:p-1"
        style={{ borderColor: 'var(--hairline)', backgroundColor: 'var(--surface)' }}
      >
        {(
          [
            ['upcoming', 'Upcoming'],
            ['past', 'Past & Attended'],
            ['cancelled', 'Cancelled'],
          ] as Array<[BookingTab, string]>
        ).map(([key, label]) => {
          const active = tab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className="relative min-h-[42px] flex-1 whitespace-nowrap rounded-xl px-4 text-xs font-medium transition-colors sm:flex-none sm:rounded-full sm:px-5"
              style={{
                color: active ? 'var(--accent-on-strong)' : 'var(--ink)',
              }}
            >
              {active && (
                <motion.span
                  layoutId="bookings-tab-pill"
                  transition={
                    reduced
                      ? { duration: 0.15 }
                      : { type: 'spring', stiffness: 380, damping: 32 }
                  }
                  aria-hidden="true"
                  className="absolute inset-0 rounded-xl sm:rounded-full"
                  style={{ backgroundColor: 'var(--accent-strong)' }}
                />
              )}
              <span className="relative z-10">{label}</span>
            </button>
          );
        })}
      </div>

      <div
        className="theme-surface overflow-hidden rounded-[var(--radius-card)] border"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        {loading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="skeleton-shimmer h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
            <Bookmark size={22} strokeWidth={1.5} style={{ color: 'var(--muted)' }} />
            <p className="text-sm" style={{ color: 'var(--muted)' }}>
              No {tab} bookings yet.
            </p>
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
            {filtered.map((row) => {
              const sched = row.class_schedules;
              const startsAt = sched?.starts_at ?? '';
              const dateObj = startsAt ? new Date(startsAt) : null;
              const cutoffLocked =
                profile?.role !== 'admin' &&
                startsAt !== '' &&
                isWithinCancelCutoff(startsAt);

              return (
                <div
                  key={row.id}
                  className="flex flex-col justify-between gap-3 px-5 py-5 sm:flex-row sm:items-center sm:px-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-editorial text-lg font-normal">
                        {sched?.classes?.title ?? 'Studio Class'}
                      </h2>
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize"
                        style={{
                          backgroundColor:
                            row.status === 'booked' || row.status === 'attended'
                              ? 'var(--success-soft)'
                              : row.status === 'cancelled'
                                ? 'var(--warning-soft)'
                                : 'var(--danger-soft)',
                          color:
                            row.status === 'booked' || row.status === 'attended'
                              ? 'var(--success)'
                              : row.status === 'cancelled'
                                ? 'var(--warning)'
                                : 'var(--danger)',
                        }}
                      >
                        {row.status.replace('_', ' ')}
                      </span>
                    </div>
                    {dateObj && (
                      <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
                        <span className="tabular-nums">
                          {dateObj.toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                          })}{' '}
                          ·{' '}
                          {dateObj.toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>{' '}
                        · {sched?.trainers?.full_name ?? 'Coach'} · {sched?.room}
                      </p>
                    )}
                  </div>

                  {tab === 'upcoming' && row.status === 'booked' && (
                    <div className="flex flex-col items-start gap-1 sm:items-end">
                      <button
                        type="button"
                        disabled={cutoffLocked || pendingId === row.id}
                        onClick={() => void handleCancel(row)}
                        title={
                          cutoffLocked
                            ? 'Cancellations close 2 hours before class'
                            : 'Cancel booking'
                        }
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors hover:border-[var(--danger)] hover:text-[var(--danger)] disabled:cursor-not-allowed disabled:opacity-50"
                        style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                      >
                        {pendingId === row.id && (
                          <Loader2 size={14} className="animate-spin" />
                        )}
                        Cancel booking
                      </button>
                      {cutoffLocked && (
                        <span className="text-[11px]" style={{ color: 'var(--warning)' }}>
                          Cancellations close 2 hours before class
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
