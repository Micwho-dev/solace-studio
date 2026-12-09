import type {
  AdminBooking,
  AdminCheckInRecord,
  AdminCoach,
  AdminMember,
  AdminScheduleClass,
} from './adminMockData';

import {
  formatMinutes12h,
  getEffectiveHoursForDate,
  getManilaNowParts,
  isStudioOpenNow,
  SITE,
  type SpecialHoursEntry,
  type StudioHoursConfig,
} from './siteConfig';

const WINDOW_BEFORE_MINS = 30; // 30 minutes before start
const WINDOW_AFTER_MINS = 15; // 15 minutes after start

export type CoachStatusTone = 'green' | 'amber' | 'red';

export interface CheckInWindowEvaluation {
  isOpen: boolean;
  state: 'open' | 'not_open_yet' | 'closed' | 'cancelled' | 'studio_closed';
  opensAtLabel: string;
  reason: string | null;
}

export interface CoachAvailabilityEvaluation {
  effectiveCoachId: string;
  effectiveCoach: AdminCoach | null;
  coachStatusLine: string;
  tone: CoachStatusTone;
  isCoachAvailable: boolean;
  canCheckIn: boolean;
  canToggleOnDuty: boolean;
  canAssignSubstitute: boolean;
  window: CheckInWindowEvaluation;
  pausedBanner: string | null;
  reason: string | null;
}

export interface MemberCheckInEvaluation {
  allowed: boolean;
  eligibleClasses: AdminScheduleClass[];
  blockedReason: string | null;
  tooltip: string;
  needsActivation: boolean;
}

export function getEffectiveCoachId(cls: AdminScheduleClass): string {
  return (cls.substituteCoachId || cls.coachId || '').trim();
}

export function isWithinCheckInWindow(
  cls: AdminScheduleClass,
  nowMs: number = Date.now(),
  hours: StudioHoursConfig = SITE.hours,
  specialDays: SpecialHoursEntry[] = []
): CheckInWindowEvaluation {
  if (cls.status === 'Cancelled') {
    return {
      isOpen: false,
      state: 'cancelled',
      opensAtLabel: '—',
      reason: 'Class cancelled',
    };
  }

  const studioStatus = isStudioOpenNow(hours, specialDays, nowMs);
  if (!studioStatus.isOpen) {
    return {
      isOpen: false,
      state: 'studio_closed',
      opensAtLabel: studioStatus.opensAt12h,
      reason: `Studio closed. Opens at ${studioStatus.opensAt12h}`,
    };
  }

  const startMs = Date.parse(cls.startTime);
  if (!Number.isFinite(startMs)) {
    return {
      isOpen: false,
      state: 'closed',
      opensAtLabel: cls.timeLabel,
      reason: 'Check-in closed',
    };
  }

  const effHours = getEffectiveHoursForDate(cls.classDate, hours, specialDays);
  const startManila = getManilaNowParts(startMs);
  // Check-in window starts 30m before class start, NEVER before studio open time (e.g. 5:00 AM class opens at 5:00 AM)
  const effectiveOpenMins = Math.max(effHours.openMins, startManila.minutesOfDay - WINDOW_BEFORE_MINS);
  const effectiveCloseMins = Math.min(effHours.closeMins, startManila.minutesOfDay + WINDOW_AFTER_MINS);
  const opensAtLabel = formatMinutes12h(effectiveOpenMins);

  const opensOffsetMs = (startManila.minutesOfDay - effectiveOpenMins) * 60_000;
  const closesOffsetMs = (effectiveCloseMins - startManila.minutesOfDay) * 60_000;
  const opensMs = startMs - Math.max(0, opensOffsetMs);
  const closesMs = startMs + Math.max(0, closesOffsetMs);

  if (nowMs < opensMs) {
    return {
      isOpen: false,
      state: 'not_open_yet',
      opensAtLabel,
      reason: `Check-in opens at ${opensAtLabel}`,
    };
  }

  if (nowMs > closesMs) {
    return {
      isOpen: false,
      state: 'closed',
      opensAtLabel,
      reason: 'Check-in closed',
    };
  }

  return {
    isOpen: true,
    state: 'open',
    opensAtLabel,
    reason: null,
  };
}

