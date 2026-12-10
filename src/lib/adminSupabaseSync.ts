import { supabase, isSupabaseConfigured } from './supabase';
import { formatMinutes12h, getManilaNowParts, SITE } from './siteConfig';
import type { ClassCategory, ClassLevel } from './types';
import type {
  AdminBooking,
  AdminBookingStatus,
  AdminCoach,
  AdminMember,
  AdminPayment,
  AdminPlan,
  AdminScheduleClass,
  MemberStatus,
} from './adminMockData';

export interface AdminNotification {
  id: string;
  type: 'booking' | 'cancellation' | 'member';
  title: string;
  message: string;
  memberName: string;
  memberEmail: string;
  classTitle?: string;
  createdAt: string; // ISO
  read: boolean;
  linkTo: string;
}

export interface LiveAdminSnapshot {
  plans: AdminPlan[];
  coaches: AdminCoach[];
  classes: AdminScheduleClass[];
  members: AdminMember[];
  bookings: AdminBooking[];
  payments: AdminPayment[];
  rawBookingIsoById: Record<string, string>;
  rawMemberCreatedById: Record<string, string>;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(id: string | null | undefined): boolean {
  return Boolean(id && UUID_RE.test(id));
}

const KNOWN_DISCIPLINES: ClassCategory[] = [
  'Muscle Building',
  'Yoga',
  'Calisthenics',
  'Pilates',
  'HIIT',
  'Mobility',
  'Strength',
];

function inferDiscipline(text: string | null | undefined): ClassCategory {
  const lower = (text ?? '').toLowerCase();
  for (const d of KNOWN_DISCIPLINES) {
    if (lower.includes(d.toLowerCase())) return d;
  }
  if (lower.includes('hypertrophy') || lower.includes('barbell')) return 'Muscle Building';
  if (lower.includes('vinyasa') || lower.includes('yin') || lower.includes('breath')) return 'Yoga';
  if (lower.includes('ring') || lower.includes('bodyweight')) return 'Calisthenics';
  if (lower.includes('core') || lower.includes('reformer')) return 'Pilates';
  if (lower.includes('interval') || lower.includes('conditioning')) return 'HIIT';
  return 'Mobility';
}

function mapDbBookingStatus(status: string): AdminBookingStatus {
  switch (status) {
    case 'attended':
      return 'Attended';
    case 'cancelled':
      return 'Cancelled';
    case 'no_show':
      return 'No-show';
    default:
      return 'Booked';
  }
}

export function mapAdminToDbBookingStatus(
  status: AdminBookingStatus
): 'booked' | 'attended' | 'cancelled' | 'no_show' {
  switch (status) {
    case 'Attended':
      return 'attended';
    case 'Cancelled':
      return 'cancelled';
    case 'No-show':
      return 'no_show';
    default:
      return 'booked';
  }
}

function formatManilaDateTimeShort(iso: string): string {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return iso.slice(0, 16).replace('T', ' ');
  const parts = getManilaNowParts(ms);
  const hh = String(Math.floor(parts.minutesOfDay / 60)).padStart(2, '0');
  const mm = String(parts.minutesOfDay % 60).padStart(2, '0');
  return `${parts.dateStr} ${hh}:${mm}`;
}

function addDaysToYmd(ymd: string, days: number): string {
  const ms = Date.parse(`${ymd}T00:00:00Z`);
  if (!Number.isFinite(ms)) return ymd;
  return new Date(ms + days * 86400000).toISOString().slice(0, 10);
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (
    parts
      .slice(0, 2)
      .map((p) => p[0] ?? '')
      .join('')
      .toUpperCase() || 'CO'
  );
}

export interface LiveAdminSnapshotResult {
  snapshot: LiveAdminSnapshot | null;
  error?: string;
}

export async function fetchLiveAdminSnapshot(): Promise<LiveAdminSnapshotResult> {
  if (!isSupabaseConfigured) return { snapshot: null };

  const [plansRes, trainersRes, classesRes, schedulesRes, profilesRes, bookingsRes] =
    await Promise.all([
      supabase
        .from('membership_plans')
        .select('id, name, price_php, duration_days, monthly_class_limit, description, is_active')
        .order('price_php', { ascending: true }),
      supabase
        .from('trainers')
        .select('id, full_name, specialty, bio, is_active')
        .order('full_name', { ascending: true }),
      supabase
        .from('classes')
        .select('id, title, category, description, level, duration_minutes'),
      supabase
        .from('class_schedules')
        .select('id, class_id, trainer_id, starts_at, capacity, room, status')
        .order('starts_at', { ascending: true }),
      supabase
        .from('profiles')
        .select(
          'id, full_name, email, phone, role, membership_plan_id, membership_started_on, preferred_category, created_at'
        )
        .order('created_at', { ascending: false }),
      supabase
        .from('bookings')
        .select('id, profile_id, class_schedule_id, status, booked_at')
        .order('booked_at', { ascending: false }),
    ]);

  const firstErr =
    plansRes.error ||
    trainersRes.error ||
    classesRes.error ||
    schedulesRes.error ||
    profilesRes.error ||
    bookingsRes.error;

  if (firstErr) {
    return { snapshot: null, error: firstErr.message };
  }

  const todayManila = getManilaNowParts(Date.now()).dateStr;
  const rawBookingIsoById: Record<string, string> = {};
  const rawMemberCreatedById: Record<string, string> = {};

  const dbPlans = (plansRes.data ?? []) as Array<{
    id: string;
    name: string;
    price_php: number;
    duration_days: number;
    monthly_class_limit: number | null;
    description: string;
    is_active: boolean;
  }>;

  const plans: AdminPlan[] = dbPlans.map((p, idx) => ({
    id: p.id,
    name: p.name,
    pricePhp: Number(p.price_php),
    durationDays: p.duration_days,
    classesPerPeriod: p.monthly_class_limit,
    description: p.description ?? '',
    isActive: p.is_active,
    isArchived: !p.is_active && p.name.toLowerCase().includes('legacy'),
    sortOrder: idx + 1,
  }));
  const planById = new Map(plans.map((p) => [p.id, p]));

  const dbTrainers = (trainersRes.data ?? []) as Array<{
    id: string;
    full_name: string;
    specialty: string;
    bio: string;
    is_active: boolean;
  }>;
  const trainerById = new Map(dbTrainers.map((t) => [t.id, t]));

  const dbClassesCatalog = (classesRes.data ?? []) as Array<{
    id: string;
    title: string;
    category: string;
    description: string;
    level: ClassLevel;
    duration_minutes: number;
  }>;
  const catalogClassById = new Map(dbClassesCatalog.map((c) => [c.id, c]));

  const dbSchedules = (schedulesRes.data ?? []) as Array<{
    id: string;
    class_id: string;
    trainer_id: string;
    starts_at: string;
    capacity: number;
    room: string;
    status: string;
  }>;

  const dbBookings = (bookingsRes.data ?? []) as Array<{
    id: string;
    profile_id: string;
    class_schedule_id: string;
    status: string;
    booked_at: string;
  }>;

  const confirmedCountBySchedule = new Map<string, number>();
  const confirmedCountByProfile = new Map<string, number>();
  const latestVisitByProfile = new Map<string, string>();

  for (const b of dbBookings) {
    if (b.status === 'booked' || b.status === 'attended') {
      confirmedCountBySchedule.set(
        b.class_schedule_id,
        (confirmedCountBySchedule.get(b.class_schedule_id) ?? 0) + 1
      );
      confirmedCountByProfile.set(
        b.profile_id,
        (confirmedCountByProfile.get(b.profile_id) ?? 0) + 1
      );
    }
    const visitYmd = getManilaNowParts(Date.parse(b.booked_at) || Date.now()).dateStr;
    const prev = latestVisitByProfile.get(b.profile_id);
    if (!prev || visitYmd > prev) {
      latestVisitByProfile.set(b.profile_id, visitYmd);
    }
  }

  const classCountByTrainer = new Map<string, number>();
  for (const s of dbSchedules) {
    if (s.status !== 'cancelled') {
      classCountByTrainer.set(s.trainer_id, (classCountByTrainer.get(s.trainer_id) ?? 0) + 1);
    }
  }

  const coaches: AdminCoach[] = dbTrainers.map((t) => {
    const primary = inferDiscipline(t.specialty);
    return {
      id: t.id,
      name: t.full_name,
      email: `${t.full_name.toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.+|\.+$/g, '')}@solace.studio`,
      discipline: primary,
      disciplines: [primary, inferDiscipline(t.bio)],
      bio: t.bio || t.specialty,
      initials: initialsOf(t.full_name),
      weeklyClasses: classCountByTrainer.get(t.id) ?? 2,
      availability: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      shiftStart: SITE.hours.open,
      shiftEnd: SITE.hours.close,
      onLeaveDates: [],
      isActive: t.is_active,
      active: t.is_active,
    };
  });

  const classes: AdminScheduleClass[] = dbSchedules.map((s) => {
    const clsMeta = catalogClassById.get(s.class_id);
    const trMeta = trainerById.get(s.trainer_id);
    const startMs = Date.parse(s.starts_at) || Date.now();
    const duration = clsMeta?.duration_minutes ?? 55;
    const endMs = startMs + duration * 60000;
    const manilaStart = getManilaNowParts(startMs);
    const isToday = manilaStart.dateStr === todayManila;
    const dayLabel = isToday ? 'Today' : manilaStart.weekdayShort;
    const clsStatus =
      s.status === 'cancelled'
        ? 'Cancelled'
        : s.status === 'completed'
          ? 'Completed'
          : 'Scheduled';

    return {
      id: s.id,
      title: clsMeta?.title ?? 'Studio Class',
      discipline: (clsMeta?.category as ClassCategory) ?? 'Mobility',
      level: clsMeta?.level ?? 'beginner',
      coachId: s.trainer_id,
      substituteCoachId: null,
      coachName: trMeta?.full_name ?? 'Studio Coach',
      coachStatus: trMeta?.is_active === false ? 'unavailable' : 'on_duty',
      room: s.room,
      dayIndex: manilaStart.dayIndex,
      dayLabel,
      classDate: manilaStart.dateStr,
      timeLabel: formatMinutes12h(manilaStart.minutesOfDay),
      startTime: new Date(startMs).toISOString(),
      endTime: new Date(endMs).toISOString(),
      durationMinutes: duration,
      capacity: s.capacity,
      bookedCount: confirmedCountBySchedule.get(s.id) ?? 0,
      waitlistEnabled: true,
      waitlistCount: 0,
      cancelWindowHours: 2,
      recurring: true,
      status: clsStatus,
      isToday,
    };
  });
  const classById = new Map(classes.map((c) => [c.id, c]));

  const dbProfiles = (profilesRes.data ?? []) as Array<{
    id: string;
    full_name: string;
    email: string;
    phone: string | null;
    role: string;
    membership_plan_id: string | null;
    membership_started_on: string | null;
    preferred_category: ClassCategory | null;
    created_at: string;
  }>;

  const profileById = new Map(dbProfiles.map((p) => [p.id, p]));

  const members: AdminMember[] = [];
  const payments: AdminPayment[] = [];

  for (const p of dbProfiles) {
    if (p.role === 'admin') continue;
    rawMemberCreatedById[p.id] = p.created_at;

    const plan = p.membership_plan_id ? planById.get(p.membership_plan_id) : undefined;
    const joinDate = getManilaNowParts(Date.parse(p.created_at) || Date.now()).dateStr;
    const startedOn = p.membership_started_on;

    let status: MemberStatus = 'Not activated';
    let expiresOn = joinDate;

    if (plan && startedOn) {
      expiresOn = addDaysToYmd(startedOn, plan.durationDays);
      if (expiresOn < todayManila) {
        status = 'Expired';
      } else {
        const diffDays = Math.ceil(
          (Date.parse(`${expiresOn}T00:00:00Z`) - Date.parse(`${todayManila}T00:00:00Z`)) /
            86400000
        );
        status = diffDays <= 7 ? 'Expiring' : 'Active';
      }
    }

    members.push({
      id: p.id,
      name: p.full_name,
      email: p.email,
      phone: p.phone ?? '—',
      planId: plan?.id ?? '',
      planName: plan?.name ?? 'No plan selected',
      status,
      classesUsed: confirmedCountByProfile.get(p.id) ?? 0,
      classesLimit: plan?.classesPerPeriod ?? null,
      joinDate,
      lastVisit: latestVisitByProfile.get(p.id) ?? startedOn ?? joinDate,
      expiresOn,
      trainingProfile: {
        bodyType: 'athletic',
        goals: [
          p.preferred_category === 'Muscle Building'
            ? 'build-muscle'
            : p.preferred_category === 'HIIT'
              ? 'improve-conditioning'
              : 'move-without-pain',
        ],
        level: 'Beginner',
      },
      notes: [],
    });

    if (plan) {
      payments.push({
        id: `pay-sb-${p.id.slice(0, 8)}`,
        date: startedOn ?? joinDate,
        memberId: p.id,
        memberName: p.full_name,
        planName: plan.name,
        amountPhp: plan.pricePhp,
        method: 'GCash',
        status: startedOn ? 'Paid' : 'Pending',
        receiptNo: `SOL-LIVE-${p.id.slice(0, 6).toUpperCase()}`,
      });
    }
  }

  const bookings: AdminBooking[] = dbBookings.map((b) => {
    rawBookingIsoById[b.id] = b.booked_at;
    const prof = profileById.get(b.profile_id);
    const cls = classById.get(b.class_schedule_id);
    return {
      id: b.id,
      memberId: b.profile_id,
      memberName: prof?.full_name ?? 'Studio Member',
      memberEmail: prof?.email ?? '—',
      classId: b.class_schedule_id,
      classTitle: cls?.title ?? 'Studio Session',
      discipline: cls?.discipline ?? 'Mobility',
      dateTimeLabel: cls ? `${cls.dayLabel} · ${cls.timeLabel}` : 'Scheduled',
      status: mapDbBookingStatus(b.status),
      bookedAt: formatManilaDateTimeShort(b.booked_at),
    };
  });

  return {
    snapshot: {
      plans,
      coaches,
      classes,
      members,
      bookings,
      payments,
      rawBookingIsoById,
      rawMemberCreatedById,
    },
  };
}

export async function syncBookingStatusToDb(
  bookingId: string,
  status: AdminBookingStatus
): Promise<string | null> {
  if (!isSupabaseConfigured || !isUuid(bookingId)) return null;
  const { error } = await supabase
    .from('bookings')
    .update({ status: mapAdminToDbBookingStatus(status) })
    .eq('id', bookingId);
  return error ? error.message : null;
}

export async function syncMoveBookingToDb(
  bookingId: string,
  newScheduleId: string
): Promise<string | null> {
  if (!isSupabaseConfigured || !isUuid(bookingId) || !isUuid(newScheduleId)) return null;
  const { error } = await supabase
    .from('bookings')
    .update({ class_schedule_id: newScheduleId, status: 'booked' })
    .eq('id', bookingId);
  return error ? error.message : null;
}

export async function syncAddBookingToDb(
  memberId: string,
  scheduleId: string
): Promise<string | null> {
  if (!isSupabaseConfigured || !isUuid(memberId) || !isUuid(scheduleId)) return null;
  const { error } = await supabase.from('bookings').upsert(
    {
      profile_id: memberId,
      class_schedule_id: scheduleId,
      status: 'booked',
      booked_at: new Date().toISOString(),
    },
    { onConflict: 'profile_id,class_schedule_id' }
  );
  return error ? error.message : null;
}

export async function syncMemberProfileToDb(
  memberId: string,
  patch: {
    full_name?: string;
    email?: string;
    phone?: string | null;
    membership_plan_id?: string | null;
    membership_started_on?: string | null;
  }
): Promise<string | null> {
  if (!isSupabaseConfigured || !isUuid(memberId)) return null;
  const { error } = await supabase.from('profiles').update(patch).eq('id', memberId);
  return error ? error.message : null;
}

export async function syncDeleteMemberFromDb(memberId: string): Promise<string | null> {
  if (!isSupabaseConfigured || !isUuid(memberId)) return null;
  const { error } = await supabase.from('profiles').delete().eq('id', memberId);
  return error ? error.message : null;
}

export async function syncPlanToDb(plan: AdminPlan): Promise<string | null> {
  if (!isSupabaseConfigured || !isUuid(plan.id)) return null;
  const { error } = await supabase
    .from('membership_plans')
    .update({
      name: plan.name,
      price_php: plan.pricePhp,
      duration_days: plan.durationDays,
      monthly_class_limit: plan.classesPerPeriod,
      description: plan.description,
      is_active: plan.isActive,
    })
    .eq('id', plan.id);
  return error ? error.message : null;
}

export async function syncCoachToDb(coach: AdminCoach): Promise<string | null> {
  if (!isSupabaseConfigured || !isUuid(coach.id)) return null;
  const { error } = await supabase
    .from('trainers')
    .update({
      full_name: coach.name,
      specialty: coach.discipline,
      bio: coach.bio,
      is_active: coach.isActive,
    })
    .eq('id', coach.id);
  return error ? error.message : null;
}

export async function syncScheduleToDb(cls: AdminScheduleClass): Promise<string | null> {
  if (!isSupabaseConfigured || !isUuid(cls.id)) return null;
  const dbStatus =
    cls.status === 'Cancelled'
      ? 'cancelled'
      : cls.status === 'Completed'
        ? 'completed'
        : 'scheduled';
  const payload: {
    starts_at: string;
    capacity: number;
    room: string;
    status: string;
    trainer_id?: string;
  } = {
    starts_at: cls.startTime,
    capacity: cls.capacity,
    room: cls.room,
    status: dbStatus,
  };
  if (isUuid(cls.coachId)) {
    payload.trainer_id = cls.coachId;
  }
  const { error } = await supabase.from('class_schedules').update(payload).eq('id', cls.id);
  return error ? error.message : null;
}
