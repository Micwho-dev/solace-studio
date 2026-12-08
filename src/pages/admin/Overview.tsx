import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../lib/toast';
import { STUDIO_IMAGES } from '../../lib/images';
import type { ClassAvailability, DashboardSummary } from '../../lib/types';
import { AppLayout } from '../../components/layout/AppLayout';
import { CountUpNumber } from '../../components/ui/CountUpNumber';

export function AdminOverviewPage() {
  const { showToast } = useToast();
  const reduced = useReducedMotion();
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
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-xs font-medium transition-transform hover:scale-[1.02]"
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
      {/* Gradient-masked Admin Pulse Banner */}
      <motion.div
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
        animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative mb-6 overflow-hidden rounded-[var(--radius-card)] border p-6 sm:p-7"
        style={{
          background:
            'linear-gradient(125deg, color-mix(in srgb, var(--accent-soft) 72%, var(--surface)) 0%, var(--surface) 68%)',
          borderColor: 'var(--hairline)',
          boxShadow: 'var(--shadow-soft)',
        }}
      >
        <img
          src={STUDIO_IMAGES.classes['Muscle Building'].src}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-1/2 object-cover opacity-20 sm:block"
          style={{
            maskImage: 'linear-gradient(to left, black 15%, transparent 95%)',
            WebkitMaskImage: 'linear-gradient(to left, black 15%, transparent 95%)',
          }}
        />
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em]"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--hairline)',
                color: 'var(--accent-ink)',
              }}
            >
              <Sparkles size={12} />
              Live Studio Operations
            </span>
            <h2 className="font-editorial mt-2.5 text-2xl font-normal">
              Muscle Building · Yoga · Calisthenics
            </h2>
            <p className="mt-1 max-w-lg text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
              Monitor active member cadence, real-time room capacities, and
              weekly booking momentum across all disciplines.
            </p>
          </div>
          <Link
            to="/admin/classes"
            className="inline-flex min-h-[42px] shrink-0 items-center gap-2 self-start rounded-full border px-4 text-xs font-medium transition-colors hover:border-[var(--accent)] sm:self-auto"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--hairline)',
              color: 'var(--ink)',
            }}
          >
            Edit class catalog
            <ArrowRight size={13} />
          </Link>
        </div>
      </motion.div>

      {/* 5 Live KPI Cards */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton-shimmer h-28 rounded-[var(--radius-card)]" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { label: 'Active members', content: <CountUpNumber value={summary?.active_members ?? 0} />, span: '' },
            { label: 'Bookings today', content: <CountUpNumber value={summary?.bookings_today ?? 0} />, span: '' },
            { label: 'Upcoming classes (7d)', content: <CountUpNumber value={summary?.upcoming_classes_week ?? 0} />, span: '' },
            {
              label: 'Weekly fill rate',
              content: (
                <CountUpNumber
                  value={Number(summary?.fill_rate_pct ?? 0)}
                  decimals={1}
                  suffix="%"
                />
              ),
              span: '',
            },
            {
              label: 'Active plan revenue estimate',
              content: (
                <CountUpNumber
                  value={Number(summary?.revenue_estimate_php ?? 0)}
                  prefix="₱"
                />
              ),
              sub: 'Derived dynamically from active, unexpired member plans',
              span: 'sm:col-span-2 lg:col-span-2',
            },
          ].map((card, idx) => (
            <motion.div
              key={card.label}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                delay: idx * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`theme-surface rounded-[var(--radius-card)] border p-5 transition-transform duration-200 hover:-translate-y-0.5 ${card.span}`}
              style={{ boxShadow: 'var(--shadow-card)' }}
            >
              <p className="text-xs uppercase tracking-[0.14em]" style={{ color: 'var(--muted)' }}>
                {card.label}
              </p>
              <p className="font-editorial mt-2 text-3xl">{card.content}</p>
              {card.sub && (
                <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
                  {card.sub}
                </p>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Next Sessions Capacity with Animated Fill Bars */}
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
              {upcoming.map((s, idx) => {
                const d = new Date(s.starts_at);
                const pct = Math.min(
                  Math.round((s.booked_count / s.capacity) * 100),
                  100
                );
                return (
                  <motion.div
                    key={s.schedule_id}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-20px' }}
                    transition={{
                      duration: 0.35,
                      delay: idx * 0.05,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="flex flex-col justify-between gap-3 px-5 py-4 transition-colors hover:bg-black/[0.015] dark:hover:bg-white/[0.02] sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-editorial text-lg font-normal">
                          {s.title}
                        </p>
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em]"
                          style={{
                            backgroundColor: 'var(--accent-soft)',
                            color: 'var(--accent-ink)',
                          }}
                        >
                          {s.category}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs" style={{ color: 'var(--muted)' }}>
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
                    <div className="flex items-center gap-3 sm:min-w-[190px] sm:justify-end">
                      <div
                        className="h-2.5 w-28 overflow-hidden rounded-full"
                        style={{ backgroundColor: 'var(--hairline)' }}
                      >
                        <motion.div
                          initial={reduced ? { width: `${pct}%` } : { width: '0%' }}
                          whileInView={{ width: `${pct}%` }}
                          viewport={{ once: true }}
                          transition={{
                            duration: 0.65,
                            delay: 0.1 + idx * 0.06,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="h-full rounded-full"
                          style={{
                            background:
                              'linear-gradient(90deg, var(--accent-strong), var(--accent))',
                          }}
                        />
                      </div>
                      <span className="tabular-nums text-xs font-medium">
                        {s.booked_count}/{s.capacity}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </AppLayout>
  );
}
