import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { useToast } from '../../lib/toast';
import { evaluateMemberPlan } from '../../lib/hooks';
import { AppLayout } from '../../components/layout/AppLayout';
import { CountUpNumber } from '../../components/ui/CountUpNumber';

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
  const [bookings, setBookings] = useState<DashboardBooking[]>([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <AppLayout
      mode="member"
      title={`Welcome, ${profile?.full_name.split(' ')[0] ?? 'Member'}`}
      subtitle="Your upcoming practice, monthly cadence, and membership status."
      actions={
        <Link
          to="/app/timetable"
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
      {/* Animated KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div
          className="theme-surface rounded-[var(--radius-card)] border p-5"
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
          className="theme-surface rounded-[var(--radius-card)] border p-5"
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
          className="theme-surface rounded-[var(--radius-card)] border p-5"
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
              {upcoming.slice(0, 4).map((b) => {
                const s = b.class_schedules!;
                const d = new Date(s.starts_at);
                return (
                  <div
                    key={b.id}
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