export function doClassTimesOverlap(
  a: Pick<AdminScheduleClass, 'startTime' | 'endTime'>,
  b: Pick<AdminScheduleClass, 'startTime' | 'endTime'>
): boolean {
  const aStart = Date.parse(a.startTime);
  const aEnd = Date.parse(a.endTime);
  const bStart = Date.parse(b.startTime);
  const bEnd = Date.parse(b.endTime);
  if (!Number.isFinite(aStart) || !Number.isFinite(aEnd) || !Number.isFinite(bStart) || !Number.isFinite(bEnd)) {
    return false;
  }
  return aStart < bEnd && bStart < aEnd;
}

export function hasOverlappingCoachAssignment(
  cls: AdminScheduleClass,
  coachId: string,
  allClasses: AdminScheduleClass[]
): boolean {
  if (!coachId) return false;
  return allClasses.some((other) => {
    if (other.id === cls.id) return false;
    if (other.status === 'Cancelled') return false;
    if (getEffectiveCoachId(other) !== coachId) return false;
    return doClassTimesOverlap(cls, other);
  });
}

export function getAvailableSubstituteCoaches(
  cls: AdminScheduleClass,
  coaches: AdminCoach[],
  allClasses: AdminScheduleClass[]
): AdminCoach[] {
  const currentCoachId = getEffectiveCoachId(cls);
  return coaches.filter((c) => {
    if (c.id === currentCoachId) return false;
    if (!c.isActive || !c.active) return false;
    if (c.onLeaveDates.includes(cls.classDate)) return false;
    const handlesDiscipline =
      c.disciplines.includes(cls.discipline) || c.discipline === cls.discipline;
    if (!handlesDiscipline) return false;
    if (hasOverlappingCoachAssignment(cls, c.id, allClasses)) return false;
    return true;
  });
}

export function evaluateCoachAvailability(
  cls: AdminScheduleClass,
  coaches: AdminCoach[],
  allClasses: AdminScheduleClass[],
  nowMs: number = Date.now(),
  hours: StudioHoursConfig = SITE.hours,
  specialDays: SpecialHoursEntry[] = []
): CoachAvailabilityEvaluation {
  const effectiveCoachId = getEffectiveCoachId(cls);
  const coach = coaches.find((c) => c.id === effectiveCoachId) ?? null;
  const windowEval = isWithinCheckInWindow(cls, nowMs, hours, specialDays);

  if (windowEval.state === 'studio_closed') {
    return {
      effectiveCoachId,
      effectiveCoach: coach,
      coachStatusLine: coach ? `Coach ${coach.name} · Off shift` : 'No coach assigned',
      tone: 'red',
      isCoachAvailable: false,
      canCheckIn: false,
      canToggleOnDuty: false,
      canAssignSubstitute: false,
      window: windowEval,
      pausedBanner: windowEval.reason,
      reason: windowEval.reason,
    };
  }

  // Rule 1: Coach assigned check
  if (!effectiveCoachId) {
    return {
      effectiveCoachId: '',
      effectiveCoach: null,
      coachStatusLine: 'No coach assigned',
      tone: 'red',
      isCoachAvailable: false,
      canCheckIn: false,
      canToggleOnDuty: false,
      canAssignSubstitute: cls.status !== 'Cancelled',
      window: windowEval,
      pausedBanner:
        cls.status === 'Cancelled'
          ? 'Class cancelled due to no available coach.'
          : 'Check-in paused: no coach available for this class',
      reason: 'No coach assigned',
    };
  }

  // Rule 2: Coach active & not on leave / unavailable
  const isCoachDeactivated = !coach || !coach.isActive || !coach.active;
  const isOnLeaveToday = Boolean(coach?.onLeaveDates.includes(cls.classDate));
  if (isCoachDeactivated || isOnLeaveToday || cls.coachStatus === 'unavailable') {
    const label = isCoachDeactivated
      ? 'Coach unavailable (inactive)'
      : 'Coach unavailable (on leave)';
    return {
      effectiveCoachId,
      effectiveCoach: coach,
      coachStatusLine: label,
      tone: 'red',
      isCoachAvailable: false,
      canCheckIn: false,
      canToggleOnDuty: false,
      canAssignSubstitute: cls.status !== 'Cancelled',
      window: windowEval,
      pausedBanner:
        cls.status === 'Cancelled'
          ? 'Class cancelled due to no available coach.'
          : 'Check-in paused: no coach available for this class',
      reason: label,
    };
  }

  // Rule 3: Double-booked check
  if (hasOverlappingCoachAssignment(cls, effectiveCoachId, allClasses)) {
    return {
      effectiveCoachId,
      effectiveCoach: coach,
      coachStatusLine: `Coach ${coach.name} · Double-booked in another slot`,
      tone: 'red',
      isCoachAvailable: false,
      canCheckIn: false,
      canToggleOnDuty: false,
      canAssignSubstitute: cls.status !== 'Cancelled',
      window: windowEval,
      pausedBanner: 'Check-in paused: assigned coach is double-booked at this time.',
      reason: 'No coach available for this class',
    };
  }

  // Rule 4: Coach on duty vs not arrived
  const withinShiftDay =
    coach.availability.length === 0 || coach.availability.includes(cls.dayLabel);
  if (cls.coachStatus === 'not_arrived' || (!withinShiftDay && cls.coachStatus !== 'on_duty')) {
    return {
      effectiveCoachId,
      effectiveCoach: coach,
      coachStatusLine: `Coach ${coach.name} · Coach not checked in`,
      tone: 'amber',
      isCoachAvailable: false,
      canCheckIn: false,
      canToggleOnDuty: cls.status !== 'Cancelled',
      canAssignSubstitute: cls.status !== 'Cancelled',
      window: windowEval,
      pausedBanner: 'Check-in paused: no coach available for this class',
      reason: 'Coach not checked in',
    };
  }

  // Coach is available & on duty! Now enforce Rule 5 (not cancelled + within window)
  const coachAvailableLine = `Coach ${coach.name} · On duty`;
  if (!windowEval.isOpen) {
    return {
      effectiveCoachId,
      effectiveCoach: coach,
      coachStatusLine: coachAvailableLine,
      tone: cls.status === 'Cancelled' ? 'red' : 'green',
      isCoachAvailable: cls.status !== 'Cancelled',
      canCheckIn: false,
      canToggleOnDuty: cls.status !== 'Cancelled',
      canAssignSubstitute: false,
      window: windowEval,
      pausedBanner:
        cls.status === 'Cancelled'
          ? 'Class cancelled due to no available coach.'
          : windowEval.reason,
      reason: windowEval.reason,
    };
  }

  return {
    effectiveCoachId,
    effectiveCoach: coach,
    coachStatusLine: coachAvailableLine,
    tone: 'green',
    isCoachAvailable: true,
    canCheckIn: true,
    canToggleOnDuty: true,
    canAssignSubstitute: true,
    window: windowEval,
    pausedBanner: null,
    reason: null,
  };
}

