import { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { useAdminStore } from '../../lib/adminStoreContext';
import { downloadCsv } from '../../lib/adminMockData';
import type { ClassCategory } from '../../lib/types';
import { useToast } from '../../lib/toast';

const DISCIPLINES: ClassCategory[] = [
  'Muscle Building',
  'Yoga',
  'Calisthenics',
  'Pilates',
  'HIIT',
  'Mobility',
];

const PEAK_HOURS = [
  { hour: '07:00 AM', fillPct: 86 },
  { hour: '09:30 AM', fillPct: 68 },
  { hour: '12:15 PM', fillPct: 54 },
  { hour: '05:30 PM', fillPct: 92 },
  { hour: '07:00 PM', fillPct: 84 },
];

export function AdminReportsPage() {
  const { members, coaches, classes, bookings, payments } = useAdminStore();
  const { showToast } = useToast();

  const [range, setRange] = useState<'7d' | '30d' | '90d'>('30d');

  const multiplier = range === '7d' ? 0.25 : range === '90d' ? 2.9 : 1;
  const totalRevenue = Math.round(
    payments.filter((p) => p.status === 'Paid').reduce((s, p) => s + p.amountPhp, 0) * multiplier
  );
  const attendedCount = Math.round(
    bookings.filter((b) => b.status === 'Attended').length * multiplier
  );
  const activeCount = members.filter((m) => m.status === 'Active' || m.status === 'Expiring').length;
  const retentionRate = Math.round((activeCount / Math.max(members.length, 1)) * 100);

  const popularity = useMemo(
    () =>
      DISCIPLINES.map((disc) => {
        const list = classes.filter((c) => c.discipline === disc);
        const booked = list.reduce((s, c) => s + c.bookedCount, 0);
        const cap = Math.max(list.reduce((s, c) => s + c.capacity, 0), 1);
        return { discipline: disc, booked, pct: Math.round((booked / cap) * 100) };
      }).sort((a, b) => b.pct - a.pct),
    [classes]
  );

  function handleExportCsv() {
    downloadCsv(
      `solace-report-${range}.csv`,
      ['Discipline', 'Weekly Mats Booked', 'Utilization %'],
      popularity.map((p) => [p.discipline, p.booked, `${p.pct}%`])
    );
    showToast(`Exported ${range} studio report CSV.`, 'success');
  }

  return (
    <AdminLayout
      title="Reports"
      subtitle="Attendance, revenue, retention, peak studio hours, and coach utilization."
      actions={
        <>
          <select
            value={range}
            onChange={(e) => setRange(e.target.value as '7d' | '30d' | '90d')}
            aria-label="Select reporting date range"
            className="min-h-[40px] rounded-full border px-4 text-xs font-medium"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 text-xs font-medium"
            style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
          >
            <Download size={14} /> CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-xs font-medium"
            style={{
              backgroundColor: 'var(--accent-strong)',
              color: 'var(--accent-on-strong)',
            }}
          >
            <Printer size={14} /> Export PDF
          </button>
        </>
      }
    >
      {/* Top Report Metrics */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="theme-surface rounded-[var(--radius-card)] border p-5">
          <span className="text-[11px] uppercase" style={{ color: 'var(--muted)' }}>
            Attendance ({range})
          </span>
          <p className="font-editorial tabular-nums mt-2 text-2xl">{attendedCount} check-ins</p>
        </div>
        <div className="theme-surface rounded-[var(--radius-card)] border p-5">
          <span className="text-[11px] uppercase" style={{ color: 'var(--muted)' }}>
            Revenue ({range})
          </span>
          <p className="font-editorial tabular-nums mt-2 text-2xl">
            ₱{totalRevenue.toLocaleString('en-PH')}
          </p>
        </div>
        <div className="theme-surface rounded-[var(--radius-card)] border p-5">
          <span className="text-[11px] uppercase" style={{ color: 'var(--muted)' }}>
            Active Retention
          </span>
          <p className="font-editorial tabular-nums mt-2 text-2xl" style={{ color: '#e07b5a' }}>
            {retentionRate}%
          </p>
        </div>
        <div className="theme-surface rounded-[var(--radius-card)] border p-5">
          <span className="text-[11px] uppercase" style={{ color: 'var(--muted)' }}>
            Top Discipline
          </span>
          <p className="font-editorial mt-2 text-2xl">{popularity[0]?.discipline}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        {/* Class Popularity */}
        <section className="theme-surface rounded-[var(--radius-card)] border p-5">
          <h2 className="font-editorial text-lg font-normal">Class Popularity</h2>
          <div className="mt-4 space-y-3">
            {popularity.map((p) => (
              <div key={p.discipline}>
                <div className="flex justify-between text-xs">
                  <span>{p.discipline}</span>
                  <span className="tabular-nums" style={{ color: '#e07b5a' }}>
                    {p.pct}% ({p.booked} mats)
                  </span>
                </div>
                <div className="mt-1 h-2 w-full rounded-full" style={{ backgroundColor: 'var(--surface-elevated)' }}>
                  <div className="h-full rounded-full" style={{ width: `${p.pct}%`, backgroundColor: '#e07b5a' }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Peak Studio Hours */}
        <section className="theme-surface rounded-[var(--radius-card)] border p-5">
          <h2 className="font-editorial text-lg font-normal">Peak Studio Hours</h2>
          <div className="mt-4 space-y-3">
            {PEAK_HOURS.map((h) => (
              <div key={h.hour}>
                <div className="flex justify-between text-xs">
                  <span className="tabular-nums">{h.hour}</span>
                  <span className="tabular-nums" style={{ color: 'var(--muted)' }}>
                    {h.fillPct}% avg fill
                  </span>
                </div>
                <div className="mt-1 h-2 w-full rounded-full" style={{ backgroundColor: 'var(--surface-elevated)' }}>
                  <div className="h-full rounded-full" style={{ width: `${h.fillPct}%`, backgroundColor: '#e07b5a' }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Coach Utilization */}
        <section className="theme-surface rounded-[var(--radius-card)] border p-5">
          <h2 className="font-editorial text-lg font-normal">Coach Utilization</h2>
          <div className="mt-4 divide-y" style={{ borderColor: 'var(--hairline)' }}>
            {coaches.map((c) => {
              const list = classes.filter((cls) => cls.coachId === c.id);
              const booked = list.reduce((s, cls) => s + cls.bookedCount, 0);
              const cap = Math.max(list.reduce((s, cls) => s + cls.capacity, 0), 1);
              const util = Math.round((booked / cap) * 100);
              return (
                <div key={c.id} className="flex items-center justify-between py-2.5 text-xs">
                  <div>
                    <p className="font-medium">{c.name}</p>
                    <p style={{ color: 'var(--muted)' }}>
                      {c.discipline} · {list.length} classes
                    </p>
                  </div>
                  <span className="tabular-nums font-semibold" style={{ color: '#e07b5a' }}>
                    {util}%
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
