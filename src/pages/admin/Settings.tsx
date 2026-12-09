import { useMemo, useState, type FormEvent } from 'react';
import { AlertTriangle, Clock, Edit3, ExternalLink, Plus, Save, Trash2 } from 'lucide-react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { useAdminStore } from '../../lib/adminStoreContext';
import {
  formatMinutes12h,
  formatStudioHoursRange,
  parseHHMM,
  validateClassTimeBounds,
  type SpecialHoursEntry,
} from '../../lib/siteConfig';
import { useToast } from '../../lib/toast';

const HOUR_CHOICES = Array.from({ length: 24 }, (_, h) => {
  const hhmm = `${String(h).padStart(2, '0')}:00`;
  return { hhmm, label: formatMinutes12h(h * 60) };
});

export function AdminSettingsPage() {
  const { settings, classes, updateSettings } = useAdminStore();
  const { showToast } = useToast();

  const [draft, setDraft] = useState(settings);
  const [editingHours, setEditingHours] = useState(false);

  const [holidayDate, setHolidayDate] = useState('');
  const [holidayLabel, setHolidayLabel] = useState('');
  const [holidayClosed, setHolidayClosed] = useState(true);
  const [holidayOpen, setHolidayOpen] = useState('07:00');
  const [holidayClose, setHolidayClose] = useState('17:00');

  const affectedClasses = useMemo(() => {
    return classes
      .filter((c) => c.status !== 'Cancelled')
      .map((c) => ({
        cls: c,
        check: validateClassTimeBounds(
          c.timeLabel,
          c.durationMinutes,
          c.classDate,
          draft.operatingHours,
          draft.specialHours
        ),
      }))
      .filter((x) => !x.check.valid);
  }, [classes, draft.operatingHours, draft.specialHours]);

  function handleSave(e: FormEvent) {
    e.preventDefault();
    const openMins = parseHHMM(draft.operatingHours.open);
    const closeMins = parseHHMM(draft.operatingHours.close);
    if (openMins >= closeMins) {
      showToast('Closing time must be after opening time.', 'error');
      return;
    }
    const nextDraft = {
      ...draft,
      hours: formatStudioHoursRange(draft.operatingHours),
    };
    setDraft(nextDraft);
    updateSettings(nextDraft);
    setEditingHours(false);
    showToast(
      affectedClasses.length > 0
        ? `Settings saved (${affectedClasses.length} class(es) flagged outside new hours).`
        : 'Studio settings saved.',
      affectedClasses.length > 0 ? 'info' : 'success'
    );
  }

  function handleAddSpecialDay() {
    if (!holidayDate) {
      showToast('Choose a date for the holiday or special schedule.', 'error');
      return;
    }
    const entry: SpecialHoursEntry = {
      id: `sp-${Date.now()}`,
      date: holidayDate,
      label: holidayLabel.trim() || (holidayClosed ? 'Studio holiday' : 'Special hours'),
      isClosed: holidayClosed,
      open: holidayClosed ? undefined : holidayOpen,
      close: holidayClosed ? undefined : holidayClose,
    };
    const nextSpecial = [
      ...draft.specialHours.filter((s) => s.date !== holidayDate),
      entry,
    ].sort((a, b) => a.date.localeCompare(b.date));
    const nextDraft = { ...draft, specialHours: nextSpecial };
    setDraft(nextDraft);
    updateSettings(nextDraft);
    setHolidayDate('');
    setHolidayLabel('');
    showToast('Special schedule saved.', 'success');
  }

  function removeSpecialDay(id: string) {
    const nextDraft = {
      ...draft,
      specialHours: draft.specialHours.filter((s) => s.id !== id),
    };
    setDraft(nextDraft);
    updateSettings(nextDraft);
  }

  return (
    <AdminLayout
      title="Studio Settings"
      subtitle="Manage studio metadata, operating hours (Asia/Manila), holiday overrides, and policies."
    >
      <form onSubmit={handleSave} className="space-y-6">
        {/* Studio Operating Hours (Single Source of Truth) */}
        <section className="theme-surface rounded-[var(--radius-card)] border p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-editorial text-xl font-normal">Studio Hours</h2>
              <p className="mt-0.5 text-xs" style={{ color: 'var(--muted)' }}>
                Single source of truth enforced across timetable, booking cutoffs, coach shifts, and front-desk check-in ({draft.operatingHours.timezone}).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditingHours((prev) => !prev)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors hover:border-[#e07b5a]"
              style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            >
              <Edit3 size={13} />
              {editingHours ? 'Done editing' : 'Edit hours'}
            </button>
          </div>

          <div
            className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border px-4 py-3.5"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--hairline)',
            }}
          >
            <div className="flex items-center gap-2.5 text-sm">
              <Clock size={16} style={{ color: '#e07b5a' }} />
              <span className="font-medium">{formatStudioHoursRange(draft.operatingHours)}</span>
              <span className="text-xs" style={{ color: 'var(--muted)' }}>
                · Asia/Manila (UTC+08:00)
              </span>
            </div>
            <span className="text-[11px]" style={{ color: 'var(--muted)' }}>
              {editingHours ? 'Unlocked for admin edit' : 'Read-only default'}
            </span>
          </div>

          {editingHours && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs uppercase" style={{ color: 'var(--muted)' }}>
                  Opening time (Manila)
                </label>
                <select
                  value={draft.operatingHours.open}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      operatingHours: { ...draft.operatingHours, open: e.target.value },
                    })
                  }
                  className="mt-1 min-h-[42px] w-full rounded-xl border px-3 text-sm"
                  style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                >
                  {HOUR_CHOICES.map((h) => (
                    <option key={h.hhmm} value={h.hhmm}>
                      {h.label} ({h.hhmm})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs uppercase" style={{ color: 'var(--muted)' }}>
                  Closing time (Manila)
                </label>
                <select
                  value={draft.operatingHours.close}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      operatingHours: { ...draft.operatingHours, close: e.target.value },
                    })
                  }
                  className="mt-1 min-h-[42px] w-full rounded-xl border px-3 text-sm"
                  style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                >
                  {HOUR_CHOICES.map((h) => (
                    <option key={h.hhmm} value={h.hhmm}>
                      {h.label} ({h.hhmm})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Re-validation warning when hours change */}
          {affectedClasses.length > 0 && (
            <div
              className="mt-4 rounded-2xl border p-4 text-xs"
              style={{
                backgroundColor: 'rgba(224, 96, 85, 0.08)',
                borderColor: 'var(--danger)',
              }}
            >
              <p className="flex items-center gap-2 font-medium" style={{ color: 'var(--danger)' }}>
                <AlertTriangle size={15} />
                {affectedClasses.length} existing class(es) conflict with these operating hours:
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5" style={{ color: 'var(--ink)' }}>
                {affectedClasses.slice(0, 6).map(({ cls, check }) => (
                  <li key={cls.id}>
                    {cls.dayLabel} {cls.timeLabel} · {cls.title} — {check.reason}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Holiday Closures & Special Hours */}
          <div className="mt-6 border-t pt-5" style={{ borderColor: 'var(--hairline)' }}>
            <h3 className="text-sm font-medium">Holiday Closures &amp; Special Hours</h3>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--muted)' }}>
              Add custom hours or mark the studio closed on a specific Manila date.
            </p>

            <div className="mt-3 grid gap-3 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-3">
                <label className="block text-[11px] uppercase" style={{ color: 'var(--muted)' }}>Date</label>
                <input
                  type="date"
                  value={holidayDate}
                  onChange={(e) => setHolidayDate(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border px-3 text-xs"
                  style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-[11px] uppercase" style={{ color: 'var(--muted)' }}>Reason / Label</label>
                <input
                  type="text"
                  placeholder="e.g. Christmas Day"
                  value={holidayLabel}
                  onChange={(e) => setHolidayLabel(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border px-3 text-xs"
                  style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                />
              </div>
              <div className="sm:col-span-4">
                <label className="inline-flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={holidayClosed}
                    onChange={(e) => setHolidayClosed(e.target.checked)}
                  />
                  Closed all day
                </label>
                {!holidayClosed && (
                  <div className="mt-1 flex gap-2">
                    <select
                      value={holidayOpen}
                      onChange={(e) => setHolidayOpen(e.target.value)}
                      className="min-h-[38px] flex-1 rounded-xl border px-2 text-xs"
                      style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                    >
                      {HOUR_CHOICES.map((h) => (
                        <option key={h.hhmm} value={h.hhmm}>{h.label}</option>
                      ))}
                    </select>
                    <select
                      value={holidayClose}
                      onChange={(e) => setHolidayClose(e.target.value)}
                      className="min-h-[38px] flex-1 rounded-xl border px-2 text-xs"
                      style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                    >
                      {HOUR_CHOICES.map((h) => (
                        <option key={h.hhmm} value={h.hhmm}>{h.label}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              <div className="sm:col-span-2">
                <button
                  type="button"
                  onClick={handleAddSpecialDay}
                  className="inline-flex min-h-[40px] w-full items-center justify-center gap-1 rounded-full border px-3 text-xs font-medium"
                  style={{ borderColor: '#e07b5a', color: '#e07b5a' }}
                >
                  <Plus size={13} /> Add date
                </button>
              </div>
            </div>

            {draft.specialHours.length > 0 && (
              <div className="mt-3 space-y-2 text-xs">
                {draft.specialHours.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between rounded-xl border px-3 py-2"
                    style={{ backgroundColor: 'var(--surface-elevated)', borderColor: 'var(--hairline)' }}
                  >
                    <span>
                      <strong>{entry.date}</strong> · {entry.label} —{' '}
                      {entry.isClosed
                        ? 'Closed'
                        : `${formatMinutes12h(parseHHMM(entry.open ?? '05:00'))} – ${formatMinutes12h(parseHHMM(entry.close ?? '21:00'))}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeSpecialDay(entry.id)}
                      aria-label={`Remove ${entry.date}`}
                      className="p-1 text-xs"
                      style={{ color: 'var(--danger)' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Studio Metadata & Maps Link */}
        <section className="theme-surface rounded-[var(--radius-card)] border p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-xl font-normal">Studio Information</h2>
            <a
              href={draft.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium"
              style={{ color: '#e07b5a' }}
            >
              Open map pin <ExternalLink size={12} />
            </a>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs uppercase" style={{ color: 'var(--muted)' }}>Studio Name</label>
              <input
                type="text"
                value={draft.studioName}
                onChange={(e) => setDraft({ ...draft, studioName: e.target.value })}
                className="mt-1 min-h-[42px] w-full rounded-xl border px-3 text-sm"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              />
            </div>
            <div>
              <label className="block text-xs uppercase" style={{ color: 'var(--muted)' }}>Address</label>
              <input
                type="text"
                value={draft.address}
                onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                className="mt-1 min-h-[42px] w-full rounded-xl border px-3 text-sm"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              />
            </div>
            <div>
              <label className="block text-xs uppercase" style={{ color: 'var(--muted)' }}>Formatted Hours</label>
              <input
                type="text"
                readOnly
                value={formatStudioHoursRange(draft.operatingHours)}
                className="mt-1 min-h-[42px] w-full rounded-xl border px-3 text-sm opacity-80"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              />
            </div>
            <div>
              <label className="block text-xs uppercase" style={{ color: 'var(--muted)' }}>Google Maps URL</label>
              <input
                type="url"
                value={draft.mapsUrl}
                onChange={(e) => setDraft({ ...draft, mapsUrl: e.target.value })}
                className="mt-1 min-h-[42px] w-full rounded-xl border px-3 text-sm"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              />
            </div>
          </div>
        </section>

        {/* Booking & Capacity Policies */}
        <section className="theme-surface rounded-[var(--radius-card)] border p-6">
          <h2 className="font-editorial text-xl font-normal">Booking &amp; Cancellation Policy</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs uppercase" style={{ color: 'var(--muted)' }}>Cancel Window (hrs)</label>
              <input
                type="number"
                min={1}
                max={24}
                value={draft.cancelWindowHours}
                onChange={(e) => setDraft({ ...draft, cancelWindowHours: Number(e.target.value) })}
                className="mt-1 min-h-[42px] w-full rounded-xl border px-3 text-sm"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              />
            </div>
            <div>
              <label className="block text-xs uppercase" style={{ color: 'var(--muted)' }}>Booking Cutoff (mins)</label>
              <input
                type="number"
                value={draft.bookingCutoffMinutes}
                onChange={(e) => setDraft({ ...draft, bookingCutoffMinutes: Number(e.target.value) })}
                className="mt-1 min-h-[42px] w-full rounded-xl border px-3 text-sm"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              />
            </div>
            <div>
              <label className="block text-xs uppercase" style={{ color: 'var(--muted)' }}>Default Mats / Class</label>
              <input
                type="number"
                min={8}
                max={16}
                value={draft.defaultCapacity}
                onChange={(e) => setDraft({ ...draft, defaultCapacity: Number(e.target.value) })}
                className="mt-1 min-h-[42px] w-full rounded-xl border px-3 text-sm"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              />
            </div>
          </div>
        </section>

        {/* Admin Roles & Notification Templates */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="theme-surface rounded-[var(--radius-card)] border p-6">
            <h2 className="font-editorial text-xl font-normal">Admin Users &amp; Roles</h2>
            <div className="mt-4 divide-y text-sm" style={{ borderColor: 'var(--hairline)' }}>
              {draft.admins.map((a) => (
                <div key={a.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium">{a.name}</p>
                    <p className="text-xs" style={{ color: 'var(--muted)' }}>{a.email}</p>
                  </div>
                  <span
                    className="rounded-full border px-2.5 py-0.5 text-[11px]"
                    style={{ borderColor: '#e07b5a', color: '#e07b5a' }}
                  >
                    {a.role}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="theme-surface rounded-[var(--radius-card)] border p-6">
            <h2 className="font-editorial text-xl font-normal">Notification Templates</h2>
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block uppercase" style={{ color: 'var(--muted)' }}>Booking Confirmation</label>
                <textarea
                  rows={2}
                  value={draft.templates.bookingConfirmed}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      templates: { ...draft.templates, bookingConfirmed: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border px-3 py-2 text-xs"
                  style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                />
              </div>
              <div>
                <label className="block uppercase" style={{ color: 'var(--muted)' }}>Renewal Reminder</label>
                <textarea
                  rows={2}
                  value={draft.templates.renewalReminder}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      templates: { ...draft.templates, renewalReminder: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border px-3 py-2 text-xs"
                  style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                />
              </div>
            </div>
          </section>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 text-sm font-medium"
            style={{
              backgroundColor: 'var(--accent-strong)',
              color: 'var(--accent-on-strong)',
            }}
          >
            <Save size={15} /> Save settings
          </button>
        </div>
      </form>
    </AdminLayout>
  );
}