export function hasCheckedInToClass(
  memberId: string,
  classId: string,
  bookings: AdminBooking[],
  checkins: AdminCheckInRecord[]
): boolean {
  if (checkins.some((c) => c.memberId === memberId && c.classId === classId)) {
    return true;
  }
  return bookings.some(
    (b) => b.memberId === memberId && b.classId === classId && b.status === 'Attended'
  );
}

export function canMemberCheckInToClass(
  member: AdminMember,
  cls: AdminScheduleClass,
  coaches: AdminCoach[],
  allClasses: AdminScheduleClass[],
  bookings: AdminBooking[],
  checkins: AdminCheckInRecord[],
  nowMs: number = Date.now()
): { allowed: boolean; reason: string | null } {
  if (member.status === 'Frozen') {
    return { allowed: false, reason: 'Frozen membership' };
  }
  if (member.status === 'Not activated') {
    return { allowed: false, reason: 'Membership not activated' };
  }
  if (member.status === 'Expired') {
    return { allowed: false, reason: 'Expired membership' };
  }
  if (member.classesLimit !== null && member.classesUsed >= member.classesLimit) {
    return { allowed: false, reason: 'No classes left' };
  }
  if (hasCheckedInToClass(member.id, cls.id, bookings, checkins)) {
    return { allowed: false, reason: 'Already checked in' };
  }

  const coachAvail = evaluateCoachAvailability(cls, coaches, allClasses, nowMs);
  if (!coachAvail.window.isOpen) {
    return {
      allowed: false,
      reason: coachAvail.window.reason || 'No booking for an open class',
    };
  }
  if (!coachAvail.isCoachAvailable) {
    return { allowed: false, reason: 'No coach available for this class' };
  }

  const hasBooked = bookings.some(
    (b) => b.memberId === member.id && b.classId === cls.id && b.status === 'Booked'
  );
  if (!hasBooked) {
    return { allowed: false, reason: 'No booking for an open class' };
  }

  return { allowed: true, reason: null };
}

