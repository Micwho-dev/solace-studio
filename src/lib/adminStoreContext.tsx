import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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
  fetchLiveAdminSnapshot,
  isUuid,
  syncAddBookingToDb,
  syncBookingStatusToDb,
  syncCoachToDb,
  syncDeleteMemberFromDb,
  syncMemberProfileToDb,
  syncMoveBookingToDb,
  syncPlanToDb,
  syncScheduleToDb,
  type AdminNotification,
  type LiveAdminSnapshot,
} from './adminSupabaseSync';
import { useAuth } from './auth';
import {
  canMemberCheckInToClass,
  evaluateCoachAvailability,
  evaluateMemberCheckIn,
  getAvailableSubstituteCoaches,
  getEffectiveCoachId,
} from './checkInRules';
import { SITE } from './siteConfig';
import { isSupabaseConfigured, supabase } from './supabase';
import { useToast } from './toast';

export type { AdminNotification };

export interface CheckInActionResult {
  ok: boolean;
  error?: string;
  classTitle?: string;
}

const READ_NOTIFS_KEY = 'solace-admin-read-notifs';
const ANNOUNCEMENTS_KEY = 'solace-admin-announcements';
const SETTINGS_KEY = 'solace-admin-settings';
const MEMBER_NOTES_KEY = 'solace-admin-member-notes';

