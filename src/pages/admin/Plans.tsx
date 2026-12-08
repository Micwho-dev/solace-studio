import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Loader2, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../lib/toast';
import { formatPhp, useDebouncedValue } from '../../lib/hooks';
import type { MembershipPlan } from '../../lib/types';
import { AppLayout } from '../../components/layout/AppLayout';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';

interface PlanFormState {
  name: string;
  price_php: string;
  duration_days: string;
  monthly_class_limit: string;
  description: string;
  is_active: boolean;
}

const INITIAL_FORM: PlanFormState = {
  name: '',
  price_php: '2400',
  duration_days: '30',
  monthly_class_limit: '8',
  description: '',
  is_active: true,
};

export function AdminPlansPage() {
  const { showToast } = useToast();
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim(), 260);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MembershipPlan | null>(null);
  const [form, setForm] = useState<PlanFormState>(INITIAL_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<MembershipPlan | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadPlans = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from('membership_plans')
      .select('*')
      .order('price_php', { ascending: true });

    if (statusFilter === 'active') query = query.eq('is_active', true);
    if (statusFilter === 'inactive') query = query.eq('is_active', false);
    if (debouncedSearch) {
      query = query.or(
        `name.ilike.%${debouncedSearch}%,description.ilike.%${debouncedSearch}%`
      );
    }

    const { data, error } = await query;
    if (error) {
      showToast(error.message, 'error');
    } else {
      setPlans((data ?? []) as MembershipPlan[]);
    }
    setLoading(false);
  }, [statusFilter, debouncedSearch, showToast]);

  useEffect(() => {
    void loadPlans();
  }, [loadPlans]);

  function openCreate() {
    setEditing(null);
    setForm(INITIAL_FORM);
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(plan: MembershipPlan) {
    setEditing(plan);
    setForm({
      name: plan.name,
      price_php: String(plan.price_php),
      duration_days: String(plan.duration_days),
      monthly_class_limit:
        plan.monthly_class_limit === null ? '' : String(plan.monthly_class_limit),
      description: plan.description,
      is_active: plan.is_active,
    });
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    const price = Number(form.price_php);
    const duration = Number(form.duration_days);
    const limitRaw = form.monthly_class_limit.trim();
    const limit = limitRaw === '' ? null : Number(limitRaw);

    if (form.name.trim().length < 2) {
      setFormError('Plan name is required.');
      return;
    }
    if (Number.isNaN(price) || price < 0) {
      setFormError('Price must be 0 or greater.');
      return;
    }
    if (!Number.isInteger(duration) || duration <= 0) {
      setFormError('Duration must be a positive whole number of days.');
      return;
    }
    if (limit !== null && (!Number.isInteger(limit) || limit <= 0)) {
      setFormError('Monthly limit must be a positive whole number or blank for unlimited.');
      return;
    }

    setSaving(true);
    const payload = {
      name: form.name.trim(),
      price_php: price,
      duration_days: duration,
      monthly_class_limit: limit,
      description: form.description.trim(),
      is_active: form.is_active,
    };

    const { error } = editing
      ? await supabase.from('membership_plans').update(payload).eq('id', editing.id)
      : await supabase.from('membership_plans').insert(payload);

    setSaving(false);

    if (error) {
      setFormError(error.message);
      showToast(error.message, 'error');
      return;
    }

    setModalOpen(false);
    showToast(editing ? 'Plan updated.' : 'Plan created.', 'success');
    await loadPlans();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const { error } = await supabase
      .from('membership_plans')
      .delete()
      .eq('id', deleteTarget.id);
    setDeleting(false);

    if (error) {
      showToast(error.message, 'error');
      setDeleteTarget(null);
      return;
    }

    setDeleteTarget(null);
    showToast('Membership plan deleted.', 'success');
    await loadPlans();
  }

  return (
    <AppLayout
      mode="admin"
      title="Membership plans"
      subtitle="Configure pricing tiers, validity windows, and monthly booking quotas."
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
          New plan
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
            placeholder="Search plans…"
            aria-label="Search plans"
            className="min-h-[44px] w-full rounded-xl border pl-10 pr-3 text-sm"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--hairline)',
              color: 'var(--ink)',
            }}
          />
        </div>
        <select
          aria-label="Filter plans by status"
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
          <option value="all">All plans</option>
          <option value="active">Active only</option>
          <option value="inactive">Retired / inactive</option>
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
        ) : plans.length === 0 ? (
          <p className="p-8 text-center text-sm" style={{ color: 'var(--muted)' }}>
            No membership plans found.
          </p>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
            {plans.map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-editorial text-lg font-normal">{p.name}</h2>
                    <span className="tabular-nums text-sm font-medium" style={{ color: 'var(--accent-ink)' }}>
                      {formatPhp(p.price_php)}
                    </span>
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                      style={{
                        backgroundColor: p.is_active
                          ? 'var(--success-soft)'
                          : 'var(--warning-soft)',
                        color: p.is_active ? 'var(--success)' : 'var(--warning)',
                      }}
                    >
                      {p.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs" style={{ color: 'var(--muted)' }}>
                    <span className="tabular-nums">{p.duration_days} days</span> ·{' '}
                    <span className="tabular-nums">
                      {p.monthly_class_limit === null
                        ? 'Unlimited classes / month'
                        : `${p.monthly_class_limit} classes / month`}
                    </span>{' '}
                    — {p.description}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    aria-label={`Edit ${p.name}`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors hover:border-[var(--accent)]"
                    style={{ borderColor: 'var(--hairline)' }}
                  >
                    <Pencil size={15} strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(p)}
                    aria-label={`Delete ${p.name}`}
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
        title={editing ? 'Edit plan' : 'New membership plan'}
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
            <label htmlFor="plan-name" className="mb-1 block text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
              Plan name
            </label>
            <input
              id="plan-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              className="min-h-[44px] w-full rounded-xl border px-3 text-sm"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="plan-price" className="mb-1 block text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
                Price (PHP)
              </label>
              <input
                id="plan-price"
                type="number"
                min={0}
                step="0.01"
                value={form.price_php}
                onChange={(e) => setForm({ ...form, price_php: e.target.value })}
                required
                className="min-h-[44px] w-full rounded-xl border px-3 text-sm"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              />
            </div>
            <div>
              <label htmlFor="plan-duration" className="mb-1 block text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
                Duration (days)
              </label>
              <input
                id="plan-duration"
                type="number"
                min={1}
                value={form.duration_days}
                onChange={(e) => setForm({ ...form, duration_days: e.target.value })}
                required
                className="min-h-[44px] w-full rounded-xl border px-3 text-sm"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              />
            </div>
            <div>
              <label htmlFor="plan-limit" className="mb-1 block text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
                Monthly limit
              </label>
              <input
                id="plan-limit"
                type="number"
                min={1}
                placeholder="Blank = ∞"
                value={form.monthly_class_limit}
                onChange={(e) => setForm({ ...form, monthly_class_limit: e.target.value })}
                className="min-h-[44px] w-full rounded-xl border px-3 text-sm"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              />
            </div>
          </div>
          <div>
            <label htmlFor="plan-desc" className="mb-1 block text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
              Description
            </label>
            <textarea
              id="plan-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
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
            Plan active for new enrollments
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
              {editing ? 'Save changes' : 'Create plan'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete membership plan?"
        message={`Delete "${deleteTarget?.name}"? Members currently assigned to this plan will have their membership_plan_id set to NULL (ON DELETE SET NULL).`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </AppLayout>
  );
}
