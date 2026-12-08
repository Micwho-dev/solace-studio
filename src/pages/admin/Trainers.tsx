import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Loader2, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../lib/toast';
import { useDebouncedValue } from '../../lib/hooks';
import type { Trainer } from '../../lib/types';
import { AppLayout } from '../../components/layout/AppLayout';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';

interface TrainerFormState {
  full_name: string;
  specialty: string;
  bio: string;
  is_active: boolean;
}

const INITIAL_FORM: TrainerFormState = {
  full_name: '',
  specialty: '',
  bio: '',
  is_active: true,
};

export function AdminTrainersPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<Trainer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim(), 260);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Trainer | null>(null);
  const [form, setForm] = useState<TrainerFormState>(INITIAL_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Trainer | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadTrainers = useCallback(async () => {
    setLoading(true);
    let query = supabase.from('trainers').select('*').order('full_name');
    if (statusFilter === 'active') query = query.eq('is_active', true);
    if (statusFilter === 'inactive') query = query.eq('is_active', false);
    if (debouncedSearch) {
      query = query.or(
        `full_name.ilike.%${debouncedSearch}%,specialty.ilike.%${debouncedSearch}%`
      );
    }

    const { data, error } = await query;
    if (error) {
      showToast(error.message, 'error');
    } else {
      setItems((data ?? []) as Trainer[]);
    }
    setLoading(false);
  }, [statusFilter, debouncedSearch, showToast]);

  useEffect(() => {
    void loadTrainers();
  }, [loadTrainers]);

  function openCreate() {
    setEditing(null);
    setForm(INITIAL_FORM);
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(item: Trainer) {
    setEditing(item);
    setForm({
      full_name: item.full_name,
      specialty: item.specialty,
      bio: item.bio,
      is_active: item.is_active,
    });
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (form.full_name.trim().length < 2 || form.specialty.trim().length < 2) {
      setFormError('Full name and specialty are required.');
      return;
    }

    setSaving(true);
    const payload = {
      full_name: form.full_name.trim(),
      specialty: form.specialty.trim(),
      bio: form.bio.trim(),
      is_active: form.is_active,
    };

    const { error } = editing
      ? await supabase.from('trainers').update(payload).eq('id', editing.id)
      : await supabase.from('trainers').insert(payload);

    setSaving(false);

    if (error) {
      setFormError(error.message);
      showToast(error.message, 'error');
      return;
    }

    setModalOpen(false);
    showToast(editing ? 'Trainer updated.' : 'Trainer added.', 'success');
    await loadTrainers();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const { error } = await supabase
      .from('trainers')
      .delete()
      .eq('id', deleteTarget.id);
    setDeleting(false);

    if (error) {
      showToast(
        error.message.includes('foreign key') || error.code === '23503'
          ? 'Cannot delete: this trainer has assigned schedules (ON DELETE RESTRICT). Mark inactive instead.'
          : error.message,
        'error'
      );
      setDeleteTarget(null);
      return;
    }

    setDeleteTarget(null);
    showToast('Trainer removed.', 'success');
    await loadTrainers();
  }

  return (
    <AppLayout
      mode="admin"
      title="Trainers"
      subtitle="Manage studio instructors and active roster visibility."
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
          Add trainer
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
            placeholder="Search trainer or specialty…"
            aria-label="Search trainers"
            className="min-h-[44px] w-full rounded-xl border pl-10 pr-3 text-sm"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--hairline)',
              color: 'var(--ink)',
            }}
          />
        </div>
        <select
          aria-label="Filter trainers by status"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')
          }
          className="min-h-[44px] rounded-xl border px-3 text-sm"
          style={{
            backgroundColor: 'var(--bg)',
            borderColor: 'var(--hairline)',
            color: 'var(--ink)',
          }}
        >
          <option value="all">All trainers</option>
          <option value="active">Active only</option>
          <option value="inactive">Inactive only</option>
        </select>
      </div>

      <div
        className="theme-surface overflow-hidden rounded-[var(--radius-card)] border"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        {loading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton-shimmer h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="p-8 text-center text-sm" style={{ color: 'var(--muted)' }}>
            No trainers found.
          </p>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-editorial text-lg font-normal">
                      {item.full_name}
                    </h2>
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                      style={{
                        backgroundColor: item.is_active
                          ? 'var(--success-soft)'
                          : 'var(--warning-soft)',
                        color: item.is_active ? 'var(--success)' : 'var(--warning)',
                      }}
                    >
                      {item.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium" style={{ color: 'var(--accent-ink)' }}>
                    {item.specialty}
                  </p>
                  <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
                    {item.bio}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label={`Edit ${item.full_name}`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors hover:border-[var(--accent)]"
                    style={{ borderColor: 'var(--hairline)' }}
                  >
                    <Pencil size={15} strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Delete ${item.full_name}`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors hover:border-[var(--danger)] hover:text-[var(--danger)]"
                    style={{ borderColor: 'var(--hairline)' }}
                  >
                    <Trash2 size={15} strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        title={editing ? 'Edit trainer' : 'Add trainer'}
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
            <label htmlFor="trainer-name" className="mb-1 block text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
              Full name
            </label>
            <input
              id="trainer-name"
              type="text"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              required
              className="min-h-[44px] w-full rounded-xl border px-3 text-sm"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            />
          </div>
          <div>
            <label htmlFor="trainer-specialty" className="mb-1 block text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
              Specialty
            </label>
            <input
              id="trainer-specialty"
              type="text"
              value={form.specialty}
              onChange={(e) => setForm({ ...form, specialty: e.target.value })}
              required
              className="min-h-[44px] w-full rounded-xl border px-3 text-sm"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            />
          </div>
          <div>
            <label htmlFor="trainer-bio" className="mb-1 block text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
              Bio
            </label>
            <textarea
              id="trainer-bio"
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full rounded-xl border p-3 text-sm"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            />
          </div>
          <label className="flex min-h-[44px] items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            Active on studio roster
          </label>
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
              {editing ? 'Save changes' : 'Add trainer'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete trainer?"
        message={`Are you sure you want to delete ${deleteTarget?.full_name}? Trainers assigned to scheduled sessions cannot be deleted.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </AppLayout>
  );
}
