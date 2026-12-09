import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Calendar } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { setRedirectAfterLogin } from '../../lib/bodyTypeMatching';
import type { ClassAvailability } from '../../lib/types';

interface TimetablePreviewSectionProps {
  schedules: ClassAvailability[];
  loading: boolean;
  error: string | null;
}

function formatDayTime(iso: string) {
  const d = new Date(iso);
  return {
    day: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
    time: d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
  };
}

export function TimetablePreviewSection({
  schedules,
  loading,
  error,
}: TimetablePreviewSectionProps) {
  const { user, isAdmin } = useAuth();
  const reduced = useReducedMotion();
  const targetHref = user
    ? isAdmin
      ? '/admin'
      : '/app/timetable'
    : '/signup?redirect=%2Fapp%2Ftimetable';

  return (
    <section
      id="timetable"
      className="border-b py-24 sm:py-28"
      style={{ borderColor: 'var(--hairline)' }}
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p
              className="text-xs font-medium uppercase tracking-[0.18em]"
              style={{ color: 'var(--accent-ink)' }}
            >
              This Week at SOLACE
            </p>
            <h2
              className="font-editorial mt-2 font-normal"
              style={{ fontSize: 'var(--text-h2)' }}
            >
              Live timetable preview
            </h2>
          </div>
          <Link
            to={targetHref}
            onClick={() => {
              if (!user) setRedirectAfterLogin('/app/timetable');
            }}
            className="editorial-link inline-flex min-h-[44px] items-center gap-1.5 self-start text-sm font-medium sm:self-auto"
            style={{ color: 'var(--accent-ink)' }}
          >
            {user ? 'Open full timetable' : 'Sign up to reserve'}
            <ArrowRight size={15} strokeWidth={1.5} />
          </Link>
        </div>

        <div
          className="theme-surface mt-8 overflow-hidden rounded-[var(--radius-card)] border"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          {loading ? (
            <div className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between gap-4 px-5 py-5">
                  <div className="space-y-2">
                    <div className="skeleton-shimmer h-4 w-32 rounded-full" />
                    <div className="skeleton-shimmer h-5 w-52 rounded-full" />
                  </div>
                  <div className="skeleton-shimmer h-8 w-24 rounded-full" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="px-6 py-10 text-center text-sm" style={{ color: 'var(--danger)' }}>
              Could not load upcoming sessions: {error}
            </div>
          ) : schedules.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
              <Calendar size={22} strokeWidth={1.5} style={{ color: 'var(--muted)' }} />
              <p className="text-sm" style={{ color: 'var(--muted)' }}>
                No upcoming scheduled classes right now. Check back soon.
              </p>
            </div>
          ) : (
            <div className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
              {schedules.slice(0, 6).map((item, idx) => {
                const { day, time } = formatDayTime(item.starts_at);
                const full = item.spots_left <= 0;

                return (
                  <motion.div
                    key={item.schedule_id}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
                    whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-20px' }}
                    transition={{
                      duration: 0.35,
                      delay: idx * 0.05,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-5"
                  >
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-7">
                      <div className="min-w-[140px]">
                        <p className="tabular-nums text-sm font-medium">{time}</p>
                        <p className="text-xs" style={{ color: 'var(--muted)' }}>
                          {day}
                        </p>
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-editorial text-lg font-normal">
                            {item.title}
                          </h3>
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
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <span
                        className="tabular-nums text-xs font-medium"
                        style={{
                          color: full ? 'var(--danger)' : 'var(--success)',
                        }}
                      >
                        {full
                          ? 'Class full'
                          : `${item.spots_left} ${item.spots_left === 1 ? 'spot' : 'spots'} left`}
                      </span>
                      {(() => {
                        const rowReserveTarget = `/app/timetable?category=${encodeURIComponent(item.category)}&class=${encodeURIComponent(item.class_id)}`;
                        const rowHref = user
                          ? isAdmin
                            ? '/admin'
                            : rowReserveTarget
                          : `/signup?redirect=${encodeURIComponent(rowReserveTarget)}`;
                        return (
                          <Link
                            to={rowHref}
                            onClick={() => {
                              if (!user) setRedirectAfterLogin(rowReserveTarget);
                            }}
                            className="inline-flex min-h-[40px] items-center rounded-full border px-4 text-xs font-medium transition-colors hover:border-[var(--accent)]"
                            style={{
                              borderColor: 'var(--hairline)',
                              color: 'var(--ink)',
                            }}
                          >
                            {user ? 'Book' : 'Join to book'}
                          </Link>
                        );
                      })()}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
