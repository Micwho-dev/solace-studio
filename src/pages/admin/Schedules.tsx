import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Loader2, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../lib/toast';
import { useDebouncedValue } from '../../lib/hooks';
import type {
  ClassAvailability,
  ScheduleStatus,
  StudioClass,
  Trainer,
} from '../../lib/types';
import { AppLayout } from '../../components/layout/AppLayout';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';

interface ScheduleFormState {
  class_id: string;
  trainer_id: string;
  starts_at_local: string;
  capacity: string;
  room: string;
  status: ScheduleStatus;
}

function toLocalDatetimeInput(iso?: string): string {
  const d = iso ? new Date(iso) : new Date(Date.now() + 24 * 60 * 60 * 1000);
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 16);
}

export function AdminSchedulesPage() {
  const { showToast } = useToast();
  const [schedules, setSchedules] = useState<ClassAvailability[]>([]);
  const [classes, setClasses] = useState<StudioClass[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim(), 260);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ClassAvailability | null>(null);
  const [form, setForm] = useState<ScheduleFormState>({
    class_id: '',
    trainer_id: '',
    starts_at_local: toLocalDatetimeInput(),
    capacity: '12',
    room: 'Room A · Linen',
    status: 'scheduled',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ClassAvailability | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    Promise.all([
      supabase.from('classes').select('*').order('title'),
      supabase.from('trainers').select('*').order('full_name'),
    ]).then(([cRes, tRes]) => {
      if (cRes.data) setClasses(cRes.data as StudioClass[]);
      if (tRes.data) setTrainers(tRes.data as Trainer[]);
    });
  }, []);

  const loadSchedules = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from('class_availability')
      .select('*')
      .order('starts_at', { ascending: true });

    if (statusFilter !== 'all') query = query.eq('status', statusFilter);
    if (debouncedSearch) {
      query = query.or(
        `title.ilike.%${debouncedSearch}%,trainer_name.ilike.%${debouncedSearch}%,room.ilike.%${debouncedSearch}%`
      );
    }

    const { data, error } = await query;
    if (error) {
      showToast(error.message, 'error');
    } else {
      setSchedules((data ?? []) as ClassAvailability[]);
    }
    setLoading(false);
  }, [statusFilter, debouncedSearch, showToast]);

  useEffect(() => {
    void loadSchedules();
  }, [loadSchedules]);

  function openCreate() {
    setEditing(null);
    setForm({
      class_id: classes[0]?.id ?? '',
      trainer_id: trainers[0]?.id ?? '',
      starts_at_local: toLocalDatetimeInput(),
      capacity: '12',
      room: 'Room A · Linen',
      status: 'scheduled',
    });
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(item: ClassAvailability) {
    setEditing(item);
    setForm({
      class_id: item.class_id,
      trainer_id: item.trainer_id,
      starts_at_local: toLocalDatetimeInput(item.starts_at),
      capacity: String(item.capacity),
      room: item.room,
      status: item.status,
    });
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    const cap = Number(form.capacity);
    if (!form.class_id || !form.trainer_id || !form.starts_at_local) {
      setFormError('Class, trainer, and date/time are required.');
      return;
    }
    if (!Number.isInteger(cap) || cap <= 0) {
      setFormError('Capacity must be a positive whole number.');
      return;
    }
    if (!form.room.trim()) {
      setFormError('Room name is required.');
      return;
    }

    setSaving(true);
    const payload = {
      class_id: form.class_id,
      trainer_id: form.trainer_id,
      starts_at: new Date(form.starts_at_local).toISOString(),
      capacity: cap,
      room: form.room.trim(),
      status: form.status,
    };

    const { error } = editing
      ? await supabase
          .from('class_schedules')
          .update(payload)
          .eq('id', editing.schedule_id)
      : await supabase.from('class_schedules').insert(payload);

    setSaving(false);

    if (error) {
      setFormError(error.message);
      showToast(error.message, 'error');
      return;
    }

    setModalOpen(false);
    showToast(editing ? 'Schedule updated.' : 'Schedule created.', 'success');
    await loadSchedules();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const { error } = await supabase
      .from('class_schedules')
      .delete()
      .eq('id', deleteTarget.schedule_id);
    setDeleting(false);

    if (error) {
      showToast(error.message, 'error');
      setDeleteTarget(null);
      return;
    }

    setDeleteTarget(null);
    showToast('Schedule deleted.', 'success');
    await loadSchedules();
  }

  return (
    <AppLayout
      mode="admin"
      title="Class schedules"
      subtitle="Assign classes, trainers, rooms, capacities, and session status."
      actions={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-xs font-medium"
          style={{
            backgroundColor: 'var(--accent-strong)',
            color: 'var(--accent-on-strong)',
          }}
        >
          <Plus size={15} strokeWidth={1.75} />
          New schedule
        </button>
      }
    >
      <div
        className="theme-surface mb-5 grid gap-3 rounded-[var(--radius-card)] border p-4 sm:grid-cols-2"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        <div className="relative">
          <Search
            size={16}
            strokeWidth={1.5}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--muted)' }}
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search class, trainer, room…"
            aria-label="Search schedules"
            className="min-h-[44px] w-full rounded-xl border pl-10 pr-3 text-sm"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--hairline)',
              color: 'var(--ink)',
            }}
          />
        </div>
        <select
          aria-label="Filter schedules by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[44px] rounded-xl border px-3 text-sm capitalize"
          style={{
            backgroundColor: 'var(--bg)',
            borderColor: 'var(--hairline)',
            color: 'var(--ink)',
          }}
        >
          <option value="all">All statuses</option>
          <option value="scheduled">Scheduled</option>
          <option value="cancelled">Cancelled</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div
        className="theme-surface overflow-hidden rounded-[var(--radius-card)] border"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        {loading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skeleton-shimmer h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : schedules.length === 0 ? (
          <p className="p-8 text-center text-sm" style={{ color: 'var(--muted)' }}>
            No schedules match your filter.
          </p>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
            {schedules.map((s) => {
              const d = new Date(s.starts_at);
              return (
                <div
                  key={s.schedule_id}
                  className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-editorial text-lg font-normal">
                        {s.title}
                      </h2>
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize"
                        style={{
                          backgroundColor:
                            s.status === 'scheduled'
                              ? 'var(--success-soft)'
                              : s.status === 'cancelled'
                                ? 'var(--danger-soft)'
                                : 'var(--accent-soft)',
                          color:
                            s.status === 'scheduled'
                              ? 'var(--success)'
                              : s.status === 'cancelled'
                                ? 'var(--danger)'
                                : 'var(--accent-ink)',
                        }}
                      >
                        {s.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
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
                      · {s.trainer_name} · {s.room} ·{' '}
                      <span className="tabular-nums">
                        {s.booked_count}/{s.capacity} booked
                      </span>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(s)}
                      aria-label={`Edit ${s.title}`}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors hover:border-[var(--accent)]"
                      style={{ borderColor: 'var(--hairline)' }}
                    >
                      <Pencil size={15} strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(s)}
                      aria-label={`Delete ${s.title}`}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors hover:border-[var(--danger)] hover:text-[var(--danger)]"
                      style={{ borderColor: 'var(--hairline)' }}
                    >
                      <Trash2 size={15} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        title={editing ? 'Edit schedule' : 'New schedule'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <p
              className="rounded-xl border px-3.5 py-2.5 text-sm"
              style={{
                backgroundColor: 'var(--danger-soft)',
                borderColor: 'var(--danger)',
                color: 'var(--danger)',
              }}
            >
              {formError}
            </p>
          )}
          <div>
            <label htmlFor="sched-class" className="mb-1 block text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
              Class
            </label>
            <select
              id="sched-class"
              value={form.class_id}
              onChange={(e) => setForm({ ...form, class_id: e.target.value })}
              required
              className="min-h-[44px] w-full rounded-xl border px-3 text-sm"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} ({c.category})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="sched-trainer" className="mb-1 block text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
              Trainer
            </label>
            <select
              id="sched-trainer"
              value={form.trainer_id}
              onChange={(e) => setForm({ ...form, trainer_id: e.target.value })}
              required
              className="min-h-[44px] w-full rounded-xl border px-3 text-sm"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            >
              {trainers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.full_name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="sched-starts" className="mb-1 block text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
                Starts at
              </label>
              <input
                id="sched-starts"
                type="datetime-local"
                value={form.starts_at_local}
                onChange={(e) => setForm({ ...form, starts_at_local: e.target.value })}
                required
                className="min-h-[44px] w-full rounded-xl border px-3 text-sm"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              />
            </div>
            <div>
              <label htmlFor="sched-cap" className="mb-1 block text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
                Capacity
              </label>
              <input
                id="sched-cap"
                type="number"
                min={1}
                max={100}
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                required
                className="min-h-[44px] w-full rounded-xl border px-3 text-sm"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="sched-room" className="mb-1 block text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
                Room
              </label>
              <input
                id="sched-room"
                type="text"
                value={form.room}
                onChange={(e) => setForm({ ...form, room: e.target.value })}
                required
                className="min-h-[44px] w-full rounded-xl border px-3 text-sm"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              />
            </div>
            <div>
              <label htmlFor="sched-status" className="mb-1 block text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
                Status
              </label>
              <select
                id="sched-status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as ScheduleStatus })}
                className="min-h-[44px] w-full rounded-xl border px-3 text-sm capitalize"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              >
                <option value="scheduled">Scheduled</option>
                <option value="cancelled">Cancelled</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-[44px] rounded-full border px-5 text-sm font-medium"
              style={{ borderColor: 'var(--hairline)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 text-sm font-medium disabled:opacity-60"
              style={{ backgroundColor: 'var(--accent-strong)', color: 'var(--accent-on-strong)' }}
            >
              {saving && <Loader2 size={15} className="animate-spin" />}
              {editing ? 'Save changes' : 'Create schedule'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete schedule?"
        message={`Delete "${deleteTarget?.title}"? Deleting a schedule cascades to its booking records.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </AppLayout>
  );
}
