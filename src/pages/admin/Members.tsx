import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  Download,
  Eye,
  Plus,
  RefreshCw,
  Search,
  Snowflake,
  Trash2,
  X,
} from 'lucide-react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import { useAdminStore } from '../../lib/adminStoreContext';
import {
  downloadCsv,
  type AdminMember,
  type MemberStatus,
} from '../../lib/adminMockData';
import { useToast } from '../../lib/toast';

const PAGE_SIZE = 10;

export function AdminMembersPage() {
  const {
    members,
    plans,
    bookings,
    payments,
    syncing,
    liveCounts,
    syncNow,
    addMember,
    updateMember,
    deleteMember,
    toggleFreezeMember,
    extendMemberPlan,
    cancelMemberPlan,
    addMemberNote,
  } = useAdminStore();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | MemberStatus>('all');
  const [planFilter, setPlanFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'joinDate' | 'classesUsed'>('joinDate');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);

  const [drawerMemberId, setDrawerMemberId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<AdminMember | null>(null);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formPlanId, setFormPlanId] = useState(plans[1]?.id ?? 'plan-starter4');

  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [issueRefundOnDelete, setIssueRefundOnDelete] = useState(true);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members
      .filter((m) => {
        if (statusFilter !== 'all' && m.status !== statusFilter) return false;
        if (planFilter !== 'all' && m.planId !== planFilter) return false;
        if (
          q &&
          !m.name.toLowerCase().includes(q) &&
          !m.email.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const cmp =
          sortBy === 'classesUsed'
            ? a.classesUsed - b.classesUsed
            : a[sortBy].localeCompare(b[sortBy]);
        return sortAsc ? cmp : -cmp;
      });
  }, [members, search, statusFilter, planFilter, sortBy, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const drawerMember = members.find((m) => m.id === drawerMemberId) ?? null;
  const deleteTargetMember = members.find((m) => m.id === deleteTargetId) ?? null;

  const deleteTargetPaidPhp = useMemo(() => {
    if (!deleteTargetMember) return 0;
    const paidFromLedger = payments
      .filter((p) => p.memberId === deleteTargetMember.id && p.status === 'Paid')
      .reduce((sum, p) => sum + p.amountPhp, 0);
    if (paidFromLedger > 0) return paidFromLedger;
    if (deleteTargetMember.status === 'Active' || deleteTargetMember.status === 'Expiring') {
      const plan = plans.find(
        (p) => p.id === deleteTargetMember.planId || p.name === deleteTargetMember.planName
      );
      return plan?.pricePhp ?? 0;
    }
    return 0;
  }, [deleteTargetMember, payments, plans]);

  function openDeletePrompt(m: AdminMember) {
    const hasPaid =
      payments.some((p) => p.memberId === m.id && p.status === 'Paid') ||
      m.status === 'Active' ||
      m.status === 'Expiring';
    setIssueRefundOnDelete(hasPaid);
    setDeleteTargetId(m.id);
  }

  function openAddModal() {
    setEditingMember(null);
    setFormName('');
    setFormEmail('');
    setFormPhone('+63 917 ');
    setFormPlanId(plans[1]?.id ?? 'plan-starter4');
    setAddModalOpen(true);
  }

  function openEditModal(m: AdminMember) {
    setEditingMember(m);
    setFormName(m.name);
    setFormEmail(m.email);
    setFormPhone(m.phone);
    setFormPlanId(m.planId);
    setAddModalOpen(true);
  }

  function handleSaveMemberForm(e: FormEvent) {
    e.preventDefault();
    const chosenPlan = plans.find((p) => p.id === formPlanId) ?? plans[1];
    if (editingMember) {
      updateMember(editingMember.id, {
        name: formName.trim(),
        email: formEmail.trim(),
        phone: formPhone.trim(),
        planId: chosenPlan.id,
        planName: chosenPlan.name,
        classesLimit: chosenPlan.classesPerPeriod,
      });
      showToast(`Updated member ${formName.trim()}.`, 'success');
    } else {
      const today = new Date().toISOString().slice(0, 10);
      addMember({
        name: formName.trim(),
        email: formEmail.trim(),
        phone: formPhone.trim(),
        planId: chosenPlan.id,
        planName: chosenPlan.name,
        status: 'Active',
        classesUsed: 0,
        classesLimit: chosenPlan.classesPerPeriod,
        joinDate: today,
        lastVisit: 'Never',
        expiresOn: new Date(Date.now() + chosenPlan.durationDays * 86400000)
          .toISOString()
          .slice(0, 10),
        trainingProfile: {
          bodyType: 'athletic',
          goals: ['build-strength'],
          level: 'Beginner',
        },
        notes: [],
      });
      showToast(`Added ${formName.trim()} to studio roster.`, 'success');
    }
    setAddModalOpen(false);
  }

  function handleExportCsv() {
    downloadCsv(
      'solace-members.csv',
      ['Name', 'Email', 'Plan', 'Status', 'Classes Used', 'Limit', 'Join Date', 'Last Visit'],
      filtered.map((m) => [
        m.name,
        m.email,
        m.planName,
        m.status,
        m.classesUsed,
        m.classesLimit ?? 'Unlimited',
        m.joinDate,
        m.lastVisit,
      ])
    );
    showToast(`Exported ${filtered.length} members to CSV.`, 'success');
  }

  function toggleSort(col: 'name' | 'joinDate' | 'classesUsed') {
    if (sortBy === col) setSortAsc((s) => !s);
    else {
      setSortBy(col);
      setSortAsc(true);
    }
  }

  return (
    <AdminLayout
      title="Members"
      subtitle={`${members.length} studio members (${liveCounts.members} live accounts).`}
      actions={
        <>
          <button
            type="button"
            onClick={() => void syncNow()}
            disabled={syncing}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-4 text-xs font-medium hover:border-[#e07b5a] disabled:opacity-60"
            style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
          >
            <RefreshCw size={13} className={syncing ? 'animate-spin' : ''} />
            {syncing ? 'Syncing…' : 'Sync live'}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-4 text-xs font-medium"
            style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
          >
            <Download size={14} />
            Export CSV
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--accent-strong)',
              color: 'var(--accent-on-strong)',
            }}
          >
            <Plus size={14} />
            Add member
          </button>
        </>
      }
    >
      {/* Search + Filters */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search
            size={15}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2"
            style={{ color: 'var(--muted)' }}
          />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by member name or email…"
            aria-label="Search members"
            className="min-h-[42px] w-full rounded-full border pr-4 pl-9 text-sm"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--hairline)',
              color: 'var(--ink)',
            }}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as 'all' | MemberStatus);
            setPage(1);
          }}
          aria-label="Filter by member status"
          className="min-h-[44px] w-full rounded-full border px-4 py-2.5 text-xs font-medium leading-snug sm:w-auto"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--hairline)',
            color: 'var(--ink)',
          }}
        >
          <option value="all">All statuses</option>
          <option value="Active">Active</option>
          <option value="Expiring">Expiring</option>
          <option value="Expired">Expired</option>
          <option value="Frozen">Frozen</option>
          <option value="Not activated">Not activated</option>
        </select>

        <select
          value={planFilter}
          onChange={(e) => {
            setPlanFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by plan"
          className="min-h-[44px] w-full rounded-full border px-4 py-2.5 text-xs font-medium leading-snug sm:w-auto"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--hairline)',
            color: 'var(--ink)',
          }}
        >
          <option value="all">All plans</option>
          {plans.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Responsive Members List: Mobile Cards + Desktop/Tablet Table */}
      <div
        className="theme-surface overflow-hidden rounded-[var(--radius-card)] border"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        {/* Mobile Card View (< 768px) */}
        <div className="divide-y md:hidden" style={{ borderColor: 'var(--hairline)' }}>
          {pageRows.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm" style={{ color: 'var(--muted)' }}>
              No members match these filters.
            </div>
          ) : (
            pageRows.map((m) => (
              <div key={m.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{m.name}</p>
                    <p className="truncate text-xs" style={{ color: 'var(--muted)' }}>
                      {m.email}
                    </p>
                  </div>
                  <span
                    className="shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                    style={{
                      borderColor:
                        m.status === 'Expired'
                          ? 'var(--danger)'
                          : m.status === 'Expiring' || m.status === 'Not activated'
                            ? '#e07b5a'
                            : 'var(--hairline)',
                      color:
                        m.status === 'Expired'
                          ? 'var(--danger)'
                          : m.status === 'Expiring' || m.status === 'Not activated'
                            ? '#e07b5a'
                            : m.status === 'Frozen'
                              ? 'var(--muted)'
                              : 'var(--success)',
                    }}
                  >
                    {m.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs" style={{ color: 'var(--muted)' }}>
                  <div>
                    <span className="block text-[10px] uppercase tracking-[0.1em]">Plan</span>
                    <span className="font-medium" style={{ color: 'var(--ink)' }}>{m.planName}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase tracking-[0.1em]">Classes</span>
                    <span className="tabular-nums font-medium" style={{ color: 'var(--ink)' }}>
                      {m.classesLimit === null
                        ? `${m.classesUsed} used · Unlim`
                        : `${m.classesUsed}/${m.classesLimit} (${Math.max(0, m.classesLimit - m.classesUsed)} left)`}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setDrawerMemberId(m.id)}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-full border px-3 text-xs font-medium hover:border-[#e07b5a]"
                    style={{ borderColor: 'var(--hairline)' }}
                  >
                    <Eye size={13} /> View
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(m)}
                    className="inline-flex min-h-[38px] items-center rounded-full border px-3 text-xs font-medium hover:border-[#e07b5a]"
                    style={{ borderColor: 'var(--hairline)' }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      toggleFreezeMember(m.id);
                      showToast(
                        m.status === 'Frozen'
                          ? `${m.name} unfrozen.`
                          : `${m.name} frozen.`,
                        'info'
                      );
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-full border px-3 text-xs font-medium hover:border-[#e07b5a]"
                    style={{ borderColor: 'var(--hairline)' }}
                  >
                    <Snowflake size={13} />
                    {m.status === 'Frozen' ? 'Unfreeze' : 'Freeze'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      extendMemberPlan(m.id, 30);
                      showToast(`Extended ${m.name} by 30 days.`, 'success');
                    }}
                    className="inline-flex min-h-[38px] items-center rounded-full border px-3 text-xs font-medium hover:border-[#e07b5a]"
                    style={{ borderColor: 'var(--hairline)' }}
                  >
                    +30d
                  </button>
                  <button
                    type="button"
                    onClick={() => setCancelTargetId(m.id)}
                    className="inline-flex min-h-[38px] items-center rounded-full border px-3 text-xs font-medium"
                    style={{ borderColor: 'var(--hairline)', color: '#e07b5a' }}
                  >
                    Cancel plan
                  </button>
                  <button
                    type="button"
                    onClick={() => openDeletePrompt(m)}
                    aria-label={`Delete ${m.name}`}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-full border px-3 text-xs font-medium"
                    style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                  >
                    <Trash2 size={12} /> Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Tablet & Desktop Table View (>= 768px) */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr
                className="border-b text-[11px] font-medium uppercase tracking-[0.12em]"
                style={{ borderColor: 'var(--hairline)', color: 'var(--muted)' }}
              >
                <th className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => toggleSort('name')}
                    className="inline-flex items-center gap-1"
                  >
                    Name <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="px-4 py-3.5">Email</th>
                <th className="px-4 py-3.5">Plan</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => toggleSort('classesUsed')}
                    className="inline-flex items-center gap-1"
                  >
                    Classes <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => toggleSort('joinDate')}
                    className="inline-flex items-center gap-1"
                  >
                    Joined <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="px-4 py-3.5">Last visit</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-sm" style={{ color: 'var(--muted)' }}>
                    No members match these filters.
                  </td>
                </tr>
              ) : (
                pageRows.map((m) => (
                  <tr key={m.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3.5 font-medium">{m.name}</td>
                    <td className="px-4 py-3.5 text-xs" style={{ color: 'var(--muted)' }}>
                      {m.email}
                    </td>
                    <td className="px-4 py-3.5 text-xs">{m.planName}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className="rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                        style={{
                          borderColor:
                            m.status === 'Expired'
                              ? 'var(--danger)'
                              : m.status === 'Expiring' || m.status === 'Not activated'
                                ? '#e07b5a'
                                : 'var(--hairline)',
                          color:
                            m.status === 'Expired'
                              ? 'var(--danger)'
                              : m.status === 'Expiring' || m.status === 'Not activated'
                                ? '#e07b5a'
                                : m.status === 'Frozen'
                                  ? 'var(--muted)'
                                  : 'var(--success)',
                        }}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 tabular-nums text-xs">
                      {m.classesLimit === null
                        ? `${m.classesUsed} used · Unlim`
                        : `${m.classesUsed}/${m.classesLimit} (${Math.max(0, m.classesLimit - m.classesUsed)} left)`}
                    </td>
                    <td className="px-4 py-3.5 tabular-nums text-xs" style={{ color: 'var(--muted)' }}>
                      {m.joinDate}
                    </td>
                    <td className="px-4 py-3.5 tabular-nums text-xs" style={{ color: 'var(--muted)' }}>
                      {m.lastVisit}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDrawerMemberId(m.id)}
                          aria-label={`View profile for ${m.name}`}
                          className="inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium hover:border-[#e07b5a]"
                          style={{ borderColor: 'var(--hairline)' }}
                        >
                          <Eye size={12} /> View
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(m)}
                          className="inline-flex h-8 items-center rounded-full border px-2.5 text-[11px] font-medium hover:border-[#e07b5a]"
                          style={{ borderColor: 'var(--hairline)' }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            toggleFreezeMember(m.id);
                            showToast(
                              m.status === 'Frozen'
                                ? `${m.name} unfrozen.`
                                : `${m.name} frozen.`,
                              'info'
                            );
                          }}
                          className="inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium hover:border-[#e07b5a]"
                          style={{ borderColor: 'var(--hairline)' }}
                        >
                          <Snowflake size={12} />
                          {m.status === 'Frozen' ? 'Unfreeze' : 'Freeze'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            extendMemberPlan(m.id, 30);
                            showToast(`Extended ${m.name} by 30 days.`, 'success');
                          }}
                          className="inline-flex h-8 items-center rounded-full border px-2.5 text-[11px] font-medium hover:border-[#e07b5a]"
                          style={{ borderColor: 'var(--hairline)' }}
                        >
                          +30d
                        </button>
                        <button
                          type="button"
                          onClick={() => setCancelTargetId(m.id)}
                          className="inline-flex h-8 items-center rounded-full border px-2.5 text-[11px] font-medium"
                          style={{ borderColor: 'var(--hairline)', color: '#e07b5a' }}
                        >
                          Cancel plan
                        </button>
                        <button
                          type="button"
                          onClick={() => openDeletePrompt(m)}
                          aria-label={`Delete ${m.name}`}
                          className="inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium"
                          style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                        >
                          <Trash2 size={11} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-xs"
          style={{ borderColor: 'var(--hairline)', color: 'var(--muted)' }}
        >
          <span>
            Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of{' '}
            {filtered.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="min-h-[34px] rounded-full border px-3 disabled:opacity-40"
              style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            >
              Prev
            </button>
            <span className="tabular-nums">
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="min-h-[34px] rounded-full border px-3 disabled:opacity-40"
              style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Member Detail Drawer */}
      {drawerMember && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`${drawerMember.name} detail drawer`}
        >
          <div
            className="theme-surface flex h-full w-full max-w-lg flex-col overflow-y-auto border-l p-6"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)' }}
          >
            <div className="flex items-start justify-between border-b pb-4" style={{ borderColor: 'var(--hairline)' }}>
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em]" style={{ color: '#e07b5a' }}>
                  Member Profile
                </p>
                <h2 className="font-editorial mt-1 text-2xl font-normal">
                  {drawerMember.name}
                </h2>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>
                  {drawerMember.email} · {drawerMember.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerMemberId(null)}
                aria-label="Close member drawer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border"
                style={{ borderColor: 'var(--hairline)' }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-5 space-y-5 text-sm">
              {/* Read-only Training Profile Summary */}
              <div className="rounded-2xl border p-4" style={{ borderColor: 'var(--hairline)' }}>
                <p className="text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
                  Member Training Profile
                </p>
                <p className="mt-2">
                  Build: <strong className="capitalize">{drawerMember.trainingProfile.bodyType}</strong> · Level:{' '}
                  <strong>{drawerMember.trainingProfile.level}</strong>
                </p>
                <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
                  Goals: {drawerMember.trainingProfile.goals.join(', ')}
                </p>
              </div>

              {/* Attendance History */}
              <div className="rounded-2xl border p-4" style={{ borderColor: 'var(--hairline)' }}>
                <p className="text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
                  Recent Attendance
                </p>
                <div className="mt-2 space-y-2 text-xs">
                  {bookings
                    .filter((b) => b.memberId === drawerMember.id)
                    .slice(0, 4)
                    .map((b) => (
                      <div key={b.id} className="flex justify-between">
                        <span>{b.classTitle} ({b.dateTimeLabel})</span>
                        <span style={{ color: '#e07b5a' }}>{b.status}</span>
                      </div>
                    ))}
                </div>
              </div>

              {/* Payments */}
              <div className="rounded-2xl border p-4" style={{ borderColor: 'var(--hairline)' }}>
                <p className="text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
                  Payments
                </p>
                <div className="mt-2 space-y-1.5 text-xs">
                  {payments
                    .filter((p) => p.memberId === drawerMember.id)
                    .map((p) => (
                      <div key={p.id} className="flex justify-between">
                        <span>{p.date} · {p.planName} ({p.method})</span>
                        <span className="tabular-nums">
                          ₱{p.amountPhp.toLocaleString('en-PH')} · {p.status}
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              {/* Staff Notes */}
              <div className="rounded-2xl border p-4" style={{ borderColor: 'var(--hairline)' }}>
                <p className="text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
                  Staff Notes
                </p>
                <div className="mt-2 space-y-1.5 text-xs" style={{ color: 'var(--muted)' }}>
                  {drawerMember.notes.length === 0 ? (
                    <p>No notes yet.</p>
                  ) : (
                    drawerMember.notes.map((n, i) => <p key={i}>• {n}</p>)
                  )}
                </div>
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="Add staff note…"
                    className="min-h-[38px] flex-1 rounded-xl border px-3 text-xs"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--hairline)',
                      color: 'var(--ink)',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!noteDraft.trim()) return;
                      addMemberNote(drawerMember.id, noteDraft);
                      setNoteDraft('');
                      showToast('Note added to member profile.', 'success');
                    }}
                    className="min-h-[38px] rounded-full px-4 text-xs font-medium"
                    style={{
                      backgroundColor: 'var(--accent-strong)',
                      color: 'var(--accent-on-strong)',
                    }}
                  >
                    Add note
                  </button>
                </div>
              </div>
              {/* Danger Zone inside Drawer */}
              <div
                className="rounded-2xl border p-4"
                style={{
                  borderColor: 'var(--danger)',
                  backgroundColor: 'rgba(224, 96, 85, 0.06)',
                }}
              >
                <p className="text-xs font-medium uppercase tracking-[0.12em]" style={{ color: 'var(--danger)' }}>
                  Remove Member
                </p>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                  Removing a member deletes their studio profile and cancels their upcoming reservations. If they hold a paid plan, you will be warned to provide a refund.
                </p>
                <button
                  type="button"
                  onClick={() => openDeletePrompt(drawerMember)}
                  className="mt-3 inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-4 text-xs font-medium"
                  style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                >
                  <Trash2 size={13} /> Delete member…
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Member Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={editingMember ? 'Edit member' : 'Add member'}
        >
          <form
            onSubmit={handleSaveMemberForm}
            className="theme-surface w-full max-w-md space-y-4 rounded-[var(--radius-card)] border p-6"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)' }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-xl font-normal">
                {editingMember ? 'Edit member' : 'Add member'}
              </h2>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="Close member form"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border"
                style={{ borderColor: 'var(--hairline)' }}
              >
                <X size={16} />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.1em]" style={{ color: 'var(--muted)' }}>
                Full name
              </label>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border px-3 text-sm"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.1em]" style={{ color: 'var(--muted)' }}>
                Email
              </label>
              <input
                type="email"
                required
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border px-3 text-sm"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.1em]" style={{ color: 'var(--muted)' }}>
                Phone
              </label>
              <input
                type="tel"
                value={formPhone}
                onChange={(e) => setFormPhone(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border px-3 text-sm"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.1em]" style={{ color: 'var(--muted)' }}>
                Membership plan
              </label>
              <select
                value={formPlanId}
                onChange={(e) => setFormPlanId(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border px-3 text-sm"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (₱{p.pricePhp.toLocaleString('en-PH')})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="min-h-[42px] rounded-full border px-4 text-xs font-medium"
                style={{ borderColor: 'var(--hairline)' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[42px] rounded-full px-5 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--accent-strong)',
                  color: 'var(--accent-on-strong)',
                }}
              >
                Save member
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTargetId)}
        title="Cancel member plan?"
        description="This marks the member's active subscription as expired immediately. You can extend or reactivate later."
        confirmLabel="Cancel membership"
        onCancel={() => setCancelTargetId(null)}
        onConfirm={() => {
          if (cancelTargetId) {
            cancelMemberPlan(cancelTargetId);
            showToast('Membership marked as expired.', 'info');
          }
          setCancelTargetId(null);
        }}
      />

      {/* Delete Member & Refund Warning Dialog */}
      {deleteTargetMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="delete-member-title"
          aria-describedby="delete-member-warning"
        >
          <div
            className="theme-surface w-full max-w-md rounded-[var(--radius-card)] border p-6"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--hairline)',
              boxShadow: 'var(--shadow-soft)',
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: 'var(--danger-soft)',
                    color: 'var(--danger)',
                  }}
                >
                  <AlertTriangle size={18} strokeWidth={1.7} />
                </span>
                <div>
                  <h2 id="delete-member-title" className="font-editorial text-xl font-normal">
                    Delete member &amp; refund warning
                  </h2>
                  <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
                    {deleteTargetMember.name} · {deleteTargetMember.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTargetId(null)}
                aria-label="Close delete member warning"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border"
                style={{ borderColor: 'var(--hairline)', color: 'var(--muted)' }}
              >
                <X size={16} />
              </button>
            </div>

            <div
              id="delete-member-warning"
              className="mt-4 space-y-2 rounded-2xl border p-4 text-xs leading-relaxed"
              style={{
                borderColor: 'var(--danger)',
                backgroundColor: 'rgba(224, 96, 85, 0.08)',
              }}
            >
              {deleteTargetPaidPhp > 0 ? (
                <>
                  <p className="font-semibold" style={{ color: 'var(--danger)' }}>
                    Refund required: ₱{deleteTargetPaidPhp.toLocaleString('en-PH')} ({deleteTargetMember.planName})
                  </p>
                  <p style={{ color: 'var(--ink)' }}>
                    Because <strong>{deleteTargetMember.name}</strong> has an active/paid{' '}
                    <strong>{deleteTargetMember.planName}</strong> membership, you must provide a{' '}
                    <strong>₱{deleteTargetPaidPhp.toLocaleString('en-PH')} refund</strong> via
                    their payment method (GCash, Card, Bank Transfer, or Cash).
                  </p>
                </>
              ) : (
                <>
                  <p className="font-semibold" style={{ color: '#e07b5a' }}>
                    Verify refund status before deleting
                  </p>
                  <p style={{ color: 'var(--ink)' }}>
                    Deleting <strong>{deleteTargetMember.name}</strong> permanently removes their
                    studio profile, active plan link, and all class bookings. Confirm whether any
                    manual refund needs to be provided first.
                  </p>
                </>
              )}
              <p style={{ color: 'var(--muted)' }}>
                This deletes the member profile and bookings from the database permanently.
              </p>
            </div>

            {deleteTargetPaidPhp > 0 && (
              <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-xs">
                <input
                  type="checkbox"
                  checked={issueRefundOnDelete}
                  onChange={(e) => setIssueRefundOnDelete(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#e07b5a]"
                />
                <span style={{ color: 'var(--ink)' }}>
                  Mark paid receipt(s) totaling{' '}
                  <strong>₱{deleteTargetPaidPhp.toLocaleString('en-PH')}</strong> as{' '}
                  <strong>Refunded</strong> in Admin Payments
                </span>
              </label>
            )}

            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTargetId(null)}
                className="inline-flex min-h-[42px] items-center rounded-full border px-4 text-xs font-medium"
                style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              >
                Keep member
              </button>
              <button
                type="button"
                onClick={() => {
                  const targetName = deleteTargetMember.name;
                  const willRefund = deleteTargetPaidPhp > 0 && issueRefundOnDelete;
                  deleteMember(deleteTargetMember.id, willRefund);
                  if (drawerMemberId === deleteTargetMember.id) {
                    setDrawerMemberId(null);
                  }
                  setDeleteTargetId(null);
                  showToast(
                    willRefund
                      ? `Deleted ${targetName} and marked ₱${deleteTargetPaidPhp.toLocaleString('en-PH')} as Refunded.`
                      : `Deleted ${targetName} from studio members.`,
                    'info'
                  );
                }}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-5 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--danger)',
                  color: '#fff',
                }}
              >
                <Trash2 size={13} />
                {deleteTargetPaidPhp > 0 && issueRefundOnDelete
                  ? 'Delete user & log refund'
                  : 'Delete user'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
