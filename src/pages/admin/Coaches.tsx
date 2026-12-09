import { useState, type FormEvent } from 'react';
import { Calendar, Edit3, Plus, UserX, X } from 'lucide-react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import { useAdminStore } from '../../lib/adminStoreContext';
import type { AdminCoach } from '../../lib/adminMockData';
import { hasOverlappingCoachAssignment } from '../../lib/checkInRules';
import { formatMinutes12h, getValidTimeSlots, parseHHMM } from '../../lib/siteConfig';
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

export function AdminCoachesPage() {
  const { coaches, classes, settings, saveCoach, toggleCoachActive, saveClass } = useAdminStore();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCoach | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [discipline, setDiscipline] = useState<ClassCategory>('Muscle Building');
  const [bio, setBio] = useState('');
  const [availability, setAvailability] = useState('Mon, Wed, Fri');
  const [shiftStart, setShiftStart] = useState(settings.operatingHours.open);
  const [shiftEnd, setShiftEnd] = useState(settings.operatingHours.close);
  const shiftTimeOptions = getValidTimeSlots(0, 60, settings.operatingHours);

  const [deactivateTarget, setDeactivateTarget] = useState<AdminCoach | null>(null);
  const [assignCoach, setAssignCoach] = useState<AdminCoach | null>(null);
  const [assignClassId, setAssignClassId] = useState(classes[0]?.id ?? '');

  function openNew() {
    setEditing(null);
    setName('');
    setEmail('');
    setDiscipline('Muscle Building');
    setBio('');
    setAvailability('Mon, Wed, Fri');
    setShiftStart(settings.operatingHours.open);
    setShiftEnd(settings.operatingHours.close);
    setModalOpen(true);
  }

  function openEdit(c: AdminCoach) {
    setEditing(c);
    setName(c.name);
    setEmail(c.email);
    setDiscipline(c.discipline);
    setBio(c.bio);
    setAvailability(c.availability.join(', '));
    setShiftStart(c.shiftStart ?? settings.operatingHours.open);
    setShiftEnd(c.shiftEnd ?? settings.operatingHours.close);
    setModalOpen(true);
  }

  function handleSaveCoach(e: FormEvent) {
    e.preventDefault();
    const sMins = parseHHMM(shiftStart);
    const eMins = parseHHMM(shiftEnd);
    const openMins = parseHHMM(settings.operatingHours.open);
    const closeMins = parseHHMM(settings.operatingHours.close);
    if (sMins < openMins || eMins > closeMins || sMins >= eMins) {
      showToast(
        `Coach shift must stay between ${formatMinutes12h(openMins)} and ${formatMinutes12h(closeMins)}.`,
        'error'
      );
      return;
    }
    const parts = name.trim().split(' ');
    const initials = parts.map((p) => p[0] ?? '').join('').slice(0, 2).toUpperCase();
    saveCoach({
      id: editing?.id ?? `coach-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      discipline,
      disciplines: editing?.disciplines
        ? Array.from(new Set([discipline, ...editing.disciplines]))
        : [discipline],
      bio: bio.trim(),
      initials: initials || 'CO',
      weeklyClasses: editing?.weeklyClasses ?? 3,
      availability: availability
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      shiftStart,
      shiftEnd,
      onLeaveDates: editing?.onLeaveDates ?? [],
      isActive: editing?.isActive ?? true,
      active: editing?.isActive ?? true,
    });
    setModalOpen(false);
    showToast(`Saved coach ${name.trim()}.`, 'success');
  }

  function handleAssignConfirm(e: FormEvent) {
    e.preventDefault();
    if (!assignCoach) return;
    const cls = classes.find((c) => c.id === assignClassId);
    if (!cls) return;
    if (hasOverlappingCoachAssignment(cls, assignCoach.id, classes)) {
      showToast(
        `${assignCoach.name} is already assigned to an overlapping class at that time slot.`,
        'error'
      );
      return;
    }
    saveClass({
      ...cls,
      coachId: assignCoach.id,
      substituteCoachId: null,
      coachName: assignCoach.name,
      coachStatus: assignCoach.onLeaveDates.includes(cls.classDate)
        ? 'unavailable'
        : 'on_duty',
    });
    showToast(`Assigned ${assignCoach.name} to ${cls.title}.`, 'success');
    setAssignCoach(null);
  }

  return (
    <AdminLayout
      title="Coaches"
      subtitle="Manage instructor disciplines, weekly loads, availability, and class assignments."
      actions={
        <button
          type="button"
          onClick={openNew}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-5 text-xs font-medium"
          style={{
            backgroundColor: 'var(--accent-strong)',
            color: 'var(--accent-on-strong)',
          }}
        >
          <Plus size={14} /> Add coach
        </button>
      }
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {coaches.map((c) => {
          const assignedCount = classes.filter((cls) => cls.coachId === c.id).length;
          return (
            <article
              key={c.id}
              className="theme-surface flex flex-col justify-between rounded-[var(--radius-card)] border p-5"
              style={{
                boxShadow: 'var(--shadow-card)',
                opacity: c.isActive ? 1 : 0.65,
              }}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border text-sm font-semibold"
                      style={{
                        backgroundColor: 'rgba(224, 123, 90, 0.14)',
                        borderColor: 'rgba(224, 123, 90, 0.45)',
                        color: '#e07b5a',
                      }}
                    >
                      {c.initials}
                    </div>
                    <div>
                      <h2 className="font-editorial text-lg font-normal">{c.name}</h2>
                      <p className="text-xs" style={{ color: '#e07b5a' }}>
                        {c.discipline}
                      </p>
                    </div>
                  </div>
                  <span
                    className="rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase"
                    style={{
                      borderColor: c.isActive ? 'var(--success)' : 'var(--hairline)',
                      color: c.isActive ? 'var(--success)' : 'var(--muted)',
                    }}
                  >
                    {c.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                  {c.bio}
                </p>

                <div className="mt-4 flex flex-wrap gap-2 text-[11px]" style={{ color: 'var(--muted)' }}>
                  <span className="rounded-full border px-2.5 py-0.5" style={{ borderColor: 'var(--hairline)' }}>
                    {assignedCount || c.weeklyClasses} classes / wk
                  </span>
                  <span className="rounded-full border px-2.5 py-0.5" style={{ borderColor: 'var(--hairline)' }}>
                    {c.availability.join(' · ')}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t pt-4" style={{ borderColor: 'var(--hairline)' }}>
                <button
                  type="button"
                  onClick={() => openEdit(c)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-full border px-3 text-xs hover:border-[#e07b5a]"
                  style={{ borderColor: 'var(--hairline)' }}
                >
                  <Edit3 size={12} /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => setAssignCoach(c)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-full border px-3 text-xs hover:border-[#e07b5a]"
                  style={{ borderColor: 'var(--hairline)' }}
                >
                  <Calendar size={12} /> Assign class
                </button>
                <button
                  type="button"
                  onClick={() => setDeactivateTarget(c)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-full border px-3 text-xs"
                  style={{
                    borderColor: c.isActive ? 'var(--danger)' : 'var(--success)',
                    color: c.isActive ? 'var(--danger)' : 'var(--success)',
                  }}
                >
                  <UserX size={12} /> {c.isActive ? 'Deactivate' : 'Reactivate'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Add/Edit Coach Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Edit coach details"
        >
          <form
            onSubmit={handleSaveCoach}
            className="theme-surface w-full max-w-md space-y-4 rounded-[var(--radius-card)] border p-6"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)' }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-xl font-normal">
                {editing ? 'Edit coach' : 'Add coach'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border"
                style={{ borderColor: 'var(--hairline)' }}
              >
                <X size={16} />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Coach full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border px-3 text-sm"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            />
            <input
              type="email"
              required
              placeholder="coach@solace.studio"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border px-3 text-sm"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            />
            <select
              value={discipline}
              onChange={(e) => setDiscipline(e.target.value as ClassCategory)}
              className="min-h-[42px] w-full rounded-xl border px-3 text-sm"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            >
              {DISCIPLINES.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <input
              type="text"
              placeholder="Availability (e.g. Mon, Wed, Fri)"
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border px-3 text-sm"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] uppercase" style={{ color: 'var(--muted)' }}>
                  Shift start
                </label>
                <select
                  value={shiftStart}
                  onChange={(e) => setShiftStart(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border px-3 text-xs"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                >
                  {shiftTimeOptions.slice(0, -1).map((opt) => (
                    <option key={opt.hhmm} value={opt.hhmm}>
                      {opt.label12h}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] uppercase" style={{ color: 'var(--muted)' }}>
                  Shift end
                </label>
                <select
                  value={shiftEnd}
                  onChange={(e) => setShiftEnd(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border px-3 text-xs"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                >
                  {shiftTimeOptions.slice(1).map((opt) => (
                    <option key={opt.hhmm} value={opt.hhmm}>
                      {opt.label12h}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <textarea
              rows={3}
              required
              placeholder="Coaching bio…"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-xl border px-3 py-2 text-sm"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="min-h-[40px] rounded-full border px-4 text-xs"
                style={{ borderColor: 'var(--hairline)' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[40px] rounded-full px-5 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--accent-strong)',
                  color: 'var(--accent-on-strong)',
                }}
              >
                Save coach
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Assign Class Modal */}
      {assignCoach && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Assign coach to class"
        >
          <form
            onSubmit={handleAssignConfirm}
            className="theme-surface w-full max-w-md space-y-4 rounded-[var(--radius-card)] border p-6"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)' }}
          >
            <h2 className="font-editorial text-xl font-normal">
              Assign {assignCoach.name} to class
            </h2>
            <select
              value={assignClassId}
              onChange={(e) => setAssignClassId(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border px-3 text-sm"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            >
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.title} ({cls.dayLabel} {cls.timeLabel}) — curr: {cls.coachName}
                </option>
              ))}
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAssignCoach(null)}
                className="min-h-[40px] rounded-full border px-4 text-xs"
                style={{ borderColor: 'var(--hairline)' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[40px] rounded-full px-5 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--accent-strong)',
                  color: 'var(--accent-on-strong)',
                }}
              >
                Assign
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deactivateTarget)}
        title={deactivateTarget?.isActive ? 'Deactivate coach?' : 'Reactivate coach?'}
        description={`Confirm status change for ${deactivateTarget?.name ?? 'this coach'}.`}
        confirmLabel={deactivateTarget?.isActive ? 'Deactivate' : 'Reactivate'}
        destructive={Boolean(deactivateTarget?.isActive)}
        onCancel={() => setDeactivateTarget(null)}
        onConfirm={() => {
          if (deactivateTarget) {
            toggleCoachActive(deactivateTarget.id);
            showToast(`${deactivateTarget.name} status updated.`, 'info');
          }
          setDeactivateTarget(null);
        }}
      />
    </AdminLayout>
  );
}
