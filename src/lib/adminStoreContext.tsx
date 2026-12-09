import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  INITIAL_ADMIN_ANNOUNCEMENTS,
  INITIAL_ADMIN_BOOKINGS,
  INITIAL_ADMIN_CHECKINS,
  INITIAL_ADMIN_CLASSES,
  INITIAL_ADMIN_COACHES,
  INITIAL_ADMIN_MEMBERS,
  INITIAL_ADMIN_PAYMENTS,
  INITIAL_ADMIN_PLANS,
  INITIAL_STUDIO_SETTINGS,
  type AdminAnnouncement,
  type AdminBooking,
  type AdminBookingStatus,
  type AdminCheckInRecord,
  type AdminCoach,
  type AdminMember,
  type AdminPayment,
  type AdminPlan,
  type AdminScheduleClass,
  type StudioSettings,
} from './adminMockData';
import {
  canMemberCheckInToClass,
  evaluateCoachAvailability,
  evaluateMemberCheckIn,
  getAvailableSubstituteCoaches,
  getEffectiveCoachId,
} from './checkInRules';
import { SITE } from './siteConfig';

export interface CheckInActionResult {
  ok: boolean;
  error?: string;
  classTitle?: string;
}

interface AdminStoreContextValue {
  members: AdminMember[];
  plans: AdminPlan[];
  coaches: AdminCoach[];
  classes: AdminScheduleClass[];
  bookings: AdminBooking[];
  checkins: AdminCheckInRecord[];
  payments: AdminPayment[];
  announcements: AdminAnnouncement[];
  settings: StudioSettings;
  addMember: (m: Omit<AdminMember, 'id'>) => void;
  updateMember: (id: string, patch: Partial<AdminMember>) => void;
  toggleFreezeMember: (id: string) => void;
  extendMemberPlan: (id: string, days?: number) => void;
  cancelMemberPlan: (id: string) => void;
  activateMemberPlan: (id: string) => void;
  addMemberNote: (id: string, note: string) => void;
  savePlan: (plan: AdminPlan) => void;
  duplicatePlan: (id: string) => void;
  archivePlan: (id: string) => void;
  saveCoach: (coach: AdminCoach) => void;
  toggleCoachActive: (id: string) => void;
  saveClass: (cls: AdminScheduleClass) => void;
  duplicateClass: (id: string) => void;
  cancelClass: (id: string) => void;
  setClassCoachOnDuty: (classId: string, onDuty: boolean) => void;
  assignSubstituteCoach: (classId: string, substituteCoachId: string) => CheckInActionResult;
  notifyBookedMembers: (classId: string) => number;
  moveClassBookingsToAnother: (sourceClassId: string, targetClassId: string) => number;
  updateBookingStatus: (id: string, status: AdminBookingStatus) => void;
  toggleRosterCheckIn: (bookingId: string) => CheckInActionResult;
  moveBookingClass: (bookingId: string, newClassId: string) => void;
  addMemberToClass: (memberId: string, classId: string, forceWaitlist?: boolean) => void;
  checkInMember: (memberId: string, classId?: string) => CheckInActionResult;
  refundPayment: (paymentId: string) => void;
  saveAnnouncement: (ann: AdminAnnouncement) => void;
  deleteAnnouncement: (id: string) => void;
  updateSettings: (next: StudioSettings) => void;
}

const AdminStoreContext = createContext<AdminStoreContextValue | undefined>(undefined);

