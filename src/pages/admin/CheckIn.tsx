import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  Bell,
  Check,
  CheckCircle2,
  Clock,
  Search,
  ShieldCheck,
  UserCheck,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { Modal } from '../../components/ui/Modal';
import type { AdminMember, AdminScheduleClass } from '../../lib/adminMockData';
import { useAdminStore } from '../../lib/adminStoreContext';
import {
  canMemberCheckInToClass,
  evaluateCoachAvailability,
  evaluateMemberCheckIn,
  getAvailableSubstituteCoaches,
} from '../../lib/checkInRules';
import { useToast } from '../../lib/toast';

export function AdminCheckInPage() {
  const {
    members,
    coaches,
    classes,
    bookings,
    checkins,
    settings,
    checkInMember,
    toggleRosterCheckIn,
    activateMemberPlan,
    setClassCoachOnDuty,
    assignSubstituteCoach,
    cancelClass,
    notifyBookedMembers,
    moveClassBookingsToAnother,
  } = useAdminStore();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [subModalOpen, setSubModalOpen] = useState(false);
  const [moveModalOpen, setMoveModalOpen] = useState(false);
  const [moveTargetId, setMoveTargetId] = useState('');
  const [pickClassMember, setPickClassMember] = useState<{
    member: AdminMember;
    options: AdminScheduleClass[];
  } | null>(null);

  // Use one shared timestamp snapshot aligned to live state transitions
  const nowMs = Date.now();

  const todayClasses = useMemo(
    () => classes.filter((c) => c.isToday),
    [classes]
  );
  const dropdownClasses = useMemo(
    () => (todayClasses.length > 0 ? todayClasses : classes.slice(0, 10)),
    [todayClasses, classes]
  );

  const [selectedClassId, setSelectedClassId] = useState<string>(
    dropdownClasses[0]?.id ?? ''
  );

  const selectedClass = useMemo(
    () =>
      dropdownClasses.find((c) => c.id === selectedClassId) ??
      dropdownClasses[0] ??
      null,
    [dropdownClasses, selectedClassId]
  );

  const coachEval = useMemo(() => {
    if (!selectedClass) return null;
    return evaluateCoachAvailability(
      selectedClass,
      coaches,
      classes,
      nowMs,
      settings.operatingHours,
      settings.specialHours
    );
  }, [selectedClass, coaches, classes, nowMs, settings.operatingHours, settings.specialHours]);

  const availableSubstitutes = useMemo(() => {
    if (!selectedClass) return [];
    return getAvailableSubstituteCoaches(selectedClass, coaches, classes);
  }, [selectedClass, coaches, classes]);

  const alternativeClasses = useMemo(() => {
    if (!selectedClass) return [];
    return classes.filter(
      (c) =>
        c.id !== selectedClass.id &&
        c.status === 'Scheduled' &&
        c.bookedCount < c.capacity
    );
  }, [classes, selectedClass]);

  const matchedMembers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return members.slice(0, 6);
    return members
      .filter(
        (m) =>
          m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [members, query]);

  const activeRoster = useMemo(
    () =>
      selectedClass
        ? bookings.filter(
            (b) => b.classId === selectedClass.id && b.status !== 'Cancelled'
          )
        : [],
    [bookings, selectedClass]
  );

  const recentClassCheckIns = useMemo(
    () =>
      selectedClass
        ? checkins.filter((chk) => chk.classId === selectedClass.id)
        : [],
    [checkins, selectedClass]
  );

  const handleMemberCheckInClick = (member: AdminMember) => {
    const evalResult = evaluateMemberCheckIn(
      member,
      coaches,
      classes,
      bookings,
      checkins,
      nowMs,
      settings.operatingHours,
      settings.specialHours
    );
    if (!evalResult.allowed) {
      showToast(evalResult.blockedReason ?? 'Check-in not allowed.', 'error');
      return;
    }
    if (evalResult.eligibleClasses.length > 1) {
      setPickClassMember({ member, options: evalResult.eligibleClasses });
      return;
    }
    const targetCls = evalResult.eligibleClasses[0];
    const res = checkInMember(member.id, targetCls.id);
    if (res.ok) {
      showToast(`${member.name} checked in to ${res.classTitle}.`, 'success');
    } else {
      showToast(res.error ?? 'Check-in blocked.', 'error');
    }
  };

  const dotColor =
    coachEval?.tone === 'green'
      ? '#4ade80'
      : coachEval?.tone === 'amber'
        ? '#e07b5a'
        : '#f87171';

  return (
    <AdminLayout
      title="Front-Desk Check-In"
      subtitle="Verify coach availability, check-in time window (-30m to +15m), and active membership status."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Quick Member Lookup */}
        <section
          className="theme-surface rounded-[var(--radius-card)] border p-6 lg:col-span-6"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-editorial text-xl font-normal">Quick Member Lookup</h2>
            <span className="text-[11px]" style={{ color: 'var(--muted)' }}>
              Active membership + open class + available coach required
            </span>
          </div>

          <div className="relative mt-3">
            <Search
              size={16}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2"
              style={{ color: 'var(--muted)' }}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search member by name or email…"
              aria-label="Search member for check-in"
              className="min-h-[46px] w-full rounded-full border pr-4 pl-10 text-sm"
              style={{
                backgroundColor: 'var(--bg)',
                borderColor: 'var(--hairline)',
                color: 'var(--ink)',
              }}
            />
          </div>

          <div className="mt-4 space-y-3">
            {matchedMembers.length === 0 ? (
              <p className="py-6 text-center text-sm" style={{ color: 'var(--muted)' }}>
                No members match “{query}”.
              </p>
            ) : (
              matchedMembers.map((m) => {
                const remaining =
                  m.classesLimit === null
                    ? 'Unlimited remaining'
                    : `${Math.max(0, m.classesLimit - m.classesUsed)} of ${m.classesLimit} left`;
                const evalResult = evaluateMemberCheckIn(
                  m,
                  coaches,
                  classes,
                  bookings,
                  checkins,
                  nowMs,
                  settings.operatingHours,
                  settings.specialHours
                );

                return (
                  <div
                    key={m.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center"
                    style={{
                      backgroundColor: 'var(--surface-elevated)',
                      borderColor: 'var(--hairline)',
                    }}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium">{m.name}</p>
                        <span
                          className="rounded-full border px-2 py-0.5 text-[10px] font-medium"
                          style={{
                            borderColor:
                              m.status === 'Expired' || m.status === 'Not activated'
                                ? 'var(--danger)'
                                : m.status === 'Frozen'
                                  ? 'var(--hairline)'
                                  : 'var(--hairline)',
                            color:
                              m.status === 'Expired' || m.status === 'Not activated'
                                ? 'var(--danger)'
                                : m.status === 'Frozen'
                                  ? 'var(--muted)'
                                  : '#e07b5a',
                          }}
                        >
                          {m.status}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs" style={{ color: 'var(--muted)' }}>
                        {m.planName} · {remaining} · {m.email}
                      </p>

                      {evalResult.allowed ? (
                        <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-medium" style={{ color: '#4ade80' }}>
                          <UserCheck size={12} />
                          Ready: {evalResult.eligibleClasses.map((c) => `${c.title} (${c.timeLabel})`).join(' · ')}
                        </p>
                      ) : (
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <span
                            className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                            style={{
                              borderColor: 'var(--hairline)',
                              color:
                                evalResult.needsActivation || m.status === 'Expired'
                                  ? 'var(--danger)'
                                  : 'var(--muted)',
                            }}
                          >
                            <AlertTriangle size={11} />
                            {evalResult.blockedReason}
                          </span>
                          {evalResult.needsActivation && (
                            <button
                              type="button"
                              onClick={() => {
                                activateMemberPlan(m.id);
                                showToast(`${m.name}'s membership activated.`, 'success');
                              }}
                              className="inline-flex min-h-[26px] items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition-colors"
                              style={{
                                backgroundColor: 'var(--accent-soft)',
                                color: 'var(--accent-ink)',
                              }}
                            >
                              Activate
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={!evalResult.allowed}
                      title={evalResult.tooltip}
                      onClick={() => handleMemberCheckInClick(m)}
                      className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-40"
                      style={{
                        backgroundColor: evalResult.allowed
                          ? 'var(--accent-strong)'
                          : 'var(--surface)',
                        border: evalResult.allowed ? 'none' : '1px solid var(--hairline)',
                        color: evalResult.allowed
                          ? 'var(--accent-on-strong)'
                          : 'var(--muted)',
                      }}
                    >
                      <CheckCircle2 size={16} />
                      {evalResult.blockedReason === 'Already checked in'
                        ? 'Checked in'
                        : 'Check in'}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Right: Today's Class Roster */}
        <section
          className="theme-surface rounded-[var(--radius-card)] border p-6 lg:col-span-6"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-editorial text-xl font-normal">Today&apos;s Class Roster</h2>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                Toggle coach duty status and mat check-ins per reservation.
              </p>
            </div>

            <select
              value={selectedClass?.id ?? ''}
              onChange={(e) => setSelectedClassId(e.target.value)}
              aria-label="Select today class roster"
              className="min-h-[40px] max-w-full rounded-full border px-3.5 text-xs font-medium"
              style={{
                backgroundColor: 'var(--surface-elevated)',
                borderColor: 'var(--hairline)',
                color: 'var(--ink)',
              }}
            >
              {dropdownClasses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.dayLabel} {c.timeLabel} · {c.title}
                  {c.status === 'Cancelled' ? ' (Cancelled)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Coach status bar & Coach On Duty toggle */}
          {selectedClass && coachEval && (
            <div
              className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3"
              style={{
                backgroundColor: 'var(--surface-elevated)',
                borderColor: 'var(--hairline)',
              }}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-medium">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: dotColor }}
                    aria-hidden="true"
                  />
                  <span>{coachEval.coachStatusLine}</span>
                </div>
                <div
                  className="flex flex-wrap items-center gap-2 text-[11px]"
                  style={{ color: 'var(--muted)' }}
                >
                  <span className="inline-flex items-center gap-1">
                    <Clock size={11} />
                    {coachEval.window.isOpen
                      ? 'Check-in window open'
                      : coachEval.window.reason}
                  </span>
                  <span>·</span>
                  <span>{selectedClass.discipline}</span>
                  <span>·</span>
                  <span>{selectedClass.room}</span>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={selectedClass.coachStatus === 'on_duty' && coachEval.isCoachAvailable}
                disabled={!coachEval.canToggleOnDuty}
                title={
                  coachEval.canToggleOnDuty
                    ? 'Toggle whether assigned coach is on duty at the studio'
                    : coachEval.reason ?? 'Assign an active available coach first'
                }
                onClick={() => {
                  const next = selectedClass.coachStatus !== 'on_duty';
                  setClassCoachOnDuty(selectedClass.id, next);
                  showToast(
                    next
                      ? `${coachEval.effectiveCoach?.name ?? 'Coach'} marked on duty — check-in unlocked.`
                      : 'Coach marked not arrived yet — check-in paused.',
                    next ? 'success' : 'info'
                  );
                }}
                className="inline-flex min-h-[36px] items-center gap-2 rounded-full border px-3.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45"
                style={{
                  backgroundColor:
                    selectedClass.coachStatus === 'on_duty' && coachEval.isCoachAvailable
                      ? 'var(--accent-soft)'
                      : 'var(--surface)',
                  borderColor:
                    selectedClass.coachStatus === 'on_duty' && coachEval.isCoachAvailable
                      ? 'var(--accent)'
                      : 'var(--hairline)',
                  color:
                    selectedClass.coachStatus === 'on_duty' && coachEval.isCoachAvailable
                      ? 'var(--accent-ink)'
                      : 'var(--ink)',
                }}
              >
                <ShieldCheck size={14} />
                Coach on duty:{' '}
                <strong>
                  {selectedClass.coachStatus === 'on_duty' && coachEval.isCoachAvailable
                    ? 'ON'
                    : 'OFF'}
                </strong>
              </button>
            </div>
          )}

          {/* Paused / Coach Missing / Cancelled / Window Closed Banner */}
          {selectedClass && coachEval && !coachEval.canCheckIn && (
            <div
              role="status"
              className="mt-3 rounded-2xl border p-4 text-xs"
              style={{
                backgroundColor:
                  coachEval.tone === 'red'
                    ? 'rgba(224, 96, 85, 0.08)'
                    : 'rgba(224, 123, 90, 0.08)',
                borderColor:
                  coachEval.tone === 'red' ? 'var(--danger)' : 'var(--accent)',
              }}
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  size={16}
                  className="mt-0.5 shrink-0"
                  style={{
                    color:
                      coachEval.tone === 'red' ? 'var(--danger)' : 'var(--accent-ink)',
                  }}
                />
                <div className="min-w-0 flex-1 space-y-2.5">
                  <p className="font-medium" style={{ color: 'var(--ink)' }}>
                    {coachEval.pausedBanner}
                  </p>

                  {selectedClass.status === 'Cancelled' ? (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const count = notifyBookedMembers(selectedClass.id);
                          showToast(
                            `Notification published for ${count} booked member(s).`,
                            'info'
                          );
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium"
                        style={{
                          backgroundColor: 'var(--surface)',
                          borderColor: 'var(--hairline)',
                          color: 'var(--ink)',
                        }}
                      >
                        <Bell size={13} />
                        Notify booked members
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMoveTargetId(alternativeClasses[0]?.id ?? '');
                          setMoveModalOpen(true);
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 text-xs font-medium"
                        style={{
                          backgroundColor: 'var(--accent-strong)',
                          color: 'var(--accent-on-strong)',
                        }}
                      >
                        <ArrowRightLeft size={13} />
                        Move members to another class
                      </button>
                    </div>
                  ) : (
                    coachEval.canAssignSubstitute && (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setSubModalOpen(true)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 text-xs font-medium"
                          style={{
                            backgroundColor: 'var(--accent-strong)',
                            color: 'var(--accent-on-strong)',
                          }}
                        >
                          <UserPlus size={13} />
                          Assign substitute coach
                        </button>
                        {!coachEval.isCoachAvailable && (
                          <button
                            type="button"
                            onClick={() => {
                              cancelClass(selectedClass.id);
                              showToast(
                                `${selectedClass.title} cancelled due to no coach.`,
                                'info'
                              );
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium"
                            style={{
                              backgroundColor: 'var(--surface)',
                              borderColor: 'var(--hairline)',
                              color: 'var(--danger)',
                            }}
                          >
                            <XCircle size={13} />
                            Cancel class (no coach)
                          </button>
                        )}
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Roster Member Rows */}
          <div className="mt-4 divide-y" style={{ borderColor: 'var(--hairline)' }}>
            {activeRoster.length === 0 ? (
              <p className="py-8 text-center text-sm" style={{ color: 'var(--muted)' }}>
                No active reservations for this class slot.
              </p>
            ) : (
              activeRoster.map((b) => {
                const attended = b.status === 'Attended';
                const memberObj = members.find((m) => m.id === b.memberId);
                const rowCheck =
                  selectedClass && memberObj
                    ? attended
                      ? {
                          allowed: Boolean(coachEval?.canCheckIn),
                          reason: coachEval?.canCheckIn ? null : coachEval?.reason ?? null,
                        }
                      : canMemberCheckInToClass(
                          memberObj,
                          selectedClass,
                          coaches,
                          classes,
                          bookings,
                          checkins,
                          nowMs
                        )
                    : { allowed: false, reason: 'Unavailable' };

                const btnDisabled = !coachEval?.canCheckIn || (!attended && !rowCheck.allowed);
                const btnReason = !coachEval?.canCheckIn
                  ? coachEval?.pausedBanner || coachEval?.reason || 'No coach available for this class'
                  : rowCheck.reason || '';

                return (
                  <div
                    key={b.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-medium">{b.memberName}</p>
                        {memberObj && memberObj.status !== 'Active' && (
                          <span
                            className="rounded-full border px-2 py-0.5 text-[10px] font-medium"
                            style={{
                              borderColor: 'var(--hairline)',
                              color:
                                memberObj.status === 'Not activated' ||
                                memberObj.status === 'Expired'
                                  ? 'var(--danger)'
                                  : 'var(--muted)',
                            }}
                          >
                            {memberObj.status}
                          </span>
                        )}
                      </div>
                      <p className="text-xs" style={{ color: 'var(--muted)' }}>
                        {b.memberEmail} · {b.status}
                        {!attended && !rowCheck.allowed && coachEval?.canCheckIn && rowCheck.reason
                          ? ` · Blocked: ${rowCheck.reason}`
                          : ''}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={btnDisabled}
                      aria-pressed={attended}
                      title={btnReason || (attended ? 'Undo check-in' : 'Mark member present')}
                      onClick={() => {
                        const res = toggleRosterCheckIn(b.id);
                        if (!res.ok) {
                          showToast(res.error ?? 'Check-in blocked.', 'error');
                        } else {
                          showToast(
                            `${b.memberName}: ${attended ? 'Booked' : 'Attended'}`,
                            attended ? 'info' : 'success'
                          );
                        }
                      }}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40"
                      style={{
                        backgroundColor: attended ? '#e07b5a' : 'transparent',
                        borderColor: attended ? '#e07b5a' : 'var(--hairline)',
                        color: attended ? '#141311' : 'var(--ink)',
                      }}
                    >
                      <Check size={14} />
                      {attended ? 'Checked in' : 'Mark present'}
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {recentClassCheckIns.length > 0 && (
            <div
              className="mt-4 border-t pt-3 text-[11px]"
              style={{ borderColor: 'var(--hairline)', color: 'var(--muted)' }}
            >
              Recorded check-ins for this session: <strong style={{ color: 'var(--ink)' }}>{recentClassCheckIns.length}</strong> (verified with coach{' '}
              {coaches.find((c) => c.id === recentClassCheckIns[0].coachId)?.name ?? 'on duty'}).
            </div>
          )}
        </section>
      </div>

      {/* Modal: Assign Substitute Coach */}
      <Modal
        open={subModalOpen}
        onClose={() => setSubModalOpen(false)}
        title="Assign substitute coach"
      >
        {selectedClass && (
          <div className="space-y-3">
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              Coaches free at {selectedClass.dayLabel} {selectedClass.timeLabel} and qualified for{' '}
              {selectedClass.discipline}.
            </p>
            {availableSubstitutes.length === 0 ? (
              <div className="space-y-3 text-sm" style={{ color: 'var(--muted)' }}>
                <p>
                  No qualified coaches are free at this exact time slot. You can cancel the class and notify or move booked members.
                </p>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSubModalOpen(false)}
                    className="rounded-full border px-4 py-2 text-xs"
                    style={{ borderColor: 'var(--hairline)' }}
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      cancelClass(selectedClass.id);
                      setSubModalOpen(false);
                      showToast(`${selectedClass.title} cancelled due to no coach.`, 'info');
                    }}
                    className="rounded-full px-4 py-2 text-xs font-medium"
                    style={{ backgroundColor: 'var(--danger)', color: '#fff' }}
                  >
                    Cancel class (no coach)
                  </button>
                </div>
              </div>
            ) : (
              availableSubstitutes.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border p-3.5"
                  style={{
                    backgroundColor: 'var(--surface-elevated)',
                    borderColor: 'var(--hairline)',
                  }}
                >
                  <div>
                    <p className="text-sm font-medium">{c.name}</p>
                    <p className="text-xs" style={{ color: 'var(--muted)' }}>
                      {c.disciplines.join(', ')} · Available {c.availability.join(', ')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const res = assignSubstituteCoach(selectedClass.id, c.id);
                      if (res.ok) {
                        showToast(
                          `Substitute ${c.name} assigned & marked on duty — check-in unlocked.`,
                          'success'
                        );
                        setSubModalOpen(false);
                      } else {
                        showToast(res.error ?? 'Could not assign coach.', 'error');
                      }
                    }}
                    className="min-h-[38px] rounded-full px-4 text-xs font-medium"
                    style={{
                      backgroundColor: 'var(--accent-strong)',
                      color: 'var(--accent-on-strong)',
                    }}
                  >
                    Assign &amp; unlock
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </Modal>

      {/* Modal: Move Members from Cancelled Class */}
      <Modal
        open={moveModalOpen}
        onClose={() => setMoveModalOpen(false)}
        title="Move booked members"
      >
        {selectedClass && (
          <div className="space-y-4">
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              Transfer active reservations from {selectedClass.title} to another scheduled slot.
            </p>
            <select
              value={moveTargetId}
              onChange={(e) => setMoveTargetId(e.target.value)}
              aria-label="Destination class"
              className="min-h-[42px] w-full rounded-xl border px-3 text-sm"
              style={{
                backgroundColor: 'var(--bg)',
                borderColor: 'var(--hairline)',
                color: 'var(--ink)',
              }}
            >
              {alternativeClasses.map((alt) => (
                <option key={alt.id} value={alt.id}>
                  {alt.dayLabel} {alt.timeLabel} · {alt.title} ({alt.bookedCount}/{alt.capacity})
                </option>
              ))}
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMoveModalOpen(false)}
                className="min-h-[40px] rounded-full border px-4 text-xs"
                style={{ borderColor: 'var(--hairline)' }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!moveTargetId}
                onClick={() => {
                  const moved = moveClassBookingsToAnother(selectedClass.id, moveTargetId);
                  showToast(`Moved ${moved} member reservation(s).`, 'success');
                  setMoveModalOpen(false);
                }}
                className="min-h-[40px] rounded-full px-4 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--accent-strong)',
                  color: 'var(--accent-on-strong)',
                }}
              >
                Move members
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal: Multiple Open Bookings Selection */}
      <Modal
        open={Boolean(pickClassMember)}
        onClose={() => setPickClassMember(null)}
        title="Choose class for check-in"
      >
        {pickClassMember && (
          <div className="space-y-3">
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              {pickClassMember.member.name} has multiple open bookings right now:
            </p>
            {pickClassMember.options.map((cls) => (
              <button
                key={cls.id}
                type="button"
                onClick={() => {
                  const res = checkInMember(pickClassMember.member.id, cls.id);
                  if (res.ok) {
                    showToast(
                      `${pickClassMember.member.name} checked in to ${res.classTitle}.`,
                      'success'
                    );
                  } else {
                    showToast(res.error ?? 'Check-in blocked.', 'error');
                  }
                  setPickClassMember(null);
                }}
                className="flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition-colors hover:border-[var(--accent)]"
                style={{
                  backgroundColor: 'var(--surface-elevated)',
                  borderColor: 'var(--hairline)',
                }}
              >
                <div>
                  <p className="text-sm font-medium">{cls.title}</p>
                  <p className="text-xs" style={{ color: 'var(--muted)' }}>
                    {cls.dayLabel} {cls.timeLabel} · Coach {cls.coachName} · {cls.room}
                  </p>
                </div>
                <span
                  className="rounded-full px-3 py-1 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--accent-strong)',
                    color: 'var(--accent-on-strong)',
                  }}
                >
                  Check in
                </span>
              </button>
            ))}
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
}
