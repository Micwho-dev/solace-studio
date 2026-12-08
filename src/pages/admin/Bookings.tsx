import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../lib/toast';
import { useDebouncedValue } from '../../lib/hooks';
import type { BookingStatus } from '../../lib/types';
import { AppLayout } from '../../components/layout/AppLayout';

interface AdminBookingRow {
  id: string;
  status: BookingStatus;
  booked_at: string;
  profiles: { full_name: string; email: string } | null;
  class_schedules: {
    starts_at: string;
    room: string;
    classes: { title: string; category: string } | null;
    trainers: { full_name: string } | null;
  } | null;
}

const BOOKING_STATUSES: BookingStatus[] = ['booked', 'attended', 'no_show', 'cancelled'];

export function AdminBookingsPage() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<AdminBookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim().toLowerCase(), 240);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from('bookings')
      .select(
        'id, status, booked_at, profiles(full_name, email), class_schedules(starts_at, room, classes(title, category), trainers(full_name))'
      )
      .order('booked_at', { ascending: false });

    if (statusFilter !== 'all') {
      query = query.eq('status', statusFilter);
    }

    const { data, error } = await query;
    if (error) {
      showToast(error.message, 'error');
    } else {
      setRows((data ?? []) as unknown as AdminBookingRow[]);
    }
    setLoading(false);
  }, [statusFilter, showToast]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const filtered = useMemo(() => {
    if (!debouncedSearch) return rows;
    return rows.filter((r) => {
      const hay = [
        r.profiles?.full_name,
        r.profiles?.email,
        r.class_schedules?.classes?.title,
        r.class_schedules?.trainers?.full_name,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(debouncedSearch);
    });
  }, [rows, debouncedSearch]);

  async function updateStatus(row: AdminBookingRow, nextStatus: BookingStatus) {
    if (row.status === nextStatus) return;
    const prev = rows;
    setUpdatingId(row.id);
    setRows((list) =>
      list.map((r) => (r.id === row.id ? { ...r, status: nextStatus } : r))
    );

    const { error } = await supabase
      .from('bookings')
      .update({ status: nextStatus })
      .eq('id', row.id);

    setUpdatingId(null);

    if (error) {
      setRows(prev);
      showToast(error.message, 'error');
      return;
    }
    showToast(`Marked booking as ${nextStatus.replace('_', ' ')}.`, 'success');
  }

  return (
    <AppLayout
      mode="admin"
      title="Studio bookings"
      subtitle="Review all member reservations, mark attendance, or cancel sessions (admins are exempt from the 2-hour cutoff)."
    >
      <div
        className="theme-surface mb-5 grid gap-3 rounded-[var(--radius-card)] border p-4 sm:grid-cols-2"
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
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search member, email, class…"
            aria-label="Search bookings"
            className="min-h-[44px] w-full rounded-xl border pl-10 pr-3 text-sm"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--hairline)',
              color: 'var(--ink)',
            }}
          />
        </div>
        <select
          aria-label="Filter bookings by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[44px] rounded-xl border px-3 text-sm capitalize"
          style={{
            backgroundColor: 'var(--bg)',
            borderColor: 'var(--hairline)',
            color: 'var(--ink)',
          }}
        >
          <option value="all">All statuses</option>
          {BOOKING_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace('_', ' ')}
            </option>
          ))}
        </select>
      </div>

      <div
        className="theme-surface overflow-hidden rounded-[var(--radius-card)] border"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        {loading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skeleton-shimmer h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <p className="p-8 text-center text-sm" style={{ color: 'var(--muted)' }}>
            No matching bookings found.
          </p>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
            {filtered.map((r) => {
              const d = r.class_schedules?.starts_at
                ? new Date(r.class_schedules.starts_at)
                : null;
              return (
                <div
                  key={r.id}
                  className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-editorial text-lg font-normal">
                        {r.profiles?.full_name ?? 'Member'}
                      </p>
                      <span className="text-xs" style={{ color: 'var(--muted)' }}>
                        {r.profiles?.email}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs" style={{ color: 'var(--muted)' }}>
                      <strong style={{ color: 'var(--ink)' }}>
                        {r.class_schedules?.classes?.title}
                      </strong>{' '}
                      {d && (
                        <span className="tabular-nums">
                          ·{' '}
                          {d.toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}{' '}
                          {d.toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      )}{' '}
                      · {r.class_schedules?.room}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    {BOOKING_STATUSES.map((s) => {
                      const active = r.status === s;
                      return (
                        <button
                          key={s}
                          type="button"
                          disabled={updatingId === r.id}
                          onClick={() => void updateStatus(r, s)}
                          className="min-h-[38px] rounded-full border px-3 text-[11px] font-medium capitalize transition-colors disabled:opacity-60"
                          style={
                            active
                              ? {
                                  backgroundColor:
                                    s === 'cancelled' || s === 'no_show'
                                      ? 'var(--danger-soft)'
                                      : 'var(--success-soft)',
                                  borderColor:
                                    s === 'cancelled' || s === 'no_show'
                                      ? 'var(--danger)'
                                      : 'var(--success)',
                                  color:
                                    s === 'cancelled' || s === 'no_show'
                                      ? 'var(--danger)'
                                      : 'var(--success)',
                                }
                              : {
                                  borderColor: 'var(--hairline)',
                                  color: 'var(--muted)',
                                }
                          }
                        >
                          {s.replace('_', ' ')}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
