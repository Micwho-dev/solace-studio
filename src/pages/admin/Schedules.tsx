import { useMemo, useState, type FormEvent } from 'react';
import { AlertTriangle, CalendarDays, Copy, List, Plus, X } from 'lucide-react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import { useAdminStore } from '../../lib/adminStoreContext';
import type { AdminScheduleClass } from '../../lib/adminMockData';
import {
  formatMinutes12h,
  getValidTimeSlots,
  parseTimeLabelToMinutes,
  validateClassTimeBounds,
} from '../../lib/siteConfig';
import type { ClassCategory, ClassLevel } from '../../lib/types';
import { useToast } from '../../lib/toast';

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DISCIPLINES: ClassCategory[] = [
  'Muscle Building',
  'Yoga',
  'Calisthenics',
  'Pilates',
  'HIIT',
  'Mobility',
];

export function AdminSchedulesPage() {
  const { classes, coaches, settings, saveClass, duplicateClass, cancelClass } = useAdminStore();
  const { showToast } = useToast();

  const [view, setView] = useState<'calendar' | 'list'>('calendar');
  const [discFilter, setDiscFilter] = useState<'all' | ClassCategory>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminScheduleClass | null>(null);
  const [cancelId, setCancelId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [discipline, setDiscipline] = useState<ClassCategory>('Muscle Building');
  const [level, setLevel] = useState<ClassLevel>('beginner');
  const [coachId, setCoachId] = useState(coaches[0]?.id ?? 'coach-sora');
  const [room, setRoom] = useState('Studio C · Stone');
  const [dayIndex, setDayIndex] = useState(0);
  const [durationMinutes, setDurationMinutes] = useState<number>(60);
  const [timeLabel, setTimeLabel] = useState('7:00 AM');
  const [capacity, setCapacity] = useState(12);
  const [waitlistEnabled, setWaitlistEnabled] = useState(true);
  const [cancelWindowHours, setCancelWindowHours] = useState(2);
  const [recurring, setRecurring] = useState(true);
  const [hoursError, setHoursError] = useState<string | null>(null);

  const validSlots = useMemo(
    () => getValidTimeSlots(durationMinutes, 30, settings.operatingHours),
    [durationMinutes, settings.operatingHours]
  );

  const flaggedOutOfHours = useMemo(() => {
    return classes
      .filter((c) => c.status !== 'Cancelled')
      .map((c) => ({
        cls: c,
        check: validateClassTimeBounds(
          c.timeLabel,
          c.durationMinutes,
          c.classDate,
          settings.operatingHours,
          settings.specialHours
        ),
      }))
      .filter((x) => !x.check.valid);
  }, [classes, settings.operatingHours, settings.specialHours]);

  const filtered = useMemo(
    () =>
      classes.filter((c) => (discFilter === 'all' ? true : c.discipline === discFilter)),
    [classes, discFilter]
  );

  function openCreate(presetDay = 0) {
    setEditing(null);
    setTitle('');
    setDiscipline('Muscle Building');
    setLevel('beginner');
    setCoachId(coaches[0]?.id ?? 'coach-sora');
    setRoom('Studio C · Stone');
    setDayIndex(presetDay);
    setDurationMinutes(60);
    setTimeLabel('5:30 PM');
    setCapacity(12);
    setWaitlistEnabled(true);
    setCancelWindowHours(2);
    setRecurring(true);
    setHoursError(null);
    setModalOpen(true);
  }

  function openEdit(cls: AdminScheduleClass) {
    setEditing(cls);
    setTitle(cls.title);
    setDiscipline(cls.discipline);
    setLevel(cls.level);
    setCoachId(cls.coachId);
    setRoom(cls.room);
    setDayIndex(cls.dayIndex);
    setDurationMinutes(cls.durationMinutes);
    const parsed = parseTimeLabelToMinutes(cls.timeLabel);
    setTimeLabel(parsed !== null ? formatMinutes12h(parsed) : cls.timeLabel);
    setCapacity(cls.capacity);
    setWaitlistEnabled(cls.waitlistEnabled);
    setCancelWindowHours(cls.cancelWindowHours);
    setRecurring(cls.recurring);
    setHoursError(null);
    setModalOpen(true);
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    const defaultDate = editing?.classDate ?? new Date().toISOString().slice(0, 10);
    const boundsCheck = validateClassTimeBounds(
      timeLabel,
      durationMinutes,
      defaultDate,
      settings.operatingHours,
      settings.specialHours
    );
    if (!boundsCheck.valid) {
      setHoursError(boundsCheck.reason);
      showToast(boundsCheck.reason ?? 'Class time falls outside studio hours.', 'error');
      return;
    }

    const coach = coaches.find((c) => c.id === coachId) ?? coaches[0];
    const clampedCap = Math.min(16, Math.max(8, capacity));
    const [yr, mo, dy] = defaultDate.split('-').map(Number);
    const startDate = new Date(
      yr,
      (mo || 1) - 1,
      dy || 1,
      Math.floor(boundsCheck.startMins / 60),
      boundsCheck.startMins % 60,
      0,
      0
    );
    const endDate = new Date(startDate.getTime() + durationMinutes * 60000);
    saveClass({
      id: editing?.id ?? `cls-${Date.now() % 10000}`,
      title: title.trim(),
      discipline,
      level,
      coachId: coach.id,
      substituteCoachId: editing?.substituteCoachId ?? null,
      coachName: coach.name,
      coachStatus: editing?.coachStatus ?? 'on_duty',
      room: room.trim(),
      dayIndex,
      dayLabel: WEEK_DAYS[dayIndex],
      classDate: defaultDate,
      timeLabel: formatMinutes12h(boundsCheck.startMins),
      startTime: startDate.toISOString(),
      endTime: endDate.toISOString(),
      durationMinutes,
      capacity: clampedCap,
      bookedCount: editing?.bookedCount ?? 0,
      waitlistEnabled,
      waitlistCount: editing?.waitlistCount ?? 0,
      cancelWindowHours,
      recurring,
      status: editing?.status ?? 'Scheduled',
      isToday: editing?.isToday ?? dayIndex === (new Date().getDay() + 6) % 7,
    });
    setModalOpen(false);
    showToast(`${title.trim()} saved to weekly schedule.`, 'success');
  }

  return (
    <AdminLayout
      title="Schedule"
      subtitle={`${classes.length} sessions scheduled across the studio week (8–16 mats, 2h cancellation window).`}
      actions={
        <>
          <div
            className="inline-flex rounded-full border p-0.5"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)' }}
          >
            <button
              type="button"
              onClick={() => setView('calendar')}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3 text-xs font-medium"
              style={{
                backgroundColor: view === 'calendar' ? '#e07b5a' : 'transparent',
                color: view === 'calendar' ? '#141311' : 'var(--muted)',
              }}
            >
              <CalendarDays size={13} /> Week grid
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3 text-xs font-medium"
              style={{
                backgroundColor: view === 'list' ? '#e07b5a' : 'transparent',
                color: view === 'list' ? '#141311' : 'var(--muted)',
              }}
            >
              <List size={13} /> List view
            </button>
          </div>
          <button
            type="button"
            onClick={() => openCreate(0)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--accent-strong)',
              color: 'var(--accent-on-strong)',
            }}
          >
            <Plus size={14} /> New class
          </button>
        </>
      }
    >
      {/* Out-of-hours flagged classes report (never auto-deleted) */}
      {flaggedOutOfHours.length > 0 && (
        <div
          role="region"
          aria-label="Classes outside studio operating hours"
          className="mb-5 rounded-[var(--radius-card)] border p-4 text-xs"
          style={{
            backgroundColor: 'rgba(224, 96, 85, 0.08)',
            borderColor: 'var(--danger)',
          }}
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle size={16} className="mt-0.5 shrink-0" style={{ color: 'var(--danger)' }} />
            <div className="min-w-0 flex-1 space-y-2">
              <p className="font-medium" style={{ color: 'var(--ink)' }}>
                {flaggedOutOfHours.length} scheduled class(es) fall outside studio hours ({settings.hours}). Move or cancel them below:
              </p>
              <div className="space-y-1.5">
                {flaggedOutOfHours.map(({ cls, check }) => (
                  <div
                    key={cls.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2"
                    style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)' }}
                  >
                    <span>
                      <strong>{cls.title}</strong> ({cls.dayLabel} {cls.timeLabel}, {cls.durationMinutes}m) —{' '}
                      <span style={{ color: 'var(--danger)' }}>{check.reason}</span>
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(cls)}
                        className="rounded-full border px-3 py-1 text-[11px] font-medium"
                        style={{ borderColor: 'var(--hairline)' }}
                      >
                        Edit / Move
                      </button>
                      <button
                        type="button"
                        onClick={() => setCancelId(cls.id)}
                        className="rounded-full border px-3 py-1 text-[11px] font-medium"
                        style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Discipline Filter */}
      <div className="mb-4 flex flex-wrap gap-2">
        {(['all', ...DISCIPLINES] as const).map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDiscFilter(d)}
            className="min-h-[36px] rounded-full border px-3.5 text-xs font-medium capitalize"
            style={{
              backgroundColor: discFilter === d ? '#e07b5a' : 'var(--surface)',
              borderColor: discFilter === d ? '#e07b5a' : 'var(--hairline)',
              color: discFilter === d ? '#141311' : 'var(--ink)',
            }}
          >
            {d}
          </button>
        ))}
      </div>

      {view === 'calendar' ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-7">
          {WEEK_DAYS.map((day, idx) => {
            const dayClasses = filtered.filter((c) => c.dayIndex === idx);
            return (
              <div
                key={day}
                className="theme-surface flex flex-col rounded-[var(--radius-card)] border p-3"
                style={{ boxShadow: 'var(--shadow-card)' }}
              >
                <div className="mb-3 flex items-center justify-between border-b pb-2" style={{ borderColor: 'var(--hairline)' }}>
                  <span className="font-editorial text-base">
                    {day} {idx === 2 && <span className="text-[10px]" style={{ color: '#e07b5a' }}>· Today</span>}
                  </span>
                  <button
                    type="button"
                    onClick={() => openCreate(idx)}
                    aria-label={`Add class on ${day}`}
                    className="inline-flex min-h-[36px] items-center rounded-full border px-3 text-xs font-medium hover:border-[#e07b5a]"
                    style={{ borderColor: 'var(--hairline)', color: '#e07b5a' }}
                  >
                    + Add
                  </button>
                </div>

                <div className="space-y-2.5">
                  {dayClasses.map((cls) => (
                    <div
                      key={cls.id}
                      className="rounded-xl border p-2.5 text-xs"
                      style={{
                        backgroundColor: 'var(--surface-elevated)',
                        borderColor: cls.status === 'Cancelled' ? 'var(--danger)' : 'var(--hairline)',
                        opacity: cls.status === 'Cancelled' ? 0.65 : 1,
                      }}
                    >
                      <div className="flex justify-between gap-1">
                        <span className="tabular-nums font-semibold" style={{ color: '#e07b5a' }}>
                          {cls.timeLabel}
                        </span>
                        <span className="tabular-nums">
                          {cls.bookedCount}/{cls.capacity}
                        </span>
                      </div>
                      <p className="mt-1 font-medium">{cls.title}</p>
                      <p className="mt-0.5 text-[11px]" style={{ color: 'var(--muted)' }}>
                        {cls.discipline} · {cls.coachName}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(cls)}
                          className="inline-flex min-h-[34px] items-center rounded-lg border px-2.5 text-[11px] font-medium hover:border-[#e07b5a] lg:min-h-[26px]"
                          style={{ borderColor: 'var(--hairline)' }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            duplicateClass(cls.id);
                            showToast(`Duplicated ${cls.title}.`, 'success');
                          }}
                          className="inline-flex min-h-[34px] items-center rounded-lg border px-2.5 text-[11px] font-medium hover:border-[#e07b5a] lg:min-h-[26px]"
                          style={{ borderColor: 'var(--hairline)', color: 'var(--muted)' }}
                        >
                          Dup
                        </button>
                        {cls.status === 'Scheduled' && (
                          <button
                            type="button"
                            onClick={() => setCancelId(cls.id)}
                            className="inline-flex min-h-[34px] items-center rounded-lg border px-2.5 text-[11px] font-medium lg:min-h-[26px]"
                            style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div
          className="theme-surface overflow-hidden rounded-[var(--radius-card)] border"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr
                  className="border-b text-[11px] font-medium uppercase tracking-[0.12em]"
                  style={{ borderColor: 'var(--hairline)', color: 'var(--muted)' }}
                >
                  <th className="px-4 py-3.5">Class</th>
                  <th className="px-4 py-3.5">Discipline / Level</th>
                  <th className="px-4 py-3.5">Coach &amp; Room</th>
                  <th className="px-4 py-3.5">Day &amp; Time</th>
                  <th className="px-4 py-3.5">Mats / Waitlist</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
                {filtered.map((cls) => (
                  <tr key={cls.id}>
                    <td className="px-4 py-3 font-medium">
                      {cls.title}
                      {cls.recurring && (
                        <span className="ml-2 text-[10px]" style={{ color: 'var(--muted)' }}>
                          Weekly
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs capitalize">
                      {cls.discipline} · {cls.level}
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: 'var(--muted)' }}>
                      {cls.coachName} · {cls.room}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-xs">
                      {cls.dayLabel} · {cls.timeLabel}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-xs">
                      {cls.bookedCount}/{cls.capacity} ({cls.waitlistEnabled ? `${cls.waitlistCount} WL` : 'No WL'})
                    </td>
                    <td className="px-4 py-3 text-xs">{cls.status}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(cls)}
                          className="rounded-full border px-2.5 py-1 text-[11px]"
                          style={{ borderColor: 'var(--hairline)' }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            duplicateClass(cls.id);
                            showToast(`Duplicated ${cls.title}.`, 'success');
                          }}
                          className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px]"
                          style={{ borderColor: 'var(--hairline)' }}
                        >
                          <Copy size={11} /> Dup
                        </button>
                        {cls.status === 'Scheduled' && (
                          <button
                            type="button"
                            onClick={() => setCancelId(cls.id)}
                            className="rounded-full border px-2.5 py-1 text-[11px]"
                            style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Class Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Class schedule editor"
        >
          <form
            onSubmit={handleSave}
            className="theme-surface w-full max-w-lg space-y-4 rounded-[var(--radius-card)] border p-6"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)' }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-xl font-normal">
                {editing ? 'Edit scheduled class' : 'Add class to schedule'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close class modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border"
                style={{ borderColor: 'var(--hairline)' }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs uppercase" style={{ color: 'var(--muted)' }}>Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border px-3 text-sm"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                />
              </div>

              <div>
                <label className="block text-xs uppercase" style={{ color: 'var(--muted)' }}>Discipline</label>
                <select
                  value={discipline}
                  onChange={(e) => setDiscipline(e.target.value as ClassCategory)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border px-3 text-sm"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                >
                  {DISCIPLINES.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase" style={{ color: 'var(--muted)' }}>Level</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value as ClassLevel)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border px-3 text-sm"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase" style={{ color: 'var(--muted)' }}>Coach</label>
                <select
                  value={coachId}
                  onChange={(e) => setCoachId(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border px-3 text-sm"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                >
                  {coaches.filter((c) => c.isActive).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase" style={{ color: 'var(--muted)' }}>Room</label>
                <input
                  type="text"
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border px-3 text-sm"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                />
              </div>

              <div>
                <label className="block text-xs uppercase" style={{ color: 'var(--muted)' }}>Day</label>
                <select
                  value={dayIndex}
                  onChange={(e) => setDayIndex(Number(e.target.value))}
                  className="mt-1 min-h-[40px] w-full rounded-xl border px-3 text-sm"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                >
                  {WEEK_DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase" style={{ color: 'var(--muted)' }}>
                  Duration (min)
                </label>
                <select
                  value={durationMinutes}
                  onChange={(e) => {
                    const nextDur = Number(e.target.value);
                    setDurationMinutes(nextDur);
                    setHoursError(null);
                  }}
                  className="mt-1 min-h-[40px] w-full rounded-xl border px-3 text-sm"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                >
                  <option value={45}>45 min</option>
                  <option value={50}>50 min</option>
                  <option value={60}>60 min</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase" style={{ color: 'var(--muted)' }}>
                  Time ({settings.operatingHours.open}–{settings.operatingHours.close} Manila)
                </label>
                <select
                  value={timeLabel}
                  onChange={(e) => {
                    setTimeLabel(e.target.value);
                    setHoursError(null);
                  }}
                  className="mt-1 min-h-[40px] w-full rounded-xl border px-3 text-sm"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                >
                  {validSlots.map((slot) => (
                    <option key={slot.hhmm} value={slot.label12h}>
                      {slot.label12h}
                    </option>
                  ))}
                  {!validSlots.some((s) => s.label12h === timeLabel) && (
                    <option value={timeLabel}>{timeLabel} (Out of hours)</option>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase" style={{ color: 'var(--muted)' }}>Capacity (8–16 mats)</label>
                <input
                  type="number"
                  min={8}
                  max={16}
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                  className="mt-1 min-h-[40px] w-full rounded-xl border px-3 text-sm"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                />
              </div>

              <div>
                <label className="block text-xs uppercase" style={{ color: 'var(--muted)' }}>Cancel window (hrs)</label>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={cancelWindowHours}
                  onChange={(e) => setCancelWindowHours(Number(e.target.value))}
                  className="mt-1 min-h-[40px] w-full rounded-xl border px-3 text-sm"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                />
              </div>
            </div>

            {hoursError && (
              <p className="text-xs font-medium" style={{ color: 'var(--danger)' }}>
                {hoursError}
              </p>
            )}

            <div className="flex flex-wrap gap-5 text-xs">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={waitlistEnabled}
                  onChange={(e) => setWaitlistEnabled(e.target.checked)}
                />
                Waitlist enabled
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={recurring}
                  onChange={(e) => setRecurring(e.target.checked)}
                />
                Recurring weekly schedule
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="min-h-[40px] rounded-full border px-4 text-xs font-medium"
                style={{ borderColor: 'var(--hairline)' }}
              >
                Close
              </button>
              <button
                type="submit"
                className="min-h-[40px] rounded-full px-5 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--accent-strong)',
                  color: 'var(--accent-on-strong)',
                }}
              >
                Save class
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelId)}
        title="Cancel this scheduled class?"
        description="Enrolled members will see the session marked Cancelled in the studio schedule."
        confirmLabel="Cancel class"
        onCancel={() => setCancelId(null)}
        onConfirm={() => {
          if (cancelId) {
            cancelClass(cancelId);
            showToast('Class session cancelled.', 'info');
          }
          setCancelId(null);
        }}
      />
    </AdminLayout>
  );
}
