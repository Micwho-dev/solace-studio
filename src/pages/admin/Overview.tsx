import { useState, type ReactNode } from 'react';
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

interface OperationalPanelCardProps {
  title: string;
  linkTo: string;
  linkLabel: string;
  imageSrc: string;
  imagePosition?: string;
  children: ReactNode;
}

function OperationalPanelCard({
  title,
  linkTo,
  linkLabel,
  imageSrc,
  imagePosition = 'center center',
  children,
}: OperationalPanelCardProps) {
  return (
    <section
      className="theme-surface group overflow-hidden rounded-[var(--radius-card)] border"
      style={{ boxShadow: 'var(--shadow-card)' }}
    >
      {/* Gradient Image Header Band */}
      <div
        className="relative flex min-h-[84px] items-center justify-between gap-3 overflow-hidden border-b px-5 py-4"
        style={{
          borderColor: 'var(--hairline)',
          backgroundColor: '#171513',
        }}
      >
        <img
          src={imageSrc}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="solace-photo-grade pointer-events-none absolute inset-0 h-full w-full object-cover opacity-65 transition-all duration-500 group-hover:scale-[1.03] group-hover:opacity-80 motion-reduce:transition-none"
          style={{ objectPosition: imagePosition }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(120deg, rgba(20, 19, 17, 0.94) 0%, rgba(24, 20, 18, 0.7) 55%, rgba(224, 123, 90, 0.24) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-6"
          style={{
            background: 'linear-gradient(180deg, transparent 0%, rgba(20, 19, 17, 0.65) 100%)',
          }}
        />

        <h2
          className="font-editorial relative z-10 text-lg font-normal sm:text-xl"
          style={{ color: '#f2eee7' }}
        >
          {title}
        </h2>
        <Link
          to={linkTo}
          className="relative z-10 shrink-0 whitespace-nowrap text-xs font-medium transition-opacity hover:opacity-85"
          style={{ color: '#e07b5a' }}
        >
          {linkLabel}
        </Link>
      </div>

      <div className="px-5 pb-5 pt-2">{children}</div>
    </section>
  );
}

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

  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);
  const recentBookings = bookings.slice(0, 6);
  const lowAttendanceClasses = classes
    .filter((c) => c.status === 'Scheduled' && c.bookedCount / c.capacity < 0.55)
    .slice(0, 5);
  const maxDailyBooking = Math.max(...BOOKINGS_LAST_30_DAYS.map((d) => d.count), 1);
  const totalPlanRev = Math.max(
    revenueByPlan.reduce((sum, item) => sum + item.revenue, 0),
    1,
  );
  const avgDailyBookings = Math.round(
    BOOKINGS_LAST_30_DAYS.reduce((sum, pt) => sum + pt.count, 0) / BOOKINGS_LAST_30_DAYS.length,
  );
  const activeBar = hoveredBarIdx !== null ? BOOKINGS_LAST_30_DAYS[hoveredBarIdx] : null;

  const kpis = [
    {
      label: 'Active members',
      value: activeMembers,
      icon: Users,
      sub: `of ${members.length} total`,
      to: '/admin/members',
    },
    {
      label: 'New sign-ups (month)',
      value: newSignupsMonth,
      icon: UserPlus,
      sub: 'Latest month joins',
      to: '/admin/members',
    },
    {
      label: 'Bookings today',
      value: todayBookingsCount,
      icon: CalendarCheck,
      sub: `${todayClasses.length} classes today`,
      to: '/admin/bookings',
    },
    {
      label: "Today's check-ins",
      value: todayCheckins,
      icon: Activity,
      sub: 'Attended verified',
      to: '/admin/checkin',
    },
    {
      label: 'Monthly revenue',
      value: `₱${monthlyRevenue.toLocaleString('en-PH')}`,
      icon: CreditCard,
      sub: 'Paid memberships',
      to: '/admin/payments',
    },
    {
      label: 'Renewals due (7d)',
      value: expiringMembers.length,
      icon: AlertCircle,
      sub: 'Needs follow-up',
      to: '/admin/members',
    },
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
            <Link
              key={kpi.label}
              to={kpi.to}
              className="theme-surface group block rounded-[var(--radius-card)] border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#e07b5a]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e07b5a]"
              style={{ boxShadow: 'var(--shadow-card)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium uppercase tracking-[0.1em]" style={{ color: 'var(--muted)' }}>
                  {kpi.label}
                </span>
                <Icon
                  size={15}
                  strokeWidth={1.6}
                  className="shrink-0 transition-transform duration-200 group-hover:scale-110"
                  style={{ color: '#e07b5a' }}
                />
              </div>
              <p className="font-editorial tabular-nums mt-2 text-2xl font-normal">
                {kpi.value}
              </p>
              <p className="mt-1 flex items-center justify-between text-[11px]" style={{ color: 'var(--muted)' }}>
                <span>{kpi.sub}</span>
                <span className="opacity-0 transition-opacity duration-200 group-hover:opacity-100" style={{ color: '#e07b5a' }}>
                  →
                </span>
              </p>
            </Link>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        {/* Bookings per Day (Last 30 days) */}
        <section
          className="theme-surface rounded-[var(--radius-card)] border p-5 lg:col-span-4"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-editorial text-lg font-normal">Bookings per day</h2>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                Last 30 days studio mat bookings
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="tabular-nums whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                style={{
                  borderColor: activeBar ? 'rgba(224, 123, 90, 0.45)' : 'var(--hairline)',
                  backgroundColor: activeBar ? 'rgba(224, 123, 90, 0.14)' : 'var(--surface-elevated)',
                  color: activeBar ? '#e07b5a' : 'var(--muted)',
                }}
              >
                {activeBar ? `${activeBar.label} · ${activeBar.count} mats` : `Avg ${avgDailyBookings} / day`}
              </span>
              <TrendingUp size={15} className="shrink-0" style={{ color: '#e07b5a' }} />
            </div>
          </div>

          <div
            className="relative mt-5 flex h-36 items-end gap-1"
            role="img"
            aria-label="Bar chart of daily bookings over last 30 days"
            onMouseLeave={() => setHoveredBarIdx(null)}
          >
            {/* Subtle horizontal reference guides */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed opacity-30"
              style={{ borderColor: 'var(--hairline)' }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed opacity-30"
              style={{ borderColor: 'var(--hairline)' }}
            />

            {BOOKINGS_LAST_30_DAYS.map((pt, idx) => {
              const hPct = Math.round((pt.count / maxDailyBooking) * 100);
              const isHighlighted = hoveredBarIdx === idx;
              const isRecentWeek = idx >= 23;
              return (
                <button
                  key={pt.label}
                  type="button"
                  aria-label={`${pt.label}: ${pt.count} bookings`}
                  onMouseEnter={() => setHoveredBarIdx(idx)}
                  onFocus={() => setHoveredBarIdx(idx)}
                  onBlur={() => setHoveredBarIdx(null)}
                  className="relative z-10 flex h-full flex-1 items-end rounded-t-sm focus:outline-none"
                >
                  <span
                    className="block w-full rounded-t-sm transition-all duration-150"
                    style={{
                      height: `${hPct}%`,
                      backgroundColor: isHighlighted
                        ? '#f09474'
                        : isRecentWeek
                          ? '#e07b5a'
                          : 'rgba(224, 123, 90, 0.42)',
                      opacity: hoveredBarIdx !== null && !isHighlighted ? 0.55 : 1,
                    }}
                  />
                </button>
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
          className="theme-surface rounded-[var(--radius-card)] border p-5 lg:col-span-4"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <h2 className="font-editorial text-lg font-normal">Revenue by plan</h2>
          <p className="text-xs" style={{ color: 'var(--muted)' }}>
            Monthly settled PHP volume
          </p>
          <div className="mt-4 space-y-3.5">
            {revenueByPlan.map((item) => {
              const sharePct = Math.round((item.revenue / totalPlanRev) * 100);
              return (
                <div key={item.name}>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="min-w-0 truncate font-medium">{item.name}</span>
                    <span className="tabular-nums shrink-0 whitespace-nowrap" style={{ color: 'var(--muted)' }}>
                      ₱{item.revenue.toLocaleString('en-PH')}{' '}
                      <span className="text-[11px] opacity-75">({sharePct}%)</span>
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
              );
            })}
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
            {fillByDiscipline.map((d) => {
              const isHealthy = d.pct >= 55;
              const barColor = isHealthy ? '#e07b5a' : '#b89f86';
              return (
                <div key={d.discipline}>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="min-w-0 truncate">{d.discipline}</span>
                    <span className="tabular-nums shrink-0 whitespace-nowrap font-medium" style={{ color: barColor }}>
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
                        backgroundColor: barColor,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Operational Panels */}
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        {/* Today's Classes with Capacity */}
        <OperationalPanelCard
          title="Today's classes"
          linkTo="/admin/schedules"
          linkLabel="Manage schedule →"
          imageSrc="/images/admin/today-classes.jpg"
          imagePosition="70% 62%"
        >
          <div className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
            {todayClasses.map((cls) => (
              <div key={cls.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium">{cls.title}</p>
                  <p className="truncate text-xs" style={{ color: 'var(--muted)' }}>
                    {cls.timeLabel} · {cls.coachName} · {cls.room}
                  </p>
                </div>
                <span
                  className="tabular-nums shrink-0 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium"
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
        </OperationalPanelCard>

        {/* Expiring Memberships */}
        <OperationalPanelCard
          title="Expiring memberships"
          linkTo="/admin/members"
          linkLabel="View members →"
          imageSrc="/images/admin/expiring-memberships.jpg"
          imagePosition="68% 58%"
        >
          <div className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
            {expiringMembers.slice(0, 5).map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium">{m.name}</p>
                  <p className="truncate text-xs" style={{ color: 'var(--muted)' }}>
                    {m.planName} · {m.email}
                  </p>
                </div>
                <span
                  className="tabular-nums shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-medium"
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
        </OperationalPanelCard>

        {/* Recent Bookings & Cancellations */}
        <OperationalPanelCard
          title="Recent bookings & cancellations"
          linkTo="/admin/bookings"
          linkLabel="All bookings →"
          imageSrc="/images/admin/recent-bookings.jpg"
          imagePosition="68% 54%"
        >
          <div className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
            {recentBookings.map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium">{b.memberName}</p>
                  <p className="truncate text-xs" style={{ color: 'var(--muted)' }}>
                    {b.classTitle} · {b.dateTimeLabel}
                  </p>
                </div>
                <span
                  className="shrink-0 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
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
        </OperationalPanelCard>

        {/* Low-Attendance Classes */}
        <OperationalPanelCard
          title="Low-attendance classes"
          linkTo="/admin/announcements"
          linkLabel="Announce boost →"
          imageSrc="/images/admin/low-attendance.jpg"
          imagePosition="70% 72%"
        >
          <div className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
            {lowAttendanceClasses.map((cls) => (
              <div key={cls.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium">{cls.title}</p>
                  <p className="truncate text-xs" style={{ color: 'var(--muted)' }}>
                    {cls.dayLabel} {cls.timeLabel} · Coach {cls.coachName}
                  </p>
                </div>
                <span className="tabular-nums shrink-0 whitespace-nowrap text-xs" style={{ color: '#e07b5a' }}>
                  {cls.bookedCount}/{cls.capacity} filled
                </span>
              </div>
            ))}
          </div>
        </OperationalPanelCard>
      </div>
    </AdminLayout>
  );
}
