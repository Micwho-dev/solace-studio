import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  CalendarCheck,
  CreditCard,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { useAdminStore } from '../../lib/adminStoreContext';
import { BOOKINGS_LAST_30_DAYS } from '../../lib/adminMockData';
import type { ClassCategory } from '../../lib/types';

const DISCIPLINES: ClassCategory[] = [
  'Muscle Building',
  'Yoga',
  'Calisthenics',
  'Pilates',
  'HIIT',
  'Mobility',
];

export function AdminOverviewPage() {
  const { members, plans, classes, bookings, payments } = useAdminStore();

  const currentMonthPrefix = new Date().toISOString().slice(0, 7);
  const activeMembers = members.filter((m) => m.status === 'Active' || m.status === 'Expiring').length;
  const newSignupsMonth = members.filter((m) => m.joinDate.startsWith(currentMonthPrefix)).length;
  const todayClasses = classes.filter((c) => c.isToday && c.status !== 'Cancelled');
  const todayBookingsCount = todayClasses.reduce((sum, c) => sum + c.bookedCount, 0);
  const todayCheckins = bookings.filter((b) => b.status === 'Attended').length;
  const monthlyRevenue = payments
    .filter((p) => p.status === 'Paid')
    .reduce((sum, p) => sum + p.amountPhp, 0);
  const expiringMembers = members.filter((m) => m.status === 'Expiring');

  // Revenue by plan
  const revenueByPlan = plans
    .filter((p) => !p.isArchived)
    .map((plan) => {
      const rev = payments
        .filter((p) => p.planName === plan.name && p.status === 'Paid')
        .reduce((s, p) => s + p.amountPhp, 0);
      return { name: plan.name, revenue: rev };
    });
  const maxPlanRev = Math.max(...revenueByPlan.map((r) => r.revenue), 1);

  // Fill rate by discipline
  const fillByDiscipline = DISCIPLINES.map((disc) => {
    const list = classes.filter((c) => c.discipline === disc && c.status !== 'Cancelled');
    const booked = list.reduce((s, c) => s + c.bookedCount, 0);
    const cap = list.reduce((s, c) => s + c.capacity, 0);
    const pct = cap > 0 ? Math.round((booked / cap) * 100) : 0;
    return { discipline: disc, pct, booked, cap };
  });

  const recentBookings = bookings.slice(0, 6);
  const lowAttendanceClasses = classes
    .filter((c) => c.status === 'Scheduled' && c.bookedCount / c.capacity < 0.55)
    .slice(0, 5);
  const maxDailyBooking = Math.max(...BOOKINGS_LAST_30_DAYS.map((d) => d.count), 1);

  const kpis = [
    { label: 'Active members', value: activeMembers, icon: Users, sub: `of ${members.length} total` },
    { label: 'New sign-ups (month)', value: newSignupsMonth, icon: UserPlus, sub: 'Latest month joins' },
    { label: 'Bookings today', value: todayBookingsCount, icon: CalendarCheck, sub: `${todayClasses.length} classes today` },
    { label: "Today's check-ins", value: todayCheckins, icon: Activity, sub: 'Attended verified' },
    {
      label: 'Monthly revenue',
      value: `₱${monthlyRevenue.toLocaleString('en-PH')}`,
      icon: CreditCard,
      sub: 'Paid memberships',
    },
    { label: 'Renewals due (7d)', value: expiringMembers.length, icon: AlertCircle, sub: 'Needs follow-up' },
  ];

  return (
    <AdminLayout
      title="Gym Dashboard"
      subtitle="Live operations across SOLACE Movement Studio: attendance, memberships, and revenue."
      actions={
        <Link
          to="/admin/checkin"
          className="inline-flex min-h-[42px] items-center rounded-full px-5 text-xs font-medium"
          style={{
            backgroundColor: 'var(--accent-strong)',
            color: 'var(--accent-on-strong)',
          }}
        >
          Open front-desk check-in
        </Link>
      }
    >
      {/* KPI Strip */}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="theme-surface rounded-[var(--radius-card)] border p-4"
              style={{ boxShadow: 'var(--shadow-card)' }}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-[0.1em]" style={{ color: 'var(--muted)' }}>
                  {kpi.label}
                </span>
                <Icon size={15} strokeWidth={1.6} style={{ color: '#e07b5a' }} />
              </div>
              <p className="font-editorial tabular-nums mt-2 text-2xl font-normal">
                {kpi.value}
              </p>
              <p className="mt-1 text-[11px]" style={{ color: 'var(--muted)' }}>
                {kpi.sub}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        {/* Bookings per Day (Last 30 days) */}
        <section
          className="theme-surface rounded-[var(--radius-card)] border p-5 lg:col-span-5"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-editorial text-lg font-normal">Bookings per day</h2>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                Last 30 days studio mat bookings
              </p>
            </div>
            <TrendingUp size={16} style={{ color: '#e07b5a' }} />
          </div>
          <div className="mt-5 flex h-36 items-end gap-1" role="img" aria-label="Bar chart of daily bookings over last 30 days">
            {BOOKINGS_LAST_30_DAYS.map((pt, idx) => {
              const hPct = Math.round((pt.count / maxDailyBooking) * 100);
              return (
                <div
                  key={pt.label}
                  title={`${pt.label}: ${pt.count} bookings`}
                  className="flex-1 rounded-t-sm transition-opacity hover:opacity-80"
                  style={{
                    height: `${hPct}%`,
                    backgroundColor: idx >= 23 ? '#e07b5a' : 'rgba(224, 123, 90, 0.45)',
                  }}
                />
              );
            })}
          </div>
          <div className="mt-2 flex justify-between text-[10px]" style={{ color: 'var(--muted)' }}>
            <span>30d ago</span>
            <span>Last 7 days highlighted</span>
            <span>Today</span>
          </div>
        </section>

        {/* Revenue by Plan */}
        <section
          className="theme-surface rounded-[var(--radius-card)] border p-5 lg:col-span-3"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <h2 className="font-editorial text-lg font-normal">Revenue by plan</h2>
          <p className="text-xs" style={{ color: 'var(--muted)' }}>
            Monthly settled PHP volume
          </p>
          <div className="mt-4 space-y-3.5">
            {revenueByPlan.map((item) => (
              <div key={item.name}>
                <div className="flex justify-between text-xs">
                  <span className="font-medium">{item.name}</span>
                  <span className="tabular-nums" style={{ color: 'var(--muted)' }}>
                    ₱{item.revenue.toLocaleString('en-PH')}
                  </span>
                </div>
                <div
                  className="mt-1.5 h-2 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: 'var(--surface-elevated)' }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.round((item.revenue / maxPlanRev) * 100)}%`,
                      backgroundColor: '#e07b5a',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Fill Rate by Discipline */}
        <section
          className="theme-surface rounded-[var(--radius-card)] border p-5 lg:col-span-4"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <h2 className="font-editorial text-lg font-normal">Fill rate by discipline</h2>
          <p className="text-xs" style={{ color: 'var(--muted)' }}>
            Booked mats vs capacity across week
          </p>
          <div className="mt-4 space-y-2.5">
            {fillByDiscipline.map((d) => (
              <div key={d.discipline}>
                <div className="flex justify-between text-xs">
                  <span>{d.discipline}</span>
                  <span className="tabular-nums font-medium" style={{ color: '#e07b5a' }}>
                    {d.pct}% ({d.booked}/{d.cap})
                  </span>
                </div>
                <div
                  className="mt-1 h-1.5 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: 'var(--surface-elevated)' }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${d.pct}%`,
                      backgroundColor: '#e07b5a',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Operational Panels */}
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        {/* Today's Classes with Capacity */}
        <section
          className="theme-surface rounded-[var(--radius-card)] border p-5"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-lg font-normal">Today&apos;s classes</h2>
            <Link to="/admin/schedules" className="text-xs font-medium" style={{ color: '#e07b5a' }}>
              Manage schedule →
            </Link>
          </div>
          <div className="mt-3 divide-y" style={{ borderColor: 'var(--hairline)' }}>
            {todayClasses.map((cls) => (
              <div key={cls.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium">{cls.title}</p>
                  <p className="text-xs" style={{ color: 'var(--muted)' }}>
                    {cls.timeLabel} · {cls.coachName} · {cls.room}
                  </p>
                </div>
                <span
                  className="tabular-nums rounded-full border px-2.5 py-0.5 text-xs font-medium"
                  style={{
                    borderColor: 'var(--hairline)',
                    color: cls.bookedCount >= cls.capacity ? '#e07b5a' : 'var(--ink)',
                  }}
                >
                  {cls.bookedCount}/{cls.capacity}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Expiring Memberships */}
        <section
          className="theme-surface rounded-[var(--radius-card)] border p-5"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-lg font-normal">Expiring memberships (7d)</h2>
            <Link to="/admin/members" className="text-xs font-medium" style={{ color: '#e07b5a' }}>
              View members →
            </Link>
          </div>
          <div className="mt-3 divide-y" style={{ borderColor: 'var(--hairline)' }}>
            {expiringMembers.slice(0, 5).map((m) => (
              <div key={m.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium">{m.name}</p>
                  <p className="text-xs" style={{ color: 'var(--muted)' }}>
                    {m.planName} · {m.email}
                  </p>
                </div>
                <span
                  className="tabular-nums rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                  style={{
                    backgroundColor: 'rgba(224, 123, 90, 0.14)',
                    color: '#e07b5a',
                  }}
                >
                  Ends {m.expiresOn}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Bookings & Cancellations */}
        <section
          className="theme-surface rounded-[var(--radius-card)] border p-5"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-lg font-normal">Recent bookings &amp; cancellations</h2>
            <Link to="/admin/bookings" className="text-xs font-medium" style={{ color: '#e07b5a' }}>
              All bookings →
            </Link>
          </div>
          <div className="mt-3 divide-y" style={{ borderColor: 'var(--hairline)' }}>
            {recentBookings.map((b) => (
              <div key={b.id} className="flex items-center justify-between py-2.5 text-sm">
                <div>
                  <p className="font-medium">{b.memberName}</p>
                  <p className="text-xs" style={{ color: 'var(--muted)' }}>
                    {b.classTitle} · {b.dateTimeLabel}
                  </p>
                </div>
                <span
                  className="rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                  style={{
                    borderColor: b.status === 'Cancelled' ? 'var(--danger)' : 'var(--hairline)',
                    color: b.status === 'Cancelled' ? 'var(--danger)' : 'var(--ink)',
                  }}
                >
                  {b.status}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Low-Attendance Classes */}
        <section
          className="theme-surface rounded-[var(--radius-card)] border p-5"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-lg font-normal">Low-attendance classes (&lt;55%)</h2>
            <Link to="/admin/announcements" className="text-xs font-medium" style={{ color: '#e07b5a' }}>
              Announce boost →
            </Link>
          </div>
          <div className="mt-3 divide-y" style={{ borderColor: 'var(--hairline)' }}>
            {lowAttendanceClasses.map((cls) => (
              <div key={cls.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium">{cls.title}</p>
                  <p className="text-xs" style={{ color: 'var(--muted)' }}>
                    {cls.dayLabel} {cls.timeLabel} · Coach {cls.coachName}
                  </p>
                </div>
                <span className="tabular-nums text-xs" style={{ color: '#e07b5a' }}>
                  {cls.bookedCount}/{cls.capacity} filled
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
