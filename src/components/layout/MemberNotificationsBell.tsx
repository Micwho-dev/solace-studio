import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useAuth } from '../../lib/auth';
import { useAdminStore } from '../../lib/adminStoreContext';
import { formatMinutes12h, getManilaNowParts } from '../../lib/siteConfig';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { useToast } from '../../lib/toast';
import { NotificationBell, type NotificationBellItem } from '../ui/NotificationBell';

const READ_KEY_PREFIX = 'solace-member-read-notifs-';

function loadMemberReadIds(userId: string): Set<string> {
  try {
    const raw = localStorage.getItem(`${READ_KEY_PREFIX}${userId}`);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

function saveMemberReadIds(userId: string, ids: Set<string>) {
  try {
    localStorage.setItem(
      `${READ_KEY_PREFIX}${userId}`,
      JSON.stringify(Array.from(ids).slice(-150))
    );
  } catch {
    // ignore
  }
}

interface MemberBookingSummary {
  id: string;
  status: string;
  bookedAt: string;
  classTitle: string;
  scheduleLabel: string;
}

interface MemberNotificationsBellProps {
  showLabel?: boolean;
}

export function MemberNotificationsBell({ showLabel = false }: MemberNotificationsBellProps) {
  const { user, profile, refreshProfile } = useAuth();
  const { announcements } = useAdminStore();
  const { showToast } = useToast();
  const instanceId = useId();

  const [bookingRows, setBookingRows] = useState<MemberBookingSummary[]>([]);
  const [readVersion, setReadVersion] = useState(0);
  const [syncing, setSyncing] = useState(false);

  const readIdsRef = useRef<Set<string>>(new Set());
  const seenBookingsRef = useRef<Map<string, string>>(new Map());
  const firstSyncDoneRef = useRef(false);
  const lastPlanSigRef = useRef<string | null>(null);

  useEffect(() => {
    if (!user?.id) return;
    readIdsRef.current = loadMemberReadIds(user.id);
    seenBookingsRef.current.clear();
    firstSyncDoneRef.current = false;
    lastPlanSigRef.current = `${profile?.membership_plan_id ?? ''}|${profile?.membership_started_on ?? ''}`;
    setReadVersion((v) => v + 1);
  }, [user?.id]);

  // Detect live admin plan activation/change for this member
  useEffect(() => {
    if (!user?.id || !profile) return;
    const sig = `${profile.membership_plan_id ?? ''}|${profile.membership_started_on ?? ''}`;
    if (lastPlanSigRef.current !== null && lastPlanSigRef.current !== sig && profile.membership_started_on) {
      showToast(
        profile.membership_plans?.name
          ? `Membership active: ${profile.membership_plans.name}`
          : 'Your studio membership has been updated.',
        'success'
      );
    }
    lastPlanSigRef.current = sig;
  }, [user?.id, profile, showToast]);

  const syncMemberNotifs = useCallback(
    async (emitToasts: boolean) => {
      if (!isSupabaseConfigured || !user?.id) return;
      setSyncing(true);
      try {
        const { data: bData, error: bErr } = await supabase
          .from('bookings')
          .select('id, class_schedule_id, status, booked_at')
          .eq('profile_id', user.id)
          .order('booked_at', { ascending: false })
          .limit(20);

        if (bErr || !bData) return;

        const scheduleIds = Array.from(
          new Set(bData.map((r: { class_schedule_id: string }) => r.class_schedule_id))
        );

        const scheduleMap = new Map<
          string,
          { classId: string; startsAt: string }
        >();
        const classTitleMap = new Map<string, string>();

        if (scheduleIds.length > 0) {
          const { data: sData } = await supabase
            .from('class_schedules')
            .select('id, class_id, starts_at')
            .in('id', scheduleIds);

          if (sData) {
            const classIds = Array.from(
              new Set(sData.map((s: { class_id: string }) => s.class_id))
            );
            for (const s of sData as Array<{ id: string; class_id: string; starts_at: string }>) {
              scheduleMap.set(s.id, { classId: s.class_id, startsAt: s.starts_at });
            }
            if (classIds.length > 0) {
              const { data: cData } = await supabase
                .from('classes')
                .select('id, title')
                .in('id', classIds);
              if (cData) {
                for (const c of cData as Array<{ id: string; title: string }>) {
                  classTitleMap.set(c.id, c.title);
                }
              }
            }
          }
        }

        const todayManila = getManilaNowParts(Date.now()).dateStr;
        const mapped: MemberBookingSummary[] = (
          bData as Array<{
            id: string;
            class_schedule_id: string;
            status: string;
            booked_at: string;
          }>
        ).map((b) => {
          const sched = scheduleMap.get(b.class_schedule_id);
          const classTitle = sched
            ? classTitleMap.get(sched.classId) ?? 'Studio Session'
            : 'Studio Session';
          let scheduleLabel = 'Scheduled session';
          if (sched?.startsAt) {
            const ms = Date.parse(sched.startsAt);
            if (Number.isFinite(ms)) {
              const parts = getManilaNowParts(ms);
              const day = parts.dateStr === todayManila ? 'Today' : parts.weekdayShort;
              scheduleLabel = `${day} · ${formatMinutes12h(parts.minutesOfDay)}`;
            }
          }
          return {
            id: b.id,
            status: b.status,
            bookedAt: b.booked_at,
            classTitle,
            scheduleLabel,
          };
        });

        if (!firstSyncDoneRef.current) {
          firstSyncDoneRef.current = true;
          for (const row of mapped) {
            seenBookingsRef.current.set(row.id, row.status);
          }
        } else if (emitToasts) {
          for (const row of mapped) {
            const prev = seenBookingsRef.current.get(row.id);
            if (prev !== row.status) {
              seenBookingsRef.current.set(row.id, row.status);
              if (row.status === 'attended') {
                showToast(`Checked in for ${row.classTitle}. Enjoy your session!`, 'success');
              } else if (row.status === 'booked' && prev !== undefined) {
                showToast(`Booking confirmed: ${row.classTitle} (${row.scheduleLabel})`, 'success');
              } else if (row.status === 'cancelled' && prev !== undefined) {
                showToast(`Booking updated: ${row.classTitle} was cancelled.`, 'info');
              }
            }
          }
        }

        setBookingRows(mapped);
      } finally {
        setSyncing(false);
      }
    },
    [user?.id, showToast]
  );

  useEffect(() => {
    if (!user?.id || !isSupabaseConfigured) return;

    void syncMemberNotifs(false);

    const channel = supabase
      .channel(`solace-member-notif-${user.id}-${instanceId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings',
          filter: `profile_id=eq.${user.id}`,
        },
        () => {
          void syncMemberNotifs(true);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'profiles',
          filter: `id=eq.${user.id}`,
        },
        () => {
          void refreshProfile();
        }
      )
      .subscribe();

    const interval = window.setInterval(() => {
      void syncMemberNotifs(true);
    }, 12000);

    const onFocus = () => {
      if (document.visibilityState === 'visible') {
        void syncMemberNotifs(true);
      }
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
      void supabase.removeChannel(channel);
    };
  }, [user?.id, instanceId, syncMemberNotifs, refreshProfile]);

  const items = useMemo<NotificationBellItem[]>(() => {
    void readVersion;
    const readSet = readIdsRef.current;

    const bookingItems: NotificationBellItem[] = bookingRows.slice(0, 12).map((b) => {
      const id = `mem-bk-${b.id}-${b.status}`;
      const title =
        b.status === 'attended'
          ? 'Session checked in'
          : b.status === 'cancelled'
            ? 'Booking cancelled'
            : b.status === 'no_show'
              ? 'Missed session'
              : 'Class spot reserved';
      return {
        id,
        title,
        message: `${b.classTitle} · ${b.scheduleLabel}`,
        createdAt: b.bookedAt,
        read: readSet.has(id),
        linkTo: '/app/bookings',
      };
    });

    const announcementItems: NotificationBellItem[] = announcements
      .filter(
        (a) =>
          a.status === 'Published' &&
          (a.audience === 'All members' ||
            a.audience === profile?.preferred_category ||
            a.audience === profile?.membership_plans?.name)
      )
      .slice(0, 6)
      .map((a) => {
        const id = `mem-ann-${a.id}`;
        return {
          id,
          title: `Studio Notice: ${a.title}`,
          message: a.body,
          createdAt: `${a.publishAt}T08:00:00+08:00`,
          read: readSet.has(id),
          linkTo: '/app',
        };
      });

    const combined = [...bookingItems, ...announcementItems];
    combined.sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0));
    return combined;
  }, [bookingRows, announcements, profile, readVersion]);

  const unreadCount = useMemo(() => items.filter((i) => !i.read).length, [items]);

  const handleMarkRead = useCallback(
    (id: string) => {
      if (!user?.id) return;
      readIdsRef.current.add(id);
      saveMemberReadIds(user.id, readIdsRef.current);
      setReadVersion((v) => v + 1);
    },
    [user?.id]
  );

  const handleMarkAllRead = useCallback(() => {
    if (!user?.id) return;
    for (const item of items) readIdsRef.current.add(item.id);
    saveMemberReadIds(user.id, readIdsRef.current);
    setReadVersion((v) => v + 1);
  }, [user?.id, items]);

  if (!user) return null;

  return (
    <NotificationBell
      items={items}
      unreadCount={unreadCount}
      syncing={syncing}
      headerTitle="Notifications"
      ariaLabel="Member notifications"
      buttonLabel={showLabel ? 'Notifications' : undefined}
      emptyMessage="No booking updates or studio notices yet."
      onSync={() => {
        void syncMemberNotifs(true);
        void refreshProfile();
      }}
      onMarkRead={handleMarkRead}
      onMarkAllRead={handleMarkAllRead}
    />
  );
}
