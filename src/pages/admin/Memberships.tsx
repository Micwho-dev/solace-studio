import { useState, type FormEvent } from 'react';
import { Archive, CheckCircle2, Copy, Edit3, Plus, X } from 'lucide-react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import { useAdminStore } from '../../lib/adminStoreContext';
import type { AdminPlan } from '../../lib/adminMockData';
import { useToast } from '../../lib/toast';

export function AdminMembershipsPage() {
  const {
    plans,
    members,
    payments,
    savePlan,
    duplicatePlan,
    archivePlan,
    activateMemberPlan,
  } = useAdminStore();
  const { showToast } = useToast();

  const [editingPlan, setEditingPlan] = useState<AdminPlan | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [pricePhp, setPricePhp] = useState('899');
  const [durationDays, setDurationDays] = useState('30');
  const [classesPerPeriod, setClassesPerPeriod] = useState('4');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState('1');

  const [archiveId, setArchiveId] = useState<string | null>(null);

  const visiblePlans = plans.filter((p) => !p.isArchived);
  const notActivatedMembers = members.filter((m) => m.status === 'Not activated');

  function openNewPlan() {
    setEditingPlan(null);
    setName('');
    setPricePhp('1299');
    setDurationDays('30');
    setClassesPerPeriod('6');
    setDescription('');
    setIsActive(true);
    setSortOrder(String(plans.length + 1));
    setModalOpen(true);
  }

  function openEdit(p: AdminPlan) {
    setEditingPlan(p);
    setName(p.name);
    setPricePhp(String(p.pricePhp));
    setDurationDays(String(p.durationDays));
    setClassesPerPeriod(p.classesPerPeriod === null ? '' : String(p.classesPerPeriod));
    setDescription(p.description);
    setIsActive(p.isActive);
    setSortOrder(String(p.sortOrder));
    setModalOpen(true);
  }

  function handleSavePlan(e: FormEvent) {
    e.preventDefault();
    const nextPlan: AdminPlan = {
      id: editingPlan?.id ?? `plan-${Date.now()}`,
      name: name.trim(),
      pricePhp: Math.max(0, Number(pricePhp) || 0),
      durationDays: Math.max(1, Number(durationDays) || 30),
      classesPerPeriod: classesPerPeriod.trim() === '' ? null : Math.max(1, Number(classesPerPeriod)),
      description: description.trim(),
      isActive,
      sortOrder: Math.max(1, Number(sortOrder) || 1),
    };
    savePlan(nextPlan);
    setModalOpen(false);
    showToast(`${nextPlan.name} saved.`, 'success');
  }

  return (
    <AdminLayout
      title="Memberships"
      subtitle="Configure studio pricing tiers, subscriber counts, and pending activations."
      actions={
        <button
          type="button"
          onClick={openNewPlan}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-5 text-xs font-medium"
          style={{
            backgroundColor: 'var(--accent-strong)',
            color: 'var(--accent-on-strong)',
          }}
        >
          <Plus size={14} /> Create plan
        </button>
      }
    >
      {/* Plans Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {visiblePlans.map((plan) => {
          const subsCount = members.filter((m) => m.planId === plan.id && m.status !== 'Expired').length;
          const monthlyRev = payments
            .filter((p) => p.planName === plan.name && p.status === 'Paid')
            .reduce((s, p) => s + p.amountPhp, 0);

          return (
            <div
              key={plan.id}
              className="theme-surface flex flex-col justify-between rounded-[var(--radius-card)] border p-6"
              style={{ boxShadow: 'var(--shadow-card)' }}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-editorial text-xl font-normal">{plan.name}</h2>
                      <span
                        className="rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase"
                        style={{
                          borderColor: plan.isActive ? 'var(--success)' : 'var(--hairline)',
                          color: plan.isActive ? 'var(--success)' : 'var(--muted)',
                        }}
                      >
                        {plan.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
                      Order #{plan.sortOrder} · {plan.durationDays} days ·{' '}
                      {plan.classesPerPeriod === null
                        ? 'Unlimited classes'
                        : `${plan.classesPerPeriod} classes / period`}
                    </p>
                  </div>
                  <p className="font-editorial tabular-nums text-2xl font-normal">
                    ₱{plan.pricePhp.toLocaleString('en-PH')}
                  </p>
                </div>

                <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                  {plan.description}
                </p>

                <div
                  className="mt-4 grid grid-cols-2 gap-3 rounded-xl border p-3 text-xs"
                  style={{ borderColor: 'var(--hairline)', backgroundColor: 'var(--surface-elevated)' }}
                >
                  <div>
                    <span style={{ color: 'var(--muted)' }}>Subscribers</span>
                    <p className="mt-0.5 tabular-nums font-semibold">{subsCount} members</p>
                  </div>
                  <div>
                    <span style={{ color: 'var(--muted)' }}>Monthly revenue</span>
                    <p className="mt-0.5 tabular-nums font-semibold" style={{ color: '#e07b5a' }}>
                      ₱{monthlyRev.toLocaleString('en-PH')}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t pt-4" style={{ borderColor: 'var(--hairline)' }}>
                <button
                  type="button"
                  onClick={() => openEdit(plan)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium hover:border-[#e07b5a]"
                  style={{ borderColor: 'var(--hairline)' }}
                >
                  <Edit3 size={13} /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    duplicatePlan(plan.id);
                    showToast(`Duplicated ${plan.name}.`, 'success');
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium hover:border-[#e07b5a]"
                  style={{ borderColor: 'var(--hairline)' }}
                >
                  <Copy size={13} /> Duplicate
                </button>
                <button
                  type="button"
                  onClick={() =>
                    savePlan({ ...plan, isActive: !plan.isActive })
                  }
                  className="inline-flex min-h-[36px] items-center rounded-full border px-3.5 text-xs font-medium hover:border-[#e07b5a]"
                  style={{ borderColor: 'var(--hairline)' }}
                >
                  {plan.isActive ? 'Hide tier' : 'Show tier'}
                </button>
                <button
                  type="button"
                  onClick={() => setArchiveId(plan.id)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium"
                  style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                >
                  <Archive size={13} /> Archive
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pending Membership Activations Queue */}
      <section
        className="theme-surface mt-6 rounded-[var(--radius-card)] border p-6"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-editorial text-xl font-normal">
              Pending Activations ({notActivatedMembers.length})
            </h2>
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              Members who submitted payment and are marked &ldquo;Not activated&rdquo;.
            </p>
          </div>
        </div>

        <div className="mt-4 divide-y" style={{ borderColor: 'var(--hairline)' }}>
          {notActivatedMembers.length === 0 ? (
            <p className="py-6 text-sm" style={{ color: 'var(--muted)' }}>
              All paid memberships are currently active.
            </p>
          ) : (
            notActivatedMembers.map((m) => (
              <div
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3.5"
              >
                <div>
                  <p className="font-medium">{m.name}</p>
                  <p className="text-xs" style={{ color: 'var(--muted)' }}>
                    {m.planName} · {m.email} · Paid pending check
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    activateMemberPlan(m.id);
                    showToast(`Activated ${m.name}'s ${m.planName}.`, 'success');
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--accent-strong)',
                    color: 'var(--accent-on-strong)',
                  }}
                >
                  <CheckCircle2 size={14} /> Activate membership
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Edit / Create Plan Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Edit membership tier"
        >
          <form
            onSubmit={handleSavePlan}
            className="theme-surface w-full max-w-lg space-y-4 rounded-[var(--radius-card)] border p-6"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)' }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-xl font-normal">
                {editingPlan ? `Edit ${editingPlan.name}` : 'New membership plan'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close plan modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border"
                style={{ borderColor: 'var(--hairline)' }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs uppercase tracking-[0.1em]" style={{ color: 'var(--muted)' }}>
                  Plan name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border px-3 text-sm"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.1em]" style={{ color: 'var(--muted)' }}>
                  Price (PHP)
                </label>
                <input
                  type="number"
                  required
                  value={pricePhp}
                  onChange={(e) => setPricePhp(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border px-3 text-sm"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.1em]" style={{ color: 'var(--muted)' }}>
                  Duration (days)
                </label>
                <input
                  type="number"
                  required
                  value={durationDays}
                  onChange={(e) => setDurationDays(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border px-3 text-sm"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.1em]" style={{ color: 'var(--muted)' }}>
                  Classes / period (blank = Unlimited)
                </label>
                <input
                  type="number"
                  value={classesPerPeriod}
                  onChange={(e) => setClassesPerPeriod(e.target.value)}
                  placeholder="Unlimited"
                  className="mt-1 min-h-[40px] w-full rounded-xl border px-3 text-sm"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.1em]" style={{ color: 'var(--muted)' }}>
                Description
              </label>
              <textarea
                rows={2}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <label className="inline-flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Visible on public website
              </label>
              <div className="flex items-center gap-2">
                <label className="text-xs" style={{ color: 'var(--muted)' }}>
                  Sort order:
                </label>
                <input
                  type="number"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="w-16 rounded-lg border px-2 py-1 text-xs"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="min-h-[40px] rounded-full border px-4 text-xs font-medium"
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
                Save plan
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(archiveId)}
        title="Archive membership tier?"
        description="Archived plans are hidden from public signup and new purchases while keeping existing members intact."
        confirmLabel="Archive plan"
        onCancel={() => setArchiveId(null)}
        onConfirm={() => {
          if (archiveId) {
            archivePlan(archiveId);
            showToast('Membership plan archived.', 'info');
          }
          setArchiveId(null);
        }}
      />
    </AdminLayout>
  );
}
