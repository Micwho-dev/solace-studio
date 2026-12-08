import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Loader2, Pencil, Search } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../lib/toast';
import { useDebouncedValue } from '../../lib/hooks';
import type { MembershipPlan, Profile } from '../../lib/types';
import { AppLayout } from '../../components/layout/AppLayout';
import { Modal } from '../../components/ui/Modal';

export function AdminMembersPage() {
  const { showToast } = useToast();
  const [members, setMembers] = useState<Profile[]>([]);
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim(), 260);
  const [roleFilter, setRoleFilter] = useState<'all' | 'user' | 'admin'>('all');

  const [editing, setEditing] = useState<Profile | null>(null);
  const [planId, setPlanId] = useState('');
  const [startedOn, setStartedOn] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase
      .from('membership_plans')
      .select('*')
      .order('price_php')
      .then(({ data }) => {
        if (data) setPlans(data as MembershipPlan[]);
      });
  }, []);

  const loadMembers = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from('profiles')
      .select('*, membership_plans(*)')
      .order('created_at', { ascending: false });

    if (roleFilter !== 'all') query = query.eq('role', roleFilter);
    if (debouncedSearch) {
      query = query.or(
        `full_name.ilike.%${debouncedSearch}%,email.ilike.%${debouncedSearch}%`
      );
    }

    const { data, error } = await query;
    if (error) {
      showToast(error.message, 'error');
    } else {
      setMembers((data ?? []) as Profile[]);
    }
    setLoading(false);
  }, [roleFilter, debouncedSearch, showToast]);

  useEffect(() => {
    void loadMembers();
  }, [loadMembers]);

  function openEdit(member: Profile) {
    setEditing(member);
    setPlanId(member.membership_plan_id ?? '');
    setStartedOn(
      member.membership_started_on ?? new Date().toISOString().slice(0, 10)
    );
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;

    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({
        membership_plan_id: planId || null,
        membership_started_on: planId ? startedOn || null : null,
      })
      .eq('id', editing.id);

    setSaving(false);

    if (error) {
      showToast(error.message, 'error');
      return;
    }

    setEditing(null);
    showToast('Member plan updated.', 'success');
    await loadMembers();
  }

  return (
    <AppLayout
      mode="admin"
      title="Members"
      subtitle="View member profiles and update assigned membership plans."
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
            placeholder="Search name or email…"
            aria-label="Search members"
            className="min-h-[44px] w-full rounded-xl border pl-10 pr-3 text-sm"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--hairline)',
              color: 'var(--ink)',
            }}
          />
        </div>
        <select
          aria-label="Filter by role"
          value={roleFilter}
          onChange={(e) =>
            setRoleFilter(e.target.value as 'all' | 'user' | 'admin')
          }
          className="min-h-[44px] rounded-xl border px-3 text-sm"
          style={{
            backgroundColor: 'var(--bg)',
            borderColor: 'var(--hairline)',
            color: 'var(--ink)',
          }}
        >
          <option value="all">All roles</option>
          <option value="user">Members (user)</option>
          <option value="admin">Staff (admin)</option>
        </select>
      </div>

      <div
        className="theme-surface overflow-hidden rounded-[var(--radius-card)] border"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        {loading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skeleton-shimmer h-14 w-full rounded-xl" />
            ))}
          </div>
        ) : members.length === 0 ? (
          <p className="p-8 text-center text-sm" style={{ color: 'var(--muted)' }}>
            No matching profiles found.
          </p>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
            {members.map((m) => (
              <div
                key={m.id}
                className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-editorial text-lg font-normal">
                      {m.full_name}
                    </h2>
                    <span
                      className="rounded-full border px-2.5 py-0.5 text-[11px] uppercase"
                      style={{ borderColor: 'var(--hairline)', color: 'var(--muted)' }}
                    >
                      {m.role}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs" style={{ color: 'var(--muted)' }}>
                    {m.email} ·{' '}
                    {m.membership_plans
                      ? `${m.membership_plans.name} (started ${m.membership_started_on ?? '—'})`
                      : 'No active plan'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openEdit(m)}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border px-4 text-xs font-medium transition-colors hover:border-[var(--accent)]"
                  style={{ borderColor: 'var(--hairline)' }}
                >
                  <Pencil size={14} strokeWidth={1.5} />
                  Change plan
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={Boolean(editing)}
        title={`Update plan — ${editing?.full_name ?? ''}`}
        onClose={() => setEditing(null)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="member-plan" className="mb-1 block text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
              Membership plan
            </label>
            <select
              id="member-plan"
              value={planId}
              onChange={(e) => setPlanId(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border px-3 text-sm"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            >
              <option value="">No plan</option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.is_active ? 'active' : 'inactive'})
                </option>
              ))}
            </select>
          </div>
          {planId && (
            <div>
              <label htmlFor="member-start" className="mb-1 block text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
                Membership start date
              </label>
              <input
                id="member-start"
                type="date"
                value={startedOn}
                onChange={(e) => setStartedOn(e.target.value)}
                required
                className="min-h-[44px] w-full rounded-xl border px-3 text-sm"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              />
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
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
              Save plan
            </button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
