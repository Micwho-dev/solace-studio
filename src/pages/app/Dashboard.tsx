import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, CalendarDays, Megaphone } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { useToast } from '../../lib/toast';
import { useAdminStore } from '../../lib/adminStoreContext';
import { evaluateMemberPlan } from '../../lib/hooks';
import { STUDIO_IMAGES } from '../../lib/images';
import { AppLayout } from '../../components/layout/AppLayout';
import { CountUpNumber } from '../../components/ui/CountUpNumber';
import { MemberProgramDemos } from '../../components/booking/MemberProgramDemos';

interface DashboardBooking {
  id: string;
  status: string;
  class_schedule_id: string;
  class_schedules: {
    starts_at: string;
    room: string;
    classes: { title: string; category: string } | null;
    trainers: { full_name: string } | null;
  } | null;
}

export function MemberDashboardPage() {
  const { user, profile } = useAuth();
  const { showToast } = useToast();
  const { announcements } = useAdminStore();
  const reduced = useReducedMotion();
  const [bookings, setBookings] = useState<DashboardBooking[]>([]);
  const [loading, setLoading] = useState(true);

  const memberAnnouncements = useMemo(
    () =>
      announcements.filter(
        (a) =>
          a.status === 'Published' &&
          (a.audience === 'All members' ||
            a.audience === profile?.preferred_category ||
            a.audience === profile?.membership_plans?.name)
      ),
    [announcements, profile]
  );

  useEffect(() => {
    if (!user) return;
    supabase
      .from('bookings')
      .select(
        'id, status, class_schedule_id, class_schedules(starts_at, room, classes(title, category), trainers(full_name))'
      )
      .eq('profile_id', user.id)
      .in('status', ['booked', 'attended'])
      .then(({ data, error }) => {
        if (error) {
          showToast(error.message, 'error');
        } else {
          setBookings((data ?? []) as unknown as DashboardBooking[]);
        }
        setLoading(false);
      });
  }, [user, showToast]);

  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}-${now.getMonth()}`;

  const { upcoming, usedThisMonth } = useMemo(() => {
    let monthCount = 0;
    const future: DashboardBooking[] = [];

    for (const b of bookings) {
      const startsAt = b.class_schedules?.starts_at;
      if (!startsAt) continue;
      const d = new Date(startsAt);
      if (`${d.getFullYear()}-${d.getMonth()}` === currentMonthKey) {
        monthCount += 1;
      }
      if (b.status === 'booked' && d.getTime() > now.getTime()) {
        future.push(b);
      }
    }

    future.sort(
      (a, b) =>
        new Date(a.class_schedules!.starts_at).getTime() -
        new Date(b.class_schedules!.starts_at).getTime()
    );

    return { upcoming: future, usedThisMonth: monthCount };
  }, [bookings, currentMonthKey]);

  const planEval = evaluateMemberPlan(profile, usedThisMonth);
  const plan = profile?.membership_plans;
  const focusImg = profile?.preferred_category
    ? STUDIO_IMAGES.classes[profile.preferred_category]
    : STUDIO_IMAGES.hero;

  return (
    <AppLayout
      mode="member"
      title={`Welcome, ${profile?.full_name.split(' ')[0] ?? 'Member'}`}
      subtitle="Your upcoming practice, monthly cadence, and chosen exercise track."
      actions={
        <Link
          to={
            profile?.preferred_category
              ? `/app/timetable?category=${encodeURIComponent(profile.preferred_category)}`
              : '/app/timetable'
          }
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-xs font-medium transition-transform hover:scale-[1.02]"
          style={{
            backgroundColor: 'var(--accent-strong)',
            color: 'var(--accent-on-strong)',
          }}
        >
          Reserve a class
          <ArrowRight size={14} strokeWidth={1.5} />
        </Link>
      }
    >
      {/* Published Studio Announcements from Admin Console */}
      {memberAnnouncements.length > 0 && (
        <div className="mb-5 space-y-2.5">
          {memberAnnouncements.map((ann) => (
            <div
              key={ann.id}
              className="flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm"
              style={{
                backgroundColor: 'rgba(224, 123, 90, 0.08)',
                borderColor: 'rgba(224, 123, 90, 0.35)',
              }}
            >
              <Megaphone size={16} className="mt-0.5 shrink-0" style={{ color: '#e07b5a' }} />
              <div>
                <p className="font-medium">{ann.title}</p>
                <p className="mt-0.5 text-xs" style={{ color: 'var(--muted)' }}>
                  {ann.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Gradient-masked Studio Welcome Banner */}
      <motion.div
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
        animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative mb-6 overflow-hidden rounded-[var(--radius-card)] border p-6 sm:p-7"
        style={{
          background:
            'linear-gradient(125deg, color-mix(in srgb, var(--accent-soft) 72%, var(--surface)) 0%, var(--surface) 65%)',
          borderColor: 'var(--hairline)',
          boxShadow: 'var(--shadow-soft)',
        }}
      >
        <img
          src={focusImg.src}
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
              className="inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em]"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--hairline)',
                color: 'var(--accent-ink)',
              }}
            >
              {profile?.preferred_category
                ? `Focus: ${profile.preferred_category}`
                : 'Select your exercise track'}
            </span>
            <h2 className="font-editorial mt-2.5 text-2xl font-normal">
              {profile?.preferred_category
                ? `Built around ${profile.preferred_category}.`
                : 'Tailor your training focus.'}
            </h2>
            <p className="mt-1 max-w-md text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
              Choose between Muscle Building, Yoga, Calisthenics, and more inside
              Plans &amp; Exercise Focus.
            </p>
          </div>
          <Link
            to="/app/plans"
            className="inline-flex min-h-[42px] shrink-0 items-center gap-2 self-start rounded-full border px-4 text-xs font-medium transition-colors hover:border-[var(--accent)] sm:self-auto"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--hairline)',
              color: 'var(--ink)',
            }}
          >
            {profile?.preferred_category ? 'Change exercise box' : 'Pick exercise box'}
            <ArrowRight size={13} />
          </Link>
        </div>
      </motion.div>

      {/* Animated KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div
          className="theme-surface rounded-[var(--radius-card)] border p-5 transition-transform duration-200 hover:-translate-y-0.5"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <p className="text-xs uppercase tracking-[0.14em]" style={{ color: 'var(--muted)' }}>
            Upcoming bookings
          </p>
          <p className="font-editorial mt-2 text-3xl">
            <CountUpNumber value={upcoming.length} />
          </p>
        </div>

        <div
          className="theme-surface rounded-[var(--radius-card)] border p-5 transition-transform duration-200 hover:-translate-y-0.5"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <p className="text-xs uppercase tracking-[0.14em]" style={{ color: 'var(--muted)' }}>
            Classes left this month
          </p>
          <p className="font-editorial mt-2 text-3xl">
            {!plan ? (
              '—'
            ) : plan.monthly_class_limit === null ? (
              'Unlimited'
            ) : (
              <CountUpNumber value={planEval.remainingThisMonth ?? 0} />
            )}
          </p>
          {plan?.monthly_class_limit !== null && plan && (
            <p className="tabular-nums mt-1 text-xs" style={{ color: 'var(--muted)' }}>
              {usedThisMonth} of {plan.monthly_class_limit} used
            </p>
          )}
        </div>

        <div
          className="theme-surface rounded-[var(--radius-card)] border p-5 transition-transform duration-200 hover:-translate-y-0.5"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <p className="text-xs uppercase tracking-[0.14em]" style={{ color: 'var(--muted)' }}>
            Plan status
          </p>
          <p className="font-editorial mt-2 text-2xl">
            {plan ? plan.name : 'No plan'}
          </p>
          <p className="mt-1 text-xs" style={{ color: planEval.isExpired ? 'var(--warning)' : 'var(--muted)' }}>
            {!plan
              ? 'Select a plan to begin booking'
              : planEval.isExpired
                ? 'Expired — renew to continue'
                : `${planEval.daysLeft ?? 0} days remaining`}
          </p>
        </div>
      </div>

      {/* Program Demo Animations */}
      <MemberProgramDemos />

      {/* Upcoming Sessions List */}
      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-editorial text-xl font-normal">Next sessions</h2>
          <Link
            to="/app/bookings"
            className="editorial-link text-xs font-medium"
            style={{ color: 'var(--accent-ink)' }}
          >
            View all bookings
          </Link>
        </div>

        <div
          className="theme-surface overflow-hidden rounded-[var(--radius-card)] border"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          {loading ? (
            <div className="space-y-3 p-5">
              <div className="skeleton-shimmer h-14 w-full rounded-xl" />
              <div className="skeleton-shimmer h-14 w-full rounded-xl" />
            </div>
          ) : upcoming.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
              <CalendarDays size={22} strokeWidth={1.5} style={{ color: 'var(--muted)' }} />
              <p className="text-sm" style={{ color: 'var(--muted)' }}>
                You have no upcoming classes booked yet.
              </p>
            </div>
          ) : (
            <div className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
              {upcoming.slice(0, 4).map((b, idx) => {
                const s = b.class_schedules!;
                const d = new Date(s.starts_at);
                return (
                  <motion.div
                    key={b.id}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.3,
                      delay: idx * 0.05,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-editorial text-lg font-normal">
                        {s.classes?.title}
                      </p>
                      <p className="text-xs" style={{ color: 'var(--muted)' }}>
                        {s.classes?.category} · {s.trainers?.full_name} · {s.room}
                      </p>
                    </div>
                    <div className="tabular-nums text-xs font-medium sm:text-right">
                      <p>
                        {d.toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                      <p style={{ color: 'var(--muted)' }}>
                        {d.toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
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
