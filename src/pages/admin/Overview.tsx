import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../lib/toast';
import type { ClassAvailability, DashboardSummary } from '../../lib/types';
import { AppLayout } from '../../components/layout/AppLayout';
import { CountUpNumber } from '../../components/ui/CountUpNumber';

export function AdminOverviewPage() {
  const { showToast } = useToast();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [upcoming, setUpcoming] = useState<ClassAvailability[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      const [sumRes, schedRes] = await Promise.all([
        supabase.from('dashboard_summary').select('*').maybeSingle(),
        supabase
          .from('class_availability')
          .select('*')
          .eq('status', 'scheduled')
          .gte('starts_at', new Date().toISOString())
          .order('starts_at', { ascending: true })
          .limit(6),
      ]);

      if (!active) return;

      if (sumRes.error) {
        showToast(sumRes.error.message, 'error');
      } else {
        setSummary((sumRes.data ?? null) as DashboardSummary | null);
      }

      if (schedRes.error) {
        showToast(schedRes.error.message, 'error');
      } else {
        setUpcoming((schedRes.data ?? []) as ClassAvailability[]);
      }

      setLoading(false);
    }

    void load();
    return () => {
      active = false;
    };
  }, [showToast]);

  return (
    <AppLayout
      mode="admin"
      title="Studio overview"
      subtitle="Live metrics computed from the dashboard_summary SQL view."
      actions={
        <Link
          to="/admin/schedules"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-xs font-medium"
          style={{
            backgroundColor: 'var(--accent-strong)',
            color: 'var(--accent-on-strong)',
          }}
        >
          Manage schedules
          <ArrowRight size={14} strokeWidth={1.5} />
        </Link>
      }
    >
      {/* 5 Live KPI Cards */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton-shimmer h-28 rounded-[var(--radius-card)]" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div
            className="theme-surface rounded-[var(--radius-card)] border p-5"
            style={{ boxShadow: 'var(--shadow-card)' }}
          >
            <p className="text-xs uppercase tracking-[0.14em]" style={{ color: 'var(--muted)' }}>
              Active members
            </p>
            <p className="font-editorial mt-2 text-3xl">
              <CountUpNumber value={summary?.active_members ?? 0} />
            </p>
          </div>

          <div
            className="theme-surface rounded-[var(--radius-card)] border p-5"
            style={{ boxShadow: 'var(--shadow-card)' }}
          >
            <p className="text-xs uppercase tracking-[0.14em]" style={{ color: 'var(--muted)' }}>
              Bookings today
            </p>
            <p className="font-editorial mt-2 text-3xl">
              <CountUpNumber value={summary?.bookings_today ?? 0} />
            </p>
          </div>

          <div
            className="theme-surface rounded-[var(--radius-card)] border p-5"
            style={{ boxShadow: 'var(--shadow-card)' }}
          >
            <p className="text-xs uppercase tracking-[0.14em]" style={{ color: 'var(--muted)' }}>
              Upcoming classes (7d)
            </p>
            <p className="font-editorial mt-2 text-3xl">
              <CountUpNumber value={summary?.upcoming_classes_week ?? 0} />
            </p>
          </div>

          <div
            className="theme-surface rounded-[var(--radius-card)] border p-5"
            style={{ boxShadow: 'var(--shadow-card)' }}
          >
            <p className="text-xs uppercase tracking-[0.14em]" style={{ color: 'var(--muted)' }}>
              Weekly fill rate
            </p>
            <p className="font-editorial mt-2 text-3xl">
              <CountUpNumber
                value={Number(summary?.fill_rate_pct ?? 0)}
                decimals={1}
                suffix="%"
              />
            </p>
          </div>

          <div
            className="theme-surface rounded-[var(--radius-card)] border p-5 sm:col-span-2 lg:col-span-2"
            style={{ boxShadow: 'var(--shadow-card)' }}
          >
            <p className="text-xs uppercase tracking-[0.14em]" style={{ color: 'var(--muted)' }}>
              Active plan revenue estimate
            </p>
            <p className="font-editorial mt-2 text-3xl">
              <CountUpNumber
                value={Number(summary?.revenue_estimate_php ?? 0)}
                prefix="₱"
              />
            </p>
            <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
              Derived dynamically from active, unexpired member plans
            </p>
          </div>
        </div>
      )}

      {/* Next Sessions Capacity */}
      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-editorial text-xl font-normal">
            Upcoming session fill
          </h2>
          <Link
            to="/admin/bookings"
            className="editorial-link text-xs font-medium"
            style={{ color: 'var(--accent-ink)' }}
          >
            Review all bookings
          </Link>
        </div>

        <div
          className="theme-surface overflow-hidden rounded-[var(--radius-card)] border"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          {upcoming.length === 0 ? (
            <p className="p-6 text-sm" style={{ color: 'var(--muted)' }}>
              No upcoming scheduled classes.
            </p>
          ) : (
            <div className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
              {upcoming.map((s) => {
                const d = new Date(s.starts_at);
                const pct = Math.min(
                  Math.round((s.booked_count / s.capacity) * 100),
                  100
                );
                return (
                  <div
                    key={s.schedule_id}
                    className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-editorial text-lg font-normal">
                        {s.title}
                      </p>
                      <p className="text-xs" style={{ color: 'var(--muted)' }}>
                        <span className="tabular-nums">
                          {d.toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                          })}{' '}
                          ·{' '}
                          {d.toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>{' '}
                        · {s.trainer_name} · {s.room}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 sm:min-w-[180px] sm:justify-end">
                      <div
                        className="h-2 w-24 overflow-hidden rounded-full"
                        style={{ backgroundColor: 'var(--hairline)' }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: 'var(--accent)',
                          }}
                        />
                      </div>
                      <span className="tabular-nums text-xs font-medium">
                        {s.booked_count}/{s.capacity}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </AppLayout>
  );
}