export function AdminStoreProvider({ children }: { children: ReactNode }) {
  const [members, setMembers] = useState<AdminMember[]>(INITIAL_ADMIN_MEMBERS);
  const [plans, setPlans] = useState<AdminPlan[]>(INITIAL_ADMIN_PLANS);
  const [coaches, setCoaches] = useState<AdminCoach[]>(INITIAL_ADMIN_COACHES);
  const [classes, setClasses] = useState<AdminScheduleClass[]>(INITIAL_ADMIN_CLASSES);
  const [bookings, setBookings] = useState<AdminBooking[]>(INITIAL_ADMIN_BOOKINGS);
  const [checkins, setCheckins] = useState<AdminCheckInRecord[]>(INITIAL_ADMIN_CHECKINS);
  const [payments, setPayments] = useState<AdminPayment[]>(INITIAL_ADMIN_PAYMENTS);
  const [announcements, setAnnouncements] = useState<AdminAnnouncement[]>(
    INITIAL_ADMIN_ANNOUNCEMENTS
  );
  const [settings, setSettings] = useState<StudioSettings>(INITIAL_STUDIO_SETTINGS);

  const addMember = useCallback((m: Omit<AdminMember, 'id'>) => {
    setMembers((prev) => [
      { ...m, id: `mem-${String(prev.length + 1).padStart(2, '0')}-${Date.now() % 1000}` },
      ...prev,
    ]);
  }, []);

  const updateMember = useCallback((id: string, patch: Partial<AdminMember>) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  }, []);

  const toggleFreezeMember = useCallback((id: string) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, status: m.status === 'Frozen' ? 'Active' : 'Frozen' } : m
      )
    );
  }, []);

  const extendMemberPlan = useCallback((id: string, days = 30) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const base = Date.parse(m.expiresOn) || Date.now();
        const nextDate = new Date(base + days * 86400000).toISOString().slice(0, 10);
        return { ...m, status: 'Active', expiresOn: nextDate };
      })
    );
  }, []);

  const cancelMemberPlan = useCallback((id: string) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status: 'Expired' } : m))
    );
  }, []);

  const activateMemberPlan = useCallback((id: string) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              status: 'Active',
              lastVisit: new Date().toISOString().slice(0, 10),
            }
          : m
      )
    );
    setPayments((prev) =>
      prev.map((p) => (p.memberId === id && p.status === 'Pending' ? { ...p, status: 'Paid' } : p))
    );
  }, []);

  const addMemberNote = useCallback((id: string, note: string) => {
    const clean = note.trim();
    if (!clean) return;
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, notes: [clean, ...m.notes] } : m))
    );
  }, []);

  const savePlan = useCallback((plan: AdminPlan) => {
    setPlans((prev) => {
      const exists = prev.some((p) => p.id === plan.id);
      return exists
        ? prev.map((p) => (p.id === plan.id ? plan : p)).sort((a, b) => a.sortOrder - b.sortOrder)
        : [...prev, plan].sort((a, b) => a.sortOrder - b.sortOrder);
    });
  }, []);

  const duplicatePlan = useCallback((id: string) => {
    setPlans((prev) => {
      const target = prev.find((p) => p.id === id);
      if (!target) return prev;
      return [
        ...prev,
        {
          ...target,
          id: `plan-${Date.now()}`,
          name: `${target.name} (Copy)`,
          isActive: false,
          sortOrder: prev.length + 1,
        },
      ];
    });
  }, []);

  const archivePlan = useCallback((id: string) => {
    setPlans((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isActive: false, isArchived: true } : p))
    );
  }, []);

  const saveCoach = useCallback((coach: AdminCoach) => {
    setCoaches((prev) => {
      const exists = prev.some((c) => c.id === coach.id);
      return exists ? prev.map((c) => (c.id === coach.id ? coach : c)) : [...prev, coach];
    });
  }, []);

  const toggleCoachActive = useCallback((id: string) => {
    setCoaches((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, isActive: !c.isActive, active: !c.isActive } : c
      )
    );
  }, []);

  const saveClass = useCallback((cls: AdminScheduleClass) => {
    setClasses((prev) => {
      const exists = prev.some((c) => c.id === cls.id);
      return exists ? prev.map((c) => (c.id === cls.id ? cls : c)) : [cls, ...prev];
    });
  }, []);

  const duplicateClass = useCallback((id: string) => {
    setClasses((prev) => {
      const found = prev.find((c) => c.id === id);
      if (!found) return prev;
      return [
        {
          ...found,
          id: `cls-dup-${Date.now() % 10000}`,
          bookedCount: 0,
          waitlistCount: 0,
        },
        ...prev,
      ];
    });
  }, []);

  const cancelClass = useCallback((id: string) => {
    setClasses((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: 'Cancelled' } : c))
    );
  }, []);

  const setClassCoachOnDuty = useCallback(
    (classId: string, onDuty: boolean) => {
      setClasses((prev) =>
        prev.map((c) => {
          if (c.id !== classId) return c;
          const effId = getEffectiveCoachId(c);
          const coach = coaches.find((ch) => ch.id === effId);
          if (!effId || !coach || !coach.isActive || coach.onLeaveDates.includes(c.classDate)) {
            return c;
          }
          return { ...c, coachStatus: onDuty ? 'on_duty' : 'not_arrived' };
        })
      );
    },
    [coaches]
  );

  const assignSubstituteCoach = useCallback(
    (classId: string, substituteCoachId: string): CheckInActionResult => {
      const targetClass = classes.find((c) => c.id === classId);
      if (!targetClass) return { ok: false, error: 'Class not found.' };
      const available = getAvailableSubstituteCoaches(targetClass, coaches, classes);
      const subCoach = available.find((c) => c.id === substituteCoachId);
      if (!subCoach) {
        return {
          ok: false,
          error: 'Selected coach is unavailable, unqualified, or double-booked.',
        };
      }
      setClasses((prev) =>
        prev.map((c) =>
          c.id === classId
            ? {
                ...c,
                substituteCoachId: subCoach.id,
                coachName: subCoach.name,
                coachStatus: 'on_duty',
              }
            : c
        )
      );
      return { ok: true, classTitle: targetClass.title };
    },
    [classes, coaches]
  );

  const notifyBookedMembers = useCallback(
    (classId: string): number => {
      const cls = classes.find((c) => c.id === classId);
      const affected = bookings.filter(
        (b) => b.classId === classId && b.status !== 'Cancelled'
      );
      if (!cls) return 0;
      const notice: AdminAnnouncement = {
        id: `ann-cancel-${Date.now() % 100000}`,
        title: `Class Update: ${cls.title} (${cls.dayLabel} ${cls.timeLabel})`,
        body: `Notice sent to ${affected.length} booked member(s) regarding ${cls.title} cancellation due to coach availability.`,
        audience: cls.discipline,
        status: 'Published',
        publishAt: new Date().toISOString().slice(0, 10),
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setAnnouncements((prev) => [notice, ...prev]);
      return affected.length;
    },
    [classes, bookings]
  );

  const moveClassBookingsToAnother = useCallback(
    (sourceClassId: string, targetClassId: string): number => {
      const target = classes.find((c) => c.id === targetClassId && c.status === 'Scheduled');
      if (!target) return 0;
      let moved = 0;
      setBookings((prev) =>
        prev.map((b) => {
          if (b.classId === sourceClassId && b.status !== 'Cancelled') {
            moved += 1;
            return {
              ...b,
              classId: target.id,
              classTitle: target.title,
              discipline: target.discipline,
              dateTimeLabel: `${target.dayLabel} · ${target.timeLabel}`,
              status: 'Booked',
            };
          }
          return b;
        })
      );
      if (moved > 0) {
        setClasses((prev) =>
          prev.map((c) => {
            if (c.id === sourceClassId) return { ...c, bookedCount: 0 };
            if (c.id === targetClassId) {
              return { ...c, bookedCount: Math.min(c.capacity, c.bookedCount + moved) };
            }
            return c;
          })
        );
      }
      return moved;
    },
    [classes]
  );

  const updateBookingStatus = useCallback((id: string, status: AdminBookingStatus) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
  }, []);

  const moveBookingClass = useCallback(
    (bookingId: string, newClassId: string) => {
      const target = classes.find((c) => c.id === newClassId);
      if (!target) return;
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                classId: target.id,
                classTitle: target.title,
                discipline: target.discipline,
                dateTimeLabel: `${target.dayLabel} · ${target.timeLabel}`,
              }
            : b
        )
      );
    },
    [classes]
  );

  const addMemberToClass = useCallback(
    (memberId: string, classId: string, forceWaitlist = false) => {
      const member = members.find((m) => m.id === memberId);
      const cls = classes.find((c) => c.id === classId);
      if (!member || !cls) return;
      const isWaitlist = forceWaitlist || cls.bookedCount >= cls.capacity;
      const newBooking: AdminBooking = {
        id: `bk-${Date.now() % 100000}`,
        memberId: member.id,
        memberName: member.name,
        memberEmail: member.email,
        classId: cls.id,
        classTitle: cls.title,
        discipline: cls.discipline,
        dateTimeLabel: `${cls.dayLabel} · ${cls.timeLabel}`,
        status: isWaitlist ? 'Waitlist' : 'Booked',
        bookedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      };
      setBookings((prev) => [newBooking, ...prev]);
      setClasses((prev) =>
        prev.map((c) =>
          c.id === cls.id
            ? {
                ...c,
                bookedCount: isWaitlist ? c.bookedCount : Math.min(c.capacity, c.bookedCount + 1),
                waitlistCount: isWaitlist ? c.waitlistCount + 1 : c.waitlistCount,
              }
            : c
        )
      );
    },
    [members, classes]
  );

  const checkInMember = useCallback(
    (memberId: string, classId?: string): CheckInActionResult => {
      const member = members.find((m) => m.id === memberId);
      if (!member) return { ok: false, error: 'Member not found.' };

      const nowMs = Date.now();
      let targetClass: AdminScheduleClass | undefined;

      if (classId) {
        targetClass = classes.find((c) => c.id === classId);
        if (!targetClass) return { ok: false, error: 'Class not found.' };
        const singleCheck = canMemberCheckInToClass(
          member,
          targetClass,
          coaches,
          classes,
          bookings,
          checkins,
          nowMs
        );
        if (!singleCheck.allowed) {
          return { ok: false, error: singleCheck.reason || 'Check-in not allowed.' };
        }
      } else {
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
        if (!evalResult.allowed || evalResult.eligibleClasses.length === 0) {
          return {
            ok: false,
            error: evalResult.blockedReason || 'Check-in not allowed.',
          };
        }
        targetClass = evalResult.eligibleClasses[0];
      }

      const effCoachId = getEffectiveCoachId(targetClass);
      const todayStr = new Date().toISOString().slice(0, 10);

      setMembers((prev) =>
        prev.map((m) =>
          m.id === memberId
            ? {
                ...m,
                classesUsed: m.classesUsed + 1,
                lastVisit: todayStr,
              }
            : m
        )
      );
      setBookings((prev) =>
        prev.map((b) =>
          b.memberId === memberId && b.classId === targetClass!.id && b.status === 'Booked'
            ? { ...b, status: 'Attended' }
            : b
        )
      );
      setCheckins((prev) => [
        {
          id: `chk-${Date.now()}-${memberId}`,
          memberId,
          classId: targetClass!.id,
          coachId: effCoachId,
          checkedInAt: new Date().toISOString(),
          checkedInBy: 'admin@solace.studio',
        },
        ...prev,
      ]);

      return { ok: true, classTitle: targetClass.title };
    },
    [members, classes, coaches, bookings, checkins, settings.operatingHours, settings.specialHours]
  );

  const toggleRosterCheckIn = useCallback(
    (bookingId: string): CheckInActionResult => {
      const booking = bookings.find((b) => b.id === bookingId);
      if (!booking) return { ok: false, error: 'Booking not found.' };
      const cls = classes.find((c) => c.id === booking.classId);
      if (!cls) return { ok: false, error: 'Class not found.' };
      const member = members.find((m) => m.id === booking.memberId);
      if (!member) return { ok: false, error: 'Member not found.' };

      const coachEval = evaluateCoachAvailability(
        cls,
        coaches,
        classes,
        Date.now(),
        settings.operatingHours,
        settings.specialHours
      );
      if (!coachEval.canCheckIn) {
        return {
          ok: false,
          error: coachEval.reason || 'No coach available for this class',
        };
      }

      if (booking.status === 'Attended') {
        setBookings((prev) =>
          prev.map((b) => (b.id === bookingId ? { ...b, status: 'Booked' } : b))
        );
        setCheckins((prev) =>
          prev.filter((c) => !(c.memberId === booking.memberId && c.classId === cls.id))
        );
        setMembers((prev) =>
          prev.map((m) =>
            m.id === booking.memberId
              ? { ...m, classesUsed: Math.max(0, m.classesUsed - 1) }
              : m
          )
        );
        return { ok: true, classTitle: cls.title };
      }

      // Marking present: enforce member status & balance rules too
      const memberCheck = canMemberCheckInToClass(
        member,
        cls,
        coaches,
        classes,
        bookings,
        checkins,
        Date.now()
      );
      if (!memberCheck.allowed) {
        return { ok: false, error: memberCheck.reason || 'Member cannot check in.' };
      }

      const todayStr = new Date().toISOString().slice(0, 10);
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: 'Attended' } : b))
      );
      setMembers((prev) =>
        prev.map((m) =>
          m.id === booking.memberId
            ? { ...m, classesUsed: m.classesUsed + 1, lastVisit: todayStr }
            : m
        )
      );
      setCheckins((prev) => [
        {
          id: `chk-${Date.now()}-${booking.memberId}`,
          memberId: booking.memberId,
          classId: cls.id,
          coachId: coachEval.effectiveCoachId,
          checkedInAt: new Date().toISOString(),
          checkedInBy: 'admin@solace.studio',
        },
        ...prev,
      ]);

      return { ok: true, classTitle: cls.title };
    },
    [bookings, classes, members, coaches, checkins, settings.operatingHours, settings.specialHours]
  );

  const refundPayment = useCallback((paymentId: string) => {
    setPayments((prev) =>
      prev.map((p) => (p.id === paymentId ? { ...p, status: 'Refunded' } : p))
    );
  }, []);

  const saveAnnouncement = useCallback((ann: AdminAnnouncement) => {
    setAnnouncements((prev) => {
      const exists = prev.some((a) => a.id === ann.id);
      return exists ? prev.map((a) => (a.id === ann.id ? ann : a)) : [ann, ...prev];
    });
  }, []);

  const deleteAnnouncement = useCallback((id: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const updateSettings = useCallback((next: StudioSettings) => {
    SITE.hours.open = next.operatingHours.open;
    SITE.hours.close = next.operatingHours.close;
    setSettings(next);
  }, []);

  const value = useMemo<AdminStoreContextValue>(
    () => ({
      members,
      plans,
      coaches,
      classes,
      bookings,
      checkins,
      payments,
      announcements,
      settings,
      addMember,
      updateMember,
      toggleFreezeMember,
      extendMemberPlan,
      cancelMemberPlan,
      activateMemberPlan,
      addMemberNote,
      savePlan,
      duplicatePlan,
      archivePlan,
      saveCoach,
      toggleCoachActive,
      saveClass,
      duplicateClass,
      cancelClass,
      setClassCoachOnDuty,
      assignSubstituteCoach,
      notifyBookedMembers,
      moveClassBookingsToAnother,
      updateBookingStatus,
      toggleRosterCheckIn,
      moveBookingClass,
      addMemberToClass,
      checkInMember,
      refundPayment,
      saveAnnouncement,
      deleteAnnouncement,
      updateSettings,
    }),
    [
      members,
      plans,
      coaches,
      classes,
      bookings,
      checkins,
      payments,
      announcements,
      settings,
      addMember,
      updateMember,
      toggleFreezeMember,
      extendMemberPlan,
      cancelMemberPlan,
      activateMemberPlan,
      addMemberNote,
      savePlan,
      duplicatePlan,
      archivePlan,
      saveCoach,
      toggleCoachActive,
      saveClass,
      duplicateClass,
      cancelClass,
      setClassCoachOnDuty,
      assignSubstituteCoach,
      notifyBookedMembers,
      moveClassBookingsToAnother,
      updateBookingStatus,
      toggleRosterCheckIn,
      moveBookingClass,
      addMemberToClass,
      checkInMember,
      refundPayment,
      saveAnnouncement,
      deleteAnnouncement,
      updateSettings,
    ]
  );

  return (
    <AdminStoreContext.Provider value={value}>
      {children}
    </AdminStoreContext.Provider>
  );
}

export function useAdminStore() {
  const ctx = useContext(AdminStoreContext);
  if (!ctx) {
    throw new Error('useAdminStore must be used inside AdminStoreProvider');
  }
  return ctx;
}
