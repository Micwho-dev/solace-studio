import { useMemo, useState, type FormEvent } from 'react';
import { ArrowRightLeft, Check, Plus, RefreshCw, Search, UserPlus, X } from 'lucide-react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import { useAdminStore } from '../../lib/adminStoreContext';
import type { AdminBookingStatus } from '../../lib/adminMockData';
import { useToast } from '../../lib/toast';

const PAGE_SIZE = 12;

export function AdminBookingsPage() {
  const {
    bookings,
    members,
    classes,
    syncing,
    liveCounts,
    syncNow,
    updateBookingStatus,
    moveBookingClass,
    addMemberToClass,
  } = useAdminStore();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | AdminBookingStatus>('all');
  const [page, setPage] = useState(1);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState(members[0]?.id ?? '');
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id ?? '');

  const [moveTargetBookingId, setMoveTargetBookingId] = useState<string | null>(null);
  const [moveClassId, setMoveClassId] = useState(classes[0]?.id ?? '');

  const [cancelId, setCancelId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (
        q &&
        !b.memberName.toLowerCase().includes(q) &&
        !b.memberEmail.toLowerCase().includes(q) &&
        !b.classTitle.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [bookings, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function handleAddBooking(e: FormEvent) {
    e.preventDefault();
    addMemberToClass(selectedMemberId, selectedClassId);
    setAddModalOpen(false);
    showToast('Added member booking to class.', 'success');
  }

  function handleMoveConfirm(e: FormEvent) {
    e.preventDefault();
    if (!moveTargetBookingId) return;
    moveBookingClass(moveTargetBookingId, moveClassId);
    setMoveTargetBookingId(null);
    showToast('Moved booking to selected class.', 'success');
  }

  return (
    <AdminLayout
      title="Bookings"
      subtitle={`${bookings.length} reservations tracked (${liveCounts.bookings} live in database).`}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void syncNow()}
            disabled={syncing}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors hover:border-[#e07b5a] disabled:opacity-60"
            style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
          >
            <RefreshCw size={13} className={syncing ? 'animate-spin' : ''} />
            {syncing ? 'Syncing…' : 'Sync live'}
          </button>
          <button
            type="button"
            onClick={() => {
              if (!members.some((m) => m.id === selectedMemberId)) {
                setSelectedMemberId(members[0]?.id ?? '');
              }
              if (!classes.some((c) => c.id === selectedClassId)) {
                setSelectedClassId(classes[0]?.id ?? '');
              }
              setAddModalOpen(true);
            }}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--accent-strong)',
              color: 'var(--accent-on-strong)',
            }}
          >
            <Plus size={14} /> Add member to class
          </button>
        </div>
      }
    >
      {/* Filters */}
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
            placeholder="Search by member or class…"
            aria-label="Search bookings"
            className="min-h-[42px] w-full rounded-full border pr-4 pl-9 text-sm"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--hairline)',
              color: 'var(--ink)',
            }}
          />
        </div>

        {(['all', 'Booked', 'Attended', 'Waitlist', 'Cancelled', 'No-show'] as const).map(
          (st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className="min-h-[38px] rounded-full border px-3.5 text-xs font-medium"
              style={{
                backgroundColor: statusFilter === st ? '#e07b5a' : 'var(--surface)',
                borderColor: statusFilter === st ? '#e07b5a' : 'var(--hairline)',
                color: statusFilter === st ? '#141311' : 'var(--ink)',
              }}
            >
              {st === 'all' ? 'All' : st}
            </button>
          )
        )}
      </div>

      {/* Table */}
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
                <th className="px-4 py-3.5">Member</th>
                <th className="px-4 py-3.5">Class</th>
                <th className="px-4 py-3.5">Date &amp; Time</th>
                <th className="px-4 py-3.5">Booked At</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-sm" style={{ color: 'var(--muted)' }}>
                    No bookings match this filter.
                  </td>
                </tr>
              ) : (
                pageRows.map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-3 font-medium">
                      {b.memberName}
                      <p className="text-[11px] font-normal" style={{ color: 'var(--muted)' }}>
                        {b.memberEmail}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span className="font-medium">{b.classTitle}</span>
                      <p style={{ color: 'var(--muted)' }}>{b.discipline}</p>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-xs">{b.dateTimeLabel}</td>
                    <td className="px-4 py-3 tabular-nums text-xs" style={{ color: 'var(--muted)' }}>
                      {b.bookedAt}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                        style={{
                          borderColor:
                            b.status === 'Cancelled' || b.status === 'No-show'
                              ? 'var(--danger)'
                              : b.status === 'Waitlist'
                                ? '#e07b5a'
                                : 'var(--hairline)',
                          color:
                            b.status === 'Cancelled' || b.status === 'No-show'
                              ? 'var(--danger)'
                              : b.status === 'Waitlist'
                                ? '#e07b5a'
                                : b.status === 'Attended'
                                  ? 'var(--success)'
                                  : 'var(--ink)',
                        }}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        {b.status === 'Booked' && (
                          <button
                            type="button"
                            onClick={() => {
                              updateBookingStatus(b.id, 'Attended');
                              showToast(`${b.memberName} marked Attended.`, 'success');
                            }}
                            className="inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium hover:border-[#e07b5a]"
                            style={{ borderColor: 'var(--hairline)' }}
                          >
                            <Check size={11} /> Attended
                          </button>
                        )}
                        {b.status === 'Waitlist' && (
                          <button
                            type="button"
                            onClick={() => {
                              updateBookingStatus(b.id, 'Booked');
                              showToast(`Promoted ${b.memberName} from waitlist.`, 'success');
                            }}
                            className="inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium"
                            style={{ borderColor: '#e07b5a', color: '#e07b5a' }}
                          >
                            <UserPlus size={11} /> Promote
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setMoveTargetBookingId(b.id);
                            setMoveClassId(b.classId);
                          }}
                          className="inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium hover:border-[#e07b5a]"
                          style={{ borderColor: 'var(--hairline)' }}
                        >
                          <ArrowRightLeft size={11} /> Move
                        </button>
                        {b.status !== 'Cancelled' && (
                          <button
                            type="button"
                            onClick={() => setCancelId(b.id)}
                            className="inline-flex h-8 items-center rounded-full border px-2.5 text-[11px] font-medium"
                            style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                          >
                            Cancel
                          </button>
                        )}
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
          className="flex items-center justify-between border-t px-4 py-3 text-xs"
          style={{ borderColor: 'var(--hairline)', color: 'var(--muted)' }}
        >
          <span>
            Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of{' '}
            {filtered.length}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="min-h-[34px] rounded-full border px-3 disabled:opacity-40"
              style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            >
              Prev
            </button>
            <span className="tabular-nums self-center">
              {safePage} / {totalPages}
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

      {/* Add Member to Class Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Add member to class"
        >
          <form
            onSubmit={handleAddBooking}
            className="theme-surface w-full max-w-md space-y-4 rounded-[var(--radius-card)] border p-6"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)' }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-xl font-normal">Add member to class</h2>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="Close modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border"
                style={{ borderColor: 'var(--hairline)' }}
              >
                <X size={16} />
              </button>
            </div>

            <div>
              <label className="block text-xs uppercase" style={{ color: 'var(--muted)' }}>Member</label>
              <select
                value={selectedMemberId}
                onChange={(e) => setSelectedMemberId(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border px-3 text-sm"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.planName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase" style={{ color: 'var(--muted)' }}>Scheduled class</label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border px-3 text-sm"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} · {c.dayLabel} {c.timeLabel} ({c.bookedCount}/{c.capacity})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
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
                Confirm booking
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Move Booking Class Modal */}
      {moveTargetBookingId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Move booking to another class"
        >
          <form
            onSubmit={handleMoveConfirm}
            className="theme-surface w-full max-w-md space-y-4 rounded-[var(--radius-card)] border p-6"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)' }}
          >
            <h2 className="font-editorial text-xl font-normal">Move booking to class</h2>
            <select
              value={moveClassId}
              onChange={(e) => setMoveClassId(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border px-3 text-sm"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} · {c.dayLabel} {c.timeLabel} ({c.bookedCount}/{c.capacity})
                </option>
              ))}
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMoveTargetBookingId(null)}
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
                Move class
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelId)}
        title="Cancel this booking?"
        description="This releases the member's mat spot immediately."
        confirmLabel="Cancel booking"
        onCancel={() => setCancelId(null)}
        onConfirm={() => {
          if (cancelId) {
            updateBookingStatus(cancelId, 'Cancelled');
            showToast('Booking cancelled.', 'info');
          }
          setCancelId(null);
        }}
      />
    </AdminLayout>
  );
}