/**
 * Pure check-in eligibility rule used by Quick Member Lookup and Store enforcement.
 */
export function evaluateMemberCheckIn(
  member: AdminMember,
  coaches: AdminCoach[],
  allClasses: AdminScheduleClass[],
  bookings: AdminBooking[],
  checkins: AdminCheckInRecord[],
  nowMs: number = Date.now(),
  hours: StudioHoursConfig = SITE.hours,
  specialDays: SpecialHoursEntry[] = []
): MemberCheckInEvaluation {
  const studioStatus = isStudioOpenNow(hours, specialDays, nowMs);
  if (!studioStatus.isOpen) {
    const closedMsg = `Studio closed. Opens at ${studioStatus.opensAt12h}`;
    return {
      allowed: false,
      eligibleClasses: [],
      blockedReason: closedMsg,
      tooltip: closedMsg,
      needsActivation: false,
    };
  }
  if (member.status === 'Frozen') {
    return {
      allowed: false,
      eligibleClasses: [],
      blockedReason: 'Frozen membership',
      tooltip: 'Unfreeze this membership in Members before checking in.',
      needsActivation: false,
    };
  }
  if (member.status === 'Not activated') {
    return {
      allowed: false,
      eligibleClasses: [],
      blockedReason: 'Membership not activated',
      tooltip: 'Activate membership first before checking in.',
      needsActivation: true,
    };
  }
  if (member.status === 'Expired') {
    return {
      allowed: false,
      eligibleClasses: [],
      blockedReason: 'Expired membership',
      tooltip: 'Membership has expired; extend or renew first.',
      needsActivation: false,
    };
  }
  if (member.classesLimit !== null && member.classesUsed >= member.classesLimit) {
    return {
      allowed: false,
      eligibleClasses: [],
      blockedReason: 'No classes left',
      tooltip: 'Member has used all classes on their current plan.',
      needsActivation: false,
    };
  }

  const memberBookings = bookings.filter(
    (b) => b.memberId === member.id && b.status !== 'Cancelled' && b.status !== 'No-show'
  );

  const openWindowBookings = memberBookings
    .map((b) => {
      const cls = allClasses.find((c) => c.id === b.classId);
      if (!cls) return null;
      const coachEval = evaluateCoachAvailability(cls, coaches, allClasses, nowMs);
      return { booking: b, cls, coachEval };
    })
    .filter(
      (x): x is NonNullable<typeof x> =>
        x !== null && x.coachEval.window.isOpen
    );

  // Open-window classes where the member has a Booked reservation AND coach is available
  const readyClasses = openWindowBookings
    .filter(
      (item) =>
        item.booking.status === 'Booked' &&
        item.coachEval.canCheckIn &&
        !hasCheckedInToClass(member.id, item.cls.id, bookings, checkins)
    )
    .map((item) => item.cls);

  if (readyClasses.length > 0) {
    return {
      allowed: true,
      eligibleClasses: readyClasses,
      blockedReason: null,
      tooltip: `Ready to check in to ${readyClasses[0].title}`,
      needsActivation: false,
    };
  }

  // If member has an Attended / checked-in booking in an open class right now
  const alreadyCheckedInOpen = openWindowBookings.some(
    (item) =>
      item.booking.status === 'Attended' ||
      hasCheckedInToClass(member.id, item.cls.id, bookings, checkins)
  );
  if (alreadyCheckedInOpen) {
    return {
      allowed: false,
      eligibleClasses: [],
      blockedReason: 'Already checked in',
      tooltip: 'Member is already checked in to today’s open session.',
      needsActivation: false,
    };
  }

  // If member has a Booked reservation in an open window, but coach is unavailable
  const blockedByCoach = openWindowBookings.some(
    (item) => item.booking.status === 'Booked' && !item.coachEval.isCoachAvailable
  );
  if (blockedByCoach) {
    return {
      allowed: false,
      eligibleClasses: [],
      blockedReason: 'No coach available for this class',
      tooltip: 'Check-in paused until an available coach is assigned and on duty.',
      needsActivation: false,
    };
  }

  // Otherwise member has no booking inside an open check-in window
  return {
    allowed: false,
    eligibleClasses: [],
    blockedReason: 'No booking for an open class',
    tooltip: 'No active reservation inside a currently open check-in window (30m before to 15m after start).',
    needsActivation: false,
  };
}
