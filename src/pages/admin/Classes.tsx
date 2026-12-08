import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Loader2, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../lib/toast';
import { useDebouncedValue } from '../../lib/hooks';
import type { ClassCategory, ClassLevel, StudioClass } from '../../lib/types';
import { AppLayout } from '../../components/layout/AppLayout';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';

const CATEGORIES: ClassCategory[] = ['Yoga', 'Pilates', 'Strength', 'HIIT', 'Mobility'];
const LEVELS: ClassLevel[] = ['beginner', 'intermediate', 'advanced'];

interface ClassFormState {
  title: string;
  category: ClassCategory;
  description: string;
  level: ClassLevel;
  duration_minutes: string;
}

const INITIAL_FORM: ClassFormState = {
  title: '',
  category: 'Yoga',
  description: '',
  level: 'beginner',
  duration_minutes: '50',
};

export function AdminClassesPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<StudioClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim(), 260);
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StudioClass | null>(null);
  const [form, setForm] = useState<ClassFormState>(INITIAL_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<StudioClass | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadClasses = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from('classes')
      .select('*')
      .order('category')
      .order('title');

    if (categoryFilter !== 'all') query = query.eq('category', categoryFilter);
    if (debouncedSearch) {
      query = query.or(
        `title.ilike.%${debouncedSearch}%,description.ilike.%${debouncedSearch}%`
      );
    }

    const { data, error } = await query;
    if (error) {
      showToast(error.message, 'error');
    } else {
      setItems((data ?? []) as StudioClass[]);
    }
    setLoading(false);
  }, [categoryFilter, debouncedSearch, showToast]);

  useEffect(() => {
    void loadClasses();
  }, [loadClasses]);

  function openCreate() {
    setEditing(null);
    setForm(INITIAL_FORM);
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(item: StudioClass) {
    setEditing(item);
    setForm({
      title: item.title,
      category: item.category,
      description: item.description,
      level: item.level,
      duration_minutes: String(item.duration_minutes),
    });
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    const duration = Number(form.duration_minutes);
    if (form.title.trim().length < 2) {
      setFormError('Class title is required.');
      return;
    }
    if (!Number.isInteger(duration) || duration <= 0) {
      setFormError('Duration must be a positive whole number of minutes.');
      return;
    }

    setSaving(true);
    const payload = {
      title: form.title.trim(),
      category: form.category,
      description: form.description.trim(),
      level: form.level,
      duration_minutes: duration,
    };

    const { error } = editing
      ? await supabase.from('classes').update(payload).eq('id', editing.id)
      : await supabase.from('classes').insert(payload);

    setSaving(false);

    if (error) {
      setFormError(error.message);
      showToast(error.message, 'error');
      return;
    }

    setModalOpen(false);
    showToast(editing ? 'Class updated.' : 'Class created.', 'success');
    await loadClasses();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const { error } = await supabase
      .from('classes')
      .delete()
      .eq('id', deleteTarget.id);
    setDeleting(false);

    if (error) {
      showToast(
        error.message.includes('foreign key') || error.code === '23503'
          ? 'Cannot delete: this class is referenced by scheduled sessions (ON DELETE RESTRICT).'
          : error.message,
        'error'
      );
      setDeleteTarget(null);
      return;
    }

    setDeleteTarget(null);
    showToast('Class deleted.', 'success');
    await loadClasses();
  }

  return (
    <AppLayout
      mode="admin"
      title="Class catalog"
      subtitle="Create and maintain reusable class definitions across all five studio disciplines."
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
          New class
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
            placeholder="Search classes…"
            aria-label="Search classes"
            className="min-h-[44px] w-full rounded-xl border pl-10 pr-3 text-sm"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--hairline)',
              color: 'var(--ink)',
            }}
          />
        </div>
        <select
          aria-label="Filter by discipline"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="min-h-[44px] rounded-xl border px-3 text-sm"
          style={{
            backgroundColor: 'var(--bg)',
            borderColor: 'var(--hairline)',
            color: 'var(--ink)',
          }}
        >
          <option value="all">All disciplines</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div
        className="theme-surface overflow-hidden rounded-[var(--radius-card)] border"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        {loading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton-shimmer h-14 w-full rounded-xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="p-8 text-center text-sm" style={{ color: 'var(--muted)' }}>
            No classes found.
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
                    <h2 className="font-editorial text-lg font-normal">{item.title}</h2>
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent-ink)',
                      }}
                    >
                      {item.category}
                    </span>
                    <span
                      className="rounded-full border px-2.5 py-0.5 text-[11px] capitalize"
                      style={{ borderColor: 'var(--hairline)', color: 'var(--muted)' }}
                    >
                      {item.level} · <span className="tabular-nums">{item.duration_minutes}m</span>
                    </span>
                  </div>
                  <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
                    {item.description}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label={`Edit ${item.title}`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors hover:border-[var(--accent)]"
                    style={{ borderColor: 'var(--hairline)' }}
                  >
                    <Pencil size={15} strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Delete ${item.title}`}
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
        title={editing ? 'Edit class' : 'New class'}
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
            <label htmlFor="class-title" className="mb-1 block text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
              Title
            </label>
            <input
              id="class-title"
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              className="min-h-[44px] w-full rounded-xl border px-3 text-sm"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="class-category" className="mb-1 block text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
                Category
              </label>
              <select
                id="class-category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as ClassCategory })}
                className="min-h-[44px] w-full rounded-xl border px-3 text-sm"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="class-level" className="mb-1 block text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
                Level
              </label>
              <select
                id="class-level"
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value as ClassLevel })}
                className="min-h-[44px] w-full rounded-xl border px-3 text-sm capitalize"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              >
                {LEVELS.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="class-minutes" className="mb-1 block text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
                Minutes
              </label>
              <input
                id="class-minutes"
                type="number"
                min={10}
                max={180}
                value={form.duration_minutes}
                onChange={(e) => setForm({ ...form, duration_minutes: e.target.value })}
                required
                className="min-h-[44px] w-full rounded-xl border px-3 text-sm"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              />
            </div>
          </div>
          <div>
            <label htmlFor="class-description" className="mb-1 block text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
              Description
            </label>
            <textarea
              id="class-description"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border p-3 text-sm"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            />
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
              {editing ? 'Save changes' : 'Create class'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete class?"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? Classes referenced by existing schedules cannot be deleted.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </AppLayout>
  );
}