function loadReadNotifIds(): Set<string> {
  try {
    const raw = localStorage.getItem(READ_NOTIFS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

function saveReadNotifIds(ids: Set<string>) {
  try {
    localStorage.setItem(READ_NOTIFS_KEY, JSON.stringify(Array.from(ids).slice(-200)));
  } catch {
    // ignore storage quota errors
  }
}

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveStoredJson(key: string, val: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore storage errors
  }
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
  notifications: AdminNotification[];
  unreadCount: number;
  syncing: boolean;
  lastSyncedAt: string | null;
  liveCounts: {
    members: number;
    bookings: number;
    classes: number;
  };
  syncNow: () => Promise<void>;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addMember: (m: Omit<AdminMember, 'id'>) => void;
  updateMember: (id: string, patch: Partial<AdminMember>) => void;
  deleteMember: (id: string, issueRefund?: boolean) => void;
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
  const { isAdmin, profile } = useAuth();
  const { showToast } = useToast();

  const [members, setMembers] = useState<AdminMember[]>(INITIAL_ADMIN_MEMBERS);
  const [plans, setPlans] = useState<AdminPlan[]>(INITIAL_ADMIN_PLANS);
  const [coaches, setCoaches] = useState<AdminCoach[]>(INITIAL_ADMIN_COACHES);
  const [classes, setClasses] = useState<AdminScheduleClass[]>(INITIAL_ADMIN_CLASSES);
  const [bookings, setBookings] = useState<AdminBooking[]>(INITIAL_ADMIN_BOOKINGS);
  const [checkins, setCheckins] = useState<AdminCheckInRecord[]>(INITIAL_ADMIN_CHECKINS);
  const [payments, setPayments] = useState<AdminPayment[]>(INITIAL_ADMIN_PAYMENTS);
  const [announcements, setAnnouncements] = useState<AdminAnnouncement[]>(() =>
    loadStoredJson(ANNOUNCEMENTS_KEY, INITIAL_ADMIN_ANNOUNCEMENTS)
  );
  const [settings, setSettings] = useState<StudioSettings>(() => {
    const stored = loadStoredJson<StudioSettings | null>(SETTINGS_KEY, null);
    if (stored?.operatingHours) {
      SITE.hours.open = stored.operatingHours.open;
      SITE.hours.close = stored.operatingHours.close;
      return stored;
    }
    return INITIAL_STUDIO_SETTINGS;
  });

  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [liveCounts, setLiveCounts] = useState({ members: 0, bookings: 0, classes: 0 });

  // Refs for clean diffing & preserving local-only fields across live refreshes
  const firstSyncDoneRef = useRef(false);
  const seenBookingStatusRef = useRef<Map<string, AdminBookingStatus>>(new Map());
  const seenMemberIdsRef = useRef<Set<string>>(new Set());
  const readNotifIdsRef = useRef<Set<string>>(loadReadNotifIds());
  const suppressedIdsRef = useRef<Set<string>>(new Set());
  const frozenIdsRef = useRef<Set<string>>(new Set());
  const coachOverrideRef = useRef<
    Record<string, { coachStatus?: AdminScheduleClass['coachStatus']; substituteCoachId?: string | null; coachName?: string }>
  >({});
  const notesByMemberRef = useRef<Record<string, string[]>>(
    loadStoredJson(MEMBER_NOTES_KEY, {})
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const mergeSnapshot = useCallback(
    (snap: LiveAdminSnapshot, emitLiveToasts: boolean) => {
      // 1. Plans: live DB plans matched by name replace mock plan IDs so member activations link properly
      const livePlanNames = new Set(snap.plans.map((p) => p.name.toLowerCase()));
      const mergedPlans = [
        ...snap.plans,
        ...INITIAL_ADMIN_PLANS.filter((p) => !livePlanNames.has(p.name.toLowerCase())),
      ].sort((a, b) => a.sortOrder - b.sortOrder);
      setPlans(mergedPlans);

      // 2. Coaches: deduplicate by lowercase name so live trainers take priority
      const liveCoachNames = new Set(snap.coaches.map((c) => c.name.toLowerCase()));
      const mergedCoaches = [
        ...snap.coaches,
        ...INITIAL_ADMIN_COACHES.filter((c) => !liveCoachNames.has(c.name.toLowerCase())),
      ];
      setCoaches(mergedCoaches);

      // 3. Classes: live schedules first, preserve any admin on-duty / substitute toggles
      const patchedLiveClasses = snap.classes.map((cls) => {
        const ov = coachOverrideRef.current[cls.id];
        return ov ? { ...cls, ...ov } : cls;
      });
      setClasses((prev) => {
        const mockClasses = prev.some((c) => !isUuid(c.id))
          ? prev.filter((c) => !isUuid(c.id))
          : INITIAL_ADMIN_CLASSES;
        return [...patchedLiveClasses, ...mockClasses];
      });

      // 4. Members: live members first (dedup by email against mock rows), preserving local notes/frozen state
      const patchedLiveMembers = snap.members.map((m) => ({
        ...m,
        status: frozenIdsRef.current.has(m.id) ? ('Frozen' as const) : m.status,
        notes: notesByMemberRef.current[m.id] ?? m.notes,
      }));
      const liveEmails = new Set(patchedLiveMembers.map((m) => m.email.toLowerCase()));
      setMembers((prev) => {
        const mockMembers = (prev.some((m) => !isUuid(m.id))
          ? prev.filter((m) => !isUuid(m.id))
          : INITIAL_ADMIN_MEMBERS
        ).filter((m) => !liveEmails.has(m.email.toLowerCase()));
        return [...patchedLiveMembers, ...mockMembers];
      });

      // 5. Bookings: live bookings sorted newest first, followed by mock baseline
      setBookings((prev) => {
        const mockBookings = prev.some((b) => !isUuid(b.id))
          ? prev.filter((b) => !isUuid(b.id))
          : INITIAL_ADMIN_BOOKINGS;
        return [...snap.bookings, ...mockBookings];
      });

      // 6. Payments: live plan records first + mock historical payments
      setPayments((prev) => {
        const mockPayments = prev.some((p) => !p.id.startsWith('pay-sb-'))
          ? prev.filter((p) => !p.id.startsWith('pay-sb-'))
          : INITIAL_ADMIN_PAYMENTS;
        return [...snap.payments, ...mockPayments];
      });

      setLiveCounts({
        members: patchedLiveMembers.length,
        bookings: snap.bookings.length,
        classes: patchedLiveClasses.length,
      });

      // 7. Build/diff notifications
      const newlyDetected: AdminNotification[] = [];
      const nowMs = Date.now();
      const cutoff48h = nowMs - 48 * 3600000;

      if (!firstSyncDoneRef.current) {
        firstSyncDoneRef.current = true;
        // Seed initial unread items from recent 48h live activity (no toast spam on initial load)
        const initialNotifs: AdminNotification[] = [];

        for (const b of snap.bookings) {
          seenBookingStatusRef.current.set(b.id, b.status);
          const iso = snap.rawBookingIsoById[b.id] ?? new Date().toISOString();
          if (Date.parse(iso) >= cutoff48h && (b.status === 'Booked' || b.status === 'Cancelled')) {
            const nid = `notif-bk-${b.id}-${b.status}`;
            initialNotifs.push({
              id: nid,
              type: b.status === 'Cancelled' ? 'cancellation' : 'booking',
              title: b.status === 'Cancelled' ? 'Booking cancelled' : 'New session booking',
              message: `${b.memberName} ${b.status === 'Cancelled' ? 'cancelled' : 'booked'} ${b.classTitle} (${b.dateTimeLabel})`,
              memberName: b.memberName,
              memberEmail: b.memberEmail,
              classTitle: b.classTitle,
              createdAt: iso,
              read: readNotifIdsRef.current.has(nid),
              linkTo: '/admin/bookings',
            });
          }
        }

        for (const m of patchedLiveMembers) {
          seenMemberIdsRef.current.add(m.id);
          const iso = snap.rawMemberCreatedById[m.id] ?? new Date().toISOString();
          if (Date.parse(iso) >= cutoff48h) {
            const nid = `notif-mem-${m.id}`;
            initialNotifs.push({
              id: nid,
              type: 'member',
              title: 'New member registered',
              message: `${m.name} (${m.email}) joined SOLACE`,
              memberName: m.name,
              memberEmail: m.email,
              createdAt: iso,
              read: readNotifIdsRef.current.has(nid),
              linkTo: '/admin/members',
            });
          }
        }

        initialNotifs.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
        setNotifications(initialNotifs.slice(0, 25));
      } else {
        // Diff subsequent polls / realtime updates
        for (const b of snap.bookings) {
          const prevStatus = seenBookingStatusRef.current.get(b.id);
          const changedToBooked = prevStatus !== b.status && b.status === 'Booked';
          const changedToCancelled = prevStatus !== b.status && b.status === 'Cancelled';
          seenBookingStatusRef.current.set(b.id, b.status);

          if ((changedToBooked || changedToCancelled) && !suppressedIdsRef.current.has(b.id)) {
            const nid = `notif-bk-${b.id}-${b.status}`;
            const iso = snap.rawBookingIsoById[b.id] ?? new Date().toISOString();
            const item: AdminNotification = {
              id: nid,
              type: changedToCancelled ? 'cancellation' : 'booking',
              title: changedToCancelled ? 'Booking cancelled' : 'New session booking',
              message: `${b.memberName} ${changedToCancelled ? 'cancelled' : 'booked'} ${b.classTitle} (${b.dateTimeLabel})`,
              memberName: b.memberName,
              memberEmail: b.memberEmail,
              classTitle: b.classTitle,
              createdAt: iso,
              read: readNotifIdsRef.current.has(nid),
              linkTo: '/admin/bookings',
            };
            newlyDetected.push(item);
          }
          suppressedIdsRef.current.delete(b.id);
        }

        for (const m of patchedLiveMembers) {
          if (!seenMemberIdsRef.current.has(m.id)) {
            seenMemberIdsRef.current.add(m.id);
            const nid = `notif-mem-${m.id}`;
            const iso = snap.rawMemberCreatedById[m.id] ?? new Date().toISOString();
            newlyDetected.push({
              id: nid,
              type: 'member',
              title: 'New member registered',
              message: `${m.name} (${m.email}) created a member account`,
              memberName: m.name,
              memberEmail: m.email,
              createdAt: iso,
              read: readNotifIdsRef.current.has(nid),
              linkTo: '/admin/members',
            });
          }
        }

        if (newlyDetected.length > 0) {
          setNotifications((prev) => {
            const existingIds = new Set(prev.map((n) => n.id));
            const uniqueNew = newlyDetected.filter((n) => !existingIds.has(n.id));
            if (uniqueNew.length === 0) return prev;
            return [...uniqueNew, ...prev].slice(0, 30);
          });

          if (emitLiveToasts) {
            const newest = newlyDetected[0];
            showToast(
              newlyDetected.length > 1
                ? `${newlyDetected.length} new member updates (latest: ${newest.message})`
                : newest.message,
              newest.type === 'cancellation' ? 'info' : 'success'
            );
          }
        }
      }

      setLastSyncedAt(new Date().toISOString());
    },
    [showToast]
  );

  const syncErrorShownRef = useRef(false);

  const syncNow = useCallback(async () => {
    if (!isSupabaseConfigured || !isAdmin) return;
    setSyncing(true);
    try {
      const { snapshot, error } = await fetchLiveAdminSnapshot();
      if (error && !syncErrorShownRef.current) {
        syncErrorShownRef.current = true;
        showToast(`Database sync warning: ${error}`, 'error');
      }
      if (snapshot) {
        syncErrorShownRef.current = false;
        mergeSnapshot(snapshot, true);
      }
    } finally {
      setSyncing(false);
    }
  }, [isAdmin, mergeSnapshot, showToast]);

  // Initial load + Realtime + Polling + Window Focus sync for Admins
  useEffect(() => {
    if (!isSupabaseConfigured || !isAdmin || !profile?.id) return;

    void syncNow();

    const channel = supabase
      .channel('solace-admin-live-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bookings' },
        () => {
          void syncNow();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles' },
        () => {
          void syncNow();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'class_schedules' },
        () => {
          void syncNow();
        }
      )
      .subscribe();

    const interval = window.setInterval(() => {
      void syncNow();
    }, 10000);

    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        void syncNow();
      }
    };
    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
      void supabase.removeChannel(channel);
    };
  }, [isAdmin, profile?.id, syncNow]);

  // Cross-tab localStorage sync for announcements & studio hours settings
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === ANNOUNCEMENTS_KEY && e.newValue) {
        try {
          setAnnouncements(JSON.parse(e.newValue) as AdminAnnouncement[]);
        } catch {
          // ignore
        }
      } else if (e.key === SETTINGS_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as StudioSettings;
          if (parsed?.operatingHours) {
            SITE.hours.open = parsed.operatingHours.open;
            SITE.hours.close = parsed.operatingHours.close;
            setSettings(parsed);
          }
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    readNotifIdsRef.current.add(id);
    saveReadNotifIds(readNotifIdsRef.current);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => {
      for (const n of prev) readNotifIdsRef.current.add(n.id);
      saveReadNotifIds(readNotifIdsRef.current);
      return prev.map((n) => ({ ...n, read: true }));
    });
  }, []);

  const addMember = useCallback((m: Omit<AdminMember, 'id'>) => {
    setMembers((prev) => [
      { ...m, id: `mem-${String(prev.length + 1).padStart(2, '0')}-${Date.now() % 1000}` },
      ...prev,
    ]);
  }, []);

  const updateMember = useCallback(
    (id: string, patch: Partial<AdminMember>) => {
      setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
      if (isUuid(id)) {
        void syncMemberProfileToDb(id, {
          full_name: patch.name,
          email: patch.email,
          phone: patch.phone === '—' ? null : patch.phone,
          membership_plan_id: patch.planId && isUuid(patch.planId) ? patch.planId : undefined,
        }).then((err) => {
          if (err) showToast(err, 'error');
        });
      }
    },
    [showToast]
  );

  const deleteMember = useCallback(
    (id: string, issueRefund = true) => {
      const removedClassCounts = new Map<string, number>();
      for (const b of bookings) {
        if (b.memberId === id && (b.status === 'Booked' || b.status === 'Attended')) {
          removedClassCounts.set(b.classId, (removedClassCounts.get(b.classId) ?? 0) + 1);
        }
      }

      setMembers((prev) => prev.filter((m) => m.id !== id));
      setBookings((prev) => prev.filter((b) => b.memberId !== id));
      if (removedClassCounts.size > 0) {
        setClasses((prev) =>
          prev.map((c) => {
            const dec = removedClassCounts.get(c.id) ?? 0;
            return dec > 0 ? { ...c, bookedCount: Math.max(0, c.bookedCount - dec) } : c;
          })
        );
      }
      if (issueRefund) {
        setPayments((prev) =>
          prev.map((p) =>
            p.memberId === id && (p.status === 'Paid' || p.status === 'Pending')
              ? { ...p, status: 'Refunded' }
              : p
          )
        );
      }

      frozenIdsRef.current.delete(id);
      seenMemberIdsRef.current.delete(id);
      delete notesByMemberRef.current[id];
      saveStoredJson(MEMBER_NOTES_KEY, notesByMemberRef.current);

      if (isUuid(id)) {
        void syncDeleteMemberFromDb(id).then((err) => {
          if (err) showToast(err, 'error');
        });
      }
    },
    [bookings, showToast]
  );

  const toggleFreezeMember = useCallback((id: string) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const nextStatus = m.status === 'Frozen' ? 'Active' : 'Frozen';
        if (nextStatus === 'Frozen') frozenIdsRef.current.add(id);
        else frozenIdsRef.current.delete(id);
        return { ...m, status: nextStatus };
      })
    );
  }, []);

  const extendMemberPlan = useCallback(
    (id: string, days = 30) => {
      let targetPlanId: string | undefined;
      const todayYmd = new Date().toISOString().slice(0, 10);
      setMembers((prev) =>
        prev.map((m) => {
          if (m.id !== id) return m;
          const base = Date.parse(m.expiresOn) || Date.now();
          const nextDate = new Date(base + days * 86400000).toISOString().slice(0, 10);
          targetPlanId = m.planId;
          return { ...m, status: 'Active', expiresOn: nextDate };
        })
      );
      if (isUuid(id)) {
        void syncMemberProfileToDb(id, {
          membership_started_on: todayYmd,
          membership_plan_id: targetPlanId && isUuid(targetPlanId) ? targetPlanId : undefined,
        }).then((err) => {
          if (err) showToast(err, 'error');
        });
      }
    },
    [showToast]
  );

  const cancelMemberPlan = useCallback(
    (id: string) => {
      setMembers((prev) =>
        prev.map((m) => (m.id === id ? { ...m, status: 'Expired' } : m))
      );
      if (isUuid(id)) {
        void syncMemberProfileToDb(id, {
          membership_plan_id: null,
          membership_started_on: null,
        }).then((err) => {
          if (err) showToast(err, 'error');
        });
      }
    },
    [showToast]
  );

  const activateMemberPlan = useCallback(
    (id: string) => {
      const today = new Date().toISOString().slice(0, 10);
      const fallbackPlan = plans.find((p) => p.isActive && isUuid(p.id)) ?? plans[0];
      let chosenPlanId: string | undefined;

      setMembers((prev) =>
        prev.map((m) => {
          if (m.id !== id) return m;
          const hasPlan = Boolean(m.planId);
          const resolvedPlan = hasPlan
            ? plans.find((p) => p.id === m.planId) ?? fallbackPlan
            : fallbackPlan;
          chosenPlanId = resolvedPlan?.id;
          return {
            ...m,
            planId: resolvedPlan?.id ?? m.planId,
            planName: resolvedPlan?.name ?? m.planName,
            classesLimit: resolvedPlan?.classesPerPeriod ?? m.classesLimit,
            status: 'Active',
            lastVisit: today,
          };
        })
      );
      setPayments((prev) =>
        prev.map((p) => (p.memberId === id && p.status === 'Pending' ? { ...p, status: 'Paid' } : p))
      );

      if (isUuid(id)) {
        void syncMemberProfileToDb(id, {
          membership_plan_id: chosenPlanId && isUuid(chosenPlanId) ? chosenPlanId : undefined,
          membership_started_on: today,
        }).then((err) => {
          if (err) showToast(err, 'error');
        });
      }
    },
    [plans, showToast]
  );

  const addMemberNote = useCallback((id: string, note: string) => {
    const clean = note.trim();
    if (!clean) return;
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const nextNotes = [clean, ...m.notes];
        notesByMemberRef.current[id] = nextNotes;
        saveStoredJson(MEMBER_NOTES_KEY, notesByMemberRef.current);
        return { ...m, notes: nextNotes };
      })
    );
  }, []);

  const savePlan = useCallback(
    (plan: AdminPlan) => {
      setPlans((prev) => {
        const exists = prev.some((p) => p.id === plan.id);
        return exists
          ? prev.map((p) => (p.id === plan.id ? plan : p)).sort((a, b) => a.sortOrder - b.sortOrder)
          : [...prev, plan].sort((a, b) => a.sortOrder - b.sortOrder);
      });
      if (isUuid(plan.id)) {
        void syncPlanToDb(plan).then((err) => {
          if (err) showToast(err, 'error');
        });
      }
    },
    [showToast]
  );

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

  const saveCoach = useCallback(
    (coach: AdminCoach) => {
      setCoaches((prev) => {
        const exists = prev.some((c) => c.id === coach.id);
        return exists ? prev.map((c) => (c.id === coach.id ? coach : c)) : [...prev, coach];
      });
      if (isUuid(coach.id)) {
        void syncCoachToDb(coach).then((err) => {
          if (err) showToast(err, 'error');
        });
      }
    },
    [showToast]
  );

  const toggleCoachActive = useCallback(
    (id: string) => {
      let updated: AdminCoach | null = null;
      setCoaches((prev) =>
        prev.map((c) => {
          if (c.id !== id) return c;
          updated = { ...c, isActive: !c.isActive, active: !c.isActive };
          return updated;
        })
      );
      if (isUuid(id) && updated) {
        void syncCoachToDb(updated).then((err) => {
          if (err) showToast(err, 'error');
        });
      }
    },
    [showToast]
  );

  const saveClass = useCallback(
    (cls: AdminScheduleClass) => {
      setClasses((prev) => {
        const exists = prev.some((c) => c.id === cls.id);
        return exists ? prev.map((c) => (c.id === cls.id ? cls : c)) : [cls, ...prev];
      });
      if (isUuid(cls.id)) {
        void syncScheduleToDb(cls).then((err) => {
          if (err) showToast(err, 'error');
        });
      }
    },
    [showToast]
  );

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

  const cancelClass = useCallback(
    (id: string) => {
      let cancelledCls: AdminScheduleClass | null = null;
      setClasses((prev) =>
        prev.map((c) => {
          if (c.id !== id) return c;
          cancelledCls = { ...c, status: 'Cancelled' };
          return cancelledCls;
        })
      );
      if (isUuid(id) && cancelledCls) {
        void syncScheduleToDb(cancelledCls).then((err) => {
          if (err) showToast(err, 'error');
        });
      }
    },
    [showToast]
  );

  const setClassCoachOnDuty = useCallback(
    (classId: string, onDuty: boolean) => {
      const nextStatus = onDuty ? 'on_duty' : 'not_arrived';
      coachOverrideRef.current[classId] = {
        ...coachOverrideRef.current[classId],
        coachStatus: nextStatus,
      };
      setClasses((prev) =>
        prev.map((c) => {
          if (c.id !== classId) return c;
          const effId = getEffectiveCoachId(c);
          const coach = coaches.find((ch) => ch.id === effId);
          if (!effId || !coach || !coach.isActive || coach.onLeaveDates.includes(c.classDate)) {
            return c;
          }
          return { ...c, coachStatus: nextStatus };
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
      coachOverrideRef.current[classId] = {
        substituteCoachId: subCoach.id,
        coachName: subCoach.name,
        coachStatus: 'on_duty',
      };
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

  const saveAnnouncement = useCallback((ann: AdminAnnouncement) => {
    setAnnouncements((prev) => {
      const exists = prev.some((a) => a.id === ann.id);
      const next = exists ? prev.map((a) => (a.id === ann.id ? ann : a)) : [ann, ...prev];
      saveStoredJson(ANNOUNCEMENTS_KEY, next);
      return next;
    });
  }, []);

  const deleteAnnouncement = useCallback((id: string) => {
    setAnnouncements((prev) => {
      const next = prev.filter((a) => a.id !== id);
      saveStoredJson(ANNOUNCEMENTS_KEY, next);
      return next;
    });
  }, []);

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
      saveAnnouncement(notice);
      return affected.length;
    },
    [classes, bookings, saveAnnouncement]
  );

  const moveClassBookingsToAnother = useCallback(
    (sourceClassId: string, targetClassId: string): number => {
      const target = classes.find((c) => c.id === targetClassId && c.status === 'Scheduled');
      if (!target) return 0;
      let moved = 0;
      const movedIds: string[] = [];
      setBookings((prev) =>
        prev.map((b) => {
          if (b.classId === sourceClassId && b.status !== 'Cancelled') {
            moved += 1;
            movedIds.push(b.id);
            suppressedIdsRef.current.add(b.id);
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
        if (isUuid(targetClassId)) {
          for (const bid of movedIds) {
            if (isUuid(bid)) void syncMoveBookingToDb(bid, targetClassId);
          }
        }
      }
      return moved;
    },
    [classes]
  );

  const updateBookingStatus = useCallback(
    (id: string, status: AdminBookingStatus) => {
      suppressedIdsRef.current.add(id);
      seenBookingStatusRef.current.set(id, status);
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
      if (isUuid(id)) {
        void syncBookingStatusToDb(id, status).then((err) => {
          if (err) showToast(err, 'error');
        });
      }
    },
    [showToast]
  );

  const moveBookingClass = useCallback(
    (bookingId: string, newClassId: string) => {
      const target = classes.find((c) => c.id === newClassId);
      if (!target) return;
      suppressedIdsRef.current.add(bookingId);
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
      if (isUuid(bookingId) && isUuid(newClassId)) {
        void syncMoveBookingToDb(bookingId, newClassId).then((err) => {
          if (err) showToast(err, 'error');
        });
      }
    },
    [classes, showToast]
  );

  const addMemberToClass = useCallback(
    (memberId: string, classId: string, forceWaitlist = false) => {
      const member = members.find((m) => m.id === memberId);
      const cls = classes.find((c) => c.id === classId);
      if (!member || !cls) return;
      const isWaitlist = forceWaitlist || cls.bookedCount >= cls.capacity;
      const tempId = `bk-${Date.now() % 100000}`;
      const newBooking: AdminBooking = {
        id: tempId,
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

      if (!isWaitlist && isUuid(memberId) && isUuid(classId)) {
        void syncAddBookingToDb(memberId, classId).then((err) => {
          if (err) {
            showToast(err, 'error');
          } else {
            void syncNow();
          }
        });
      }
    },
    [members, classes, showToast, syncNow]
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

      let matchedBookingId: string | null = null;
      setBookings((prev) =>
        prev.map((b) => {
          if (b.memberId === memberId && b.classId === targetClass!.id && b.status === 'Booked') {
            matchedBookingId = b.id;
            suppressedIdsRef.current.add(b.id);
            seenBookingStatusRef.current.set(b.id, 'Attended');
            return { ...b, status: 'Attended' };
          }
          return b;
        })
      );
      if (matchedBookingId && isUuid(matchedBookingId)) {
        void syncBookingStatusToDb(matchedBookingId, 'Attended');
      }

      setCheckins((prev) => [
        {
          id: `chk-${Date.now()}-${memberId}`,
          memberId,
          classId: targetClass!.id,
          coachId: effCoachId,
          checkedInAt: new Date().toISOString(),
          checkedInBy: profile?.email ?? 'admin@solace.studio',
        },
        ...prev,
      ]);

      return { ok: true, classTitle: targetClass.title };
    },
    [
      members,
      classes,
      coaches,
      bookings,
      checkins,
      settings.operatingHours,
      settings.specialHours,
      profile?.email,
    ]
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
        suppressedIdsRef.current.add(bookingId);
        seenBookingStatusRef.current.set(bookingId, 'Booked');
        setBookings((prev) =>
          prev.map((b) => (b.id === bookingId ? { ...b, status: 'Booked' } : b))
        );
        if (isUuid(bookingId)) {
          void syncBookingStatusToDb(bookingId, 'Booked');
        }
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
      suppressedIdsRef.current.add(bookingId);
      seenBookingStatusRef.current.set(bookingId, 'Attended');
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: 'Attended' } : b))
      );
      if (isUuid(bookingId)) {
        void syncBookingStatusToDb(bookingId, 'Attended');
      }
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
          checkedInBy: profile?.email ?? 'admin@solace.studio',
        },
        ...prev,
      ]);

      return { ok: true, classTitle: cls.title };
    },
    [
      bookings,
      classes,
      members,
      coaches,
      checkins,
      settings.operatingHours,
      settings.specialHours,
      profile?.email,
    ]
  );

  const refundPayment = useCallback((paymentId: string) => {
    setPayments((prev) =>
      prev.map((p) => (p.id === paymentId ? { ...p, status: 'Refunded' } : p))
    );
  }, []);

  const updateSettings = useCallback((next: StudioSettings) => {
    SITE.hours.open = next.operatingHours.open;
    SITE.hours.close = next.operatingHours.close;
    saveStoredJson(SETTINGS_KEY, next);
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
      notifications,
      unreadCount,
      syncing,
      lastSyncedAt,
      liveCounts,
      syncNow,
      markNotificationRead,
      markAllNotificationsRead,
      addMember,
      updateMember,
      deleteMember,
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
      notifications,
      unreadCount,
      syncing,
      lastSyncedAt,
      liveCounts,
      syncNow,
      markNotificationRead,
      markAllNotificationsRead,
      addMember,
      updateMember,
      deleteMember,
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
