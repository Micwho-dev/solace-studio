import type { ClassCategory, ClassLevel } from './types';
import type { BodyTypeId, TrainingGoalId } from './bodyTypeMatching';
import type { TrackLevel } from './trainingTracks';
import {
  formatMinutes12h,
  formatStudioHoursRange,
  getManilaNowParts,
  parseHHMM,
  SITE,
  type SpecialHoursEntry,
  type StudioHoursConfig,
} from './siteConfig';

export type MemberStatus =
  | 'Active'
  | 'Expiring'
  | 'Expired'
  | 'Frozen'
  | 'Not activated';

export type AdminBookingStatus =
  | 'Booked'
  | 'Attended'
  | 'Cancelled'
  | 'No-show'
  | 'Waitlist';

export type PaymentMethod = 'GCash' | 'Card' | 'Bank Transfer' | 'Cash';
export type PaymentStatus = 'Paid' | 'Refunded' | 'Pending';
export type AnnouncementStatus = 'Published' | 'Scheduled' | 'Draft';

export interface AdminMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  planId: string;
  planName: string;
  status: MemberStatus;
  classesUsed: number;
  classesLimit: number | null;
  joinDate: string;
  lastVisit: string;
  expiresOn: string;
  trainingProfile: {
    bodyType: BodyTypeId;
    goals: TrainingGoalId[];
    level: TrackLevel;
  };
  notes: string[];
}

export interface AdminPlan {
  id: string;
  name: string;
  pricePhp: number;
  durationDays: number;
  classesPerPeriod: number | null;
  description: string;
  isActive: boolean;
  isArchived?: boolean;
  sortOrder: number;
}

export type CoachSessionStatus = 'on_duty' | 'not_arrived' | 'unavailable';

export interface AdminCheckInRecord {
  id: string;
  memberId: string;
  classId: string;
  coachId: string;
  checkedInAt: string;
  checkedInBy: string;
}

export interface AdminCoach {
  id: string;
  name: string;
  email: string;
  discipline: ClassCategory;
  disciplines: ClassCategory[];
  bio: string;
  initials: string;
  weeklyClasses: number;
  availability: string[];
  shiftStart?: string; // HH:MM within studio hours
  shiftEnd?: string; // HH:MM within studio hours
  onLeaveDates: string[];
  isActive: boolean;
  active: boolean;
}

export interface AdminScheduleClass {
  id: string;
  title: string;
  discipline: ClassCategory;
  level: ClassLevel;
  coachId: string;
  substituteCoachId: string | null;
  coachName: string;
  coachStatus: CoachSessionStatus;
  room: string;
  dayIndex: number; // 0 = Mon .. 6 = Sun
  dayLabel: string;
  classDate: string; // YYYY-MM-DD
  timeLabel: string;
  startTime: string; // ISO string
  endTime: string; // ISO string
  durationMinutes: number;
  capacity: number; // 8-16
  bookedCount: number;
  waitlistEnabled: boolean;
  waitlistCount: number;
  cancelWindowHours: number;
  recurring: boolean;
  status: 'Scheduled' | 'Cancelled' | 'Completed';
  isToday?: boolean;
}

export interface AdminBooking {
  id: string;
  memberId: string;
  memberName: string;
  memberEmail: string;
  classId: string;
  classTitle: string;
  discipline: ClassCategory;
  dateTimeLabel: string;
  status: AdminBookingStatus;
  bookedAt: string;
}

export interface AdminPayment {
  id: string;
  date: string;
  memberId: string;
  memberName: string;
  planName: string;
  amountPhp: number;
  method: PaymentMethod;
  status: PaymentStatus;
  receiptNo: string;
}

export interface AdminAnnouncement {
  id: string;
  title: string;
  body: string;
  audience: string; // 'All members' | plan name | discipline
  status: AnnouncementStatus;
  publishAt: string;
  createdAt: string;
}

export interface StudioSettings {
  studioName: string;
  address: string;
  hours: string;
  operatingHours: StudioHoursConfig;
  specialHours: SpecialHoursEntry[];
  mapsUrl: string;
  cancelWindowHours: number;
  bookingCutoffMinutes: number;
  defaultCapacity: number;
  waitlistDefault: boolean;
  admins: Array<{ id: string; name: string; email: string; role: string }>;
  templates: {
    bookingConfirmed: string;
    waitlistPromoted: string;
    renewalReminder: string;
  };
}

export const INITIAL_ADMIN_PLANS: AdminPlan[] = [
  {
    id: 'plan-dropin',
    name: 'Drop-In Pass',
    pricePhp: 299,
    durationDays: 14,
    classesPerPeriod: 1,
    description: 'Single guided studio session valid for 14 days. Ideal for first-time guests.',
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'plan-starter4',
    name: 'Starter 4',
    pricePhp: 899,
    durationDays: 30,
    classesPerPeriod: 4,
    description: 'Four classes per month across any discipline. A steady weekly ritual.',
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'plan-studio8',
    name: 'Studio 8',
    pricePhp: 1499,
    durationDays: 30,
    classesPerPeriod: 8,
    description: 'Eight classes per month with priority access to morning and sunset slots.',
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'plan-unlimited',
    name: 'Solace Unlimited',
    pricePhp: 2199,
    durationDays: 30,
    classesPerPeriod: null,
    description: 'Unlimited monthly access across Muscle Building, Yoga, Calisthenics, Pilates, HIIT, and Mobility.',
    isActive: true,
    sortOrder: 4,
  },
];

const TODAY_LOCAL = new Date();
function formatLocalDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
export const TODAY_DATE_STR = formatLocalDate(TODAY_LOCAL);
const TODAY_WEEKDAY_IDX = (TODAY_LOCAL.getDay() + 6) % 7; // Mon=0 .. Sun=6
const TODAY_WEEKDAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][TODAY_WEEKDAY_IDX];

export const INITIAL_ADMIN_COACHES: AdminCoach[] = [
  {
    id: 'coach-sora',
    name: 'Sora Takahashi',
    email: 'sora@solace.studio',
    discipline: 'Muscle Building',
    disciplines: ['Muscle Building', 'HIIT'],
    bio: 'Coaches progressive barbell, dumbbell, and tempo hypertrophy cycles with clean joint mechanics.',
    initials: 'ST',
    weeklyClasses: 6,
    availability: ['Mon', 'Tue', 'Wed', 'Thu', 'Sat'],
    onLeaveDates: [],
    isActive: true,
    active: true,
  },
  {
    id: 'coach-elena',
    name: 'Elena Navarro',
    email: 'elena@solace.studio',
    discipline: 'Yoga',
    disciplines: ['Yoga', 'Mobility'],
    bio: 'Vinyasa and candlelit yin teacher focused on breath cadence and unhurried alignment.',
    initials: 'EN',
    weeklyClasses: 6,
    availability: ['Mon', 'Wed', 'Fri', 'Sun'],
    onLeaveDates: [TODAY_DATE_STR], // Unavailable today so substitute coach flow is testable immediately
    isActive: true,
    active: true,
  },
  {
    id: 'coach-mateo',
    name: 'Mateo Villanueva',
    email: 'mateo@solace.studio',
    discipline: 'Calisthenics',
    disciplines: ['Calisthenics', 'Pilates'],
    bio: 'Blends gymnastic rings, bodyweight strength progressions, push-up ladders, and handstand balance.',
    initials: 'MV',
    weeklyClasses: 5,
    availability: ['Tue', 'Wed', 'Fri', 'Sat'],
    onLeaveDates: [],
    isActive: true,
    active: true,
  },
  {
    id: 'coach-camille',
    name: 'Camille Reyes',
    email: 'camille@solace.studio',
    discipline: 'Pilates',
    disciplines: ['Pilates', 'Yoga', 'Calisthenics', 'Mobility'],
    bio: 'Precision mat core specialist teaching deep transverse abdominis bracing and postural control.',
    initials: 'CR',
    weeklyClasses: 5,
    availability: ['Mon', 'Tue', 'Wed', 'Thu', 'Sun'],
    onLeaveDates: [],
    isActive: true,
    active: true,
  },
  {
    id: 'coach-dante',
    name: 'Dante Mercado',
    email: 'dante@solace.studio',
    discipline: 'HIIT',
    disciplines: ['HIIT', 'Muscle Building', 'Calisthenics'],
    bio: 'Low-impact metabolic conditioning coach balancing sustainable wattage and joint-friendly intervals.',
    initials: 'DM',
    weeklyClasses: 4,
    availability: ['Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    onLeaveDates: [],
    isActive: true,
    active: true,
  },
  {
    id: 'coach-linnea',
    name: 'Linnea Cruz',
    email: 'linnea@solace.studio',
    discipline: 'Mobility',
    disciplines: ['Mobility', 'Yoga', 'Pilates'],
    bio: 'Kinstretch and CARs practitioner focused on active end-range shoulder, spine, and hip control.',
    initials: 'LC',
    weeklyClasses: 4,
    availability: ['Wed', 'Fri', 'Sat', 'Sun'],
    onLeaveDates: [],
    isActive: true,
    active: true,
  },
];

const FIRST_NAMES = [
  'Andrei', 'Bianca', 'Carlo', 'Danica', 'Rafael', 'Hannah', 'Miguel', 'Katrina',
  'Paolo', 'Clarisse', 'Gabriel', 'Isabel', 'Enzo', 'Nadine', 'Jericho', 'Trisha',
  'Marco', 'Samira', 'Anton', 'Bea', 'Nathan', 'Celine', 'Victor', 'Tessa',
  'Kenji', 'Marisol', 'Joshua', 'Pauline', 'Lorenzo', 'Rhea', 'Tomas', 'Aira',
  'Lucas', 'Denise', 'Seb', 'Gia', 'Christian', 'Kaye', 'Andre', 'Mikaela',
];

const LAST_NAMES = [
  'Santos', 'Reyes', 'Cruz', 'Mendoza', 'Garcia', 'Dela Cruz', 'Bautista', 'Ocampo',
  'Torres', 'Navarro', 'Aquino', 'Ramos', 'Castillo', 'Morales', 'Lim', 'Tan',
  'Villar', 'Alvarez', 'Pascual', 'Salazar', 'Magno', 'Velasco', 'Lazaro', 'Mercado',
  'Rivera', 'Flores', 'Soriano', 'Gomez', 'Valdez', 'Dizon', 'De Guzman', 'Sy',
  'Quizon', 'Padilla', 'Esteban', 'Lozano', 'Cabrera', 'Pangilinan', 'Pineda', 'Yap',
];

const BODY_CYCLE: BodyTypeId[] = ['lean', 'athletic', 'solid'];
const LEVEL_CYCLE: TrackLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
const GOAL_PRESETS: TrainingGoalId[][] = [
  ['build-strength', 'build-muscle'],
  ['improve-flexibility', 'relaxation-and-recovery'],
  ['core-and-posture', 'move-without-pain'],
  ['improve-conditioning', 'build-strength'],
];

export const INITIAL_ADMIN_MEMBERS: AdminMember[] = FIRST_NAMES.map((fn, i) => {
  const fullName = `${fn} ${LAST_NAMES[i]}`;
  const slug = `${fn}.${LAST_NAMES[i]}`.toLowerCase().replace(/[^a-z.]/g, '');
  const plan =
    INITIAL_ADMIN_PLANS[
      i % 9 === 0 ? 0 : i % 3 === 0 ? 3 : i % 2 === 0 ? 2 : 1
    ];
  const status: MemberStatus =
    i === 3 || i === 14
      ? 'Not activated'
      : i % 13 === 0
        ? 'Frozen'
        : i % 11 === 0
          ? 'Expired'
          : i % 5 === 0
            ? 'Expiring'
            : 'Active';
  const limit = plan.classesPerPeriod;
  const used =
    status === 'Not activated'
      ? 0
      : limit === null
        ? 4 + (i % 10)
        : Math.min(limit, 1 + (i % limit));
  const joinDay = String(1 + ((i * 2) % 27)).padStart(2, '0');
  const joinMonth = i < 10 ? '2026-12' : i < 24 ? '2026-11' : '2026-10';
  const lastDay = String(1 + ((i + 4) % 9)).padStart(2, '0');

  return {
    id: `mem-${String(i + 1).padStart(2, '0')}`,
    name: fullName,
    email: `${slug}@example.com`,
    phone: `+63 9${17 + (i % 8)} ${210 + i * 7} ${1020 + i * 19}`,
    planId: plan.id,
    planName: plan.name,
    status,
    classesUsed: used,
    classesLimit: limit,
    joinDate: `${joinMonth}-${joinDay}`,
    lastVisit: status === 'Not activated' ? 'Never' : `2026-12-${lastDay}`,
    expiresOn: status === 'Expiring' ? '2026-12-13' : status === 'Expired' ? '2026-12-02' : '2027-01-08',
    trainingProfile: {
      bodyType: BODY_CYCLE[i % 3],
      goals: GOAL_PRESETS[i % GOAL_PRESETS.length],
      level: LEVEL_CYCLE[i % 3],
    },
    notes:
      i % 4 === 0
        ? ['Prefers morning sessions; wrist wrap checked for parallettes.']
        : [],
  };
});

const CLASS_TEMPLATES: Array<{
  title: string;
  discipline: ClassCategory;
  level: ClassLevel;
  coachId: string;
  room: string;
  duration: number;
  capacity: number;
}> = [
  { title: 'Strength & Hypertrophy Lab', discipline: 'Muscle Building', level: 'beginner', coachId: 'coach-sora', room: 'Studio C · Stone', duration: 60, capacity: 12 },
  { title: 'Morning Slow Flow', discipline: 'Yoga', level: 'beginner', coachId: 'coach-elena', room: 'Room A · Linen', duration: 60, capacity: 16 },
  { title: 'Rings & Bodyweight Practice', discipline: 'Calisthenics', level: 'intermediate', coachId: 'coach-mateo', room: 'Studio C · Stone', duration: 60, capacity: 10 },
  { title: 'Sculpt & Lengthen Mat', discipline: 'Pilates', level: 'beginner', coachId: 'coach-camille', room: 'Room B · Cedar', duration: 50, capacity: 14 },
  { title: 'Low-Impact Pulse Intervals', discipline: 'HIIT', level: 'intermediate', coachId: 'coach-dante', room: 'Studio C · Stone', duration: 50, capacity: 14 },
  { title: 'Joint Space & Reset', discipline: 'Mobility', level: 'beginner', coachId: 'coach-linnea', room: 'Room A · Linen', duration: 50, capacity: 12 },
  { title: 'Hypertrophy Upper/Lower', discipline: 'Muscle Building', level: 'intermediate', coachId: 'coach-sora', room: 'Studio C · Stone', duration: 60, capacity: 12 },
  { title: 'Candlelit Yin Restore', discipline: 'Yoga', level: 'beginner', coachId: 'coach-elena', room: 'Room B · Cedar', duration: 60, capacity: 16 },
  { title: 'Handstand & Straight-Arm Prep', discipline: 'Calisthenics', level: 'advanced', coachId: 'coach-mateo', room: 'Studio C · Stone', duration: 60, capacity: 10 },
  { title: 'PAILs / RAILs Mobility', discipline: 'Mobility', level: 'advanced', coachId: 'coach-linnea', room: 'Room A · Linen', duration: 50, capacity: 10 },
];

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TIME_SLOTS = ['07:00 AM', '09:30 AM', '12:15 PM', '05:30 PM', '07:00 PM'];
const TIME_HOURS = [
  { h: 7, m: 0 },
  { h: 9, m: 30 },
  { h: 12, m: 15 },
  { h: 17, m: 30 },
  { h: 19, m: 0 },
];

// 30 classes across the week, including live today check-in test slots:
// - First today class (idx === 2): right in the active check-in window with coach on_duty
// - Second today class (idx === 9): right in the active window with coach not_arrived yet
// - Third today class (idx === 16): right in the active window with coach unavailable (on leave)
// - Fourth today class (idx === 23): unassigned coach (coachId: '')
// - Fifth today class (idx === 28): future window (+2h) or cancelled test
export const INITIAL_ADMIN_CLASSES: AdminScheduleClass[] = Array.from({ length: 30 }, (_, idx) => {
  const tpl = CLASS_TEMPLATES[idx % CLASS_TEMPLATES.length];
  const coach = INITIAL_ADMIN_COACHES.find((c) => c.id === tpl.coachId) ?? INITIAL_ADMIN_COACHES[0];
  const dayIndex = idx % 7;
  const slotIdx = Math.floor(idx / 7) % TIME_SLOTS.length;
  const isToday = dayIndex === TODAY_WEEKDAY_IDX;

  const dayOffset = dayIndex - TODAY_WEEKDAY_IDX;
  const dateObj = new Date(TODAY_LOCAL.getFullYear(), TODAY_LOCAL.getMonth(), TODAY_LOCAL.getDate() + dayOffset);
  const classDate = formatLocalDate(dateObj);

  const openMins = parseHHMM(SITE.hours.open);
  const closeMins = parseHHMM(SITE.hours.close);
  const maxStartMins = closeMins - tpl.duration;
  const manilaNow = getManilaNowParts();

  let startDate: Date;
  if (isToday && Math.floor(idx / 7) < 4) {
    const slotOrder = Math.floor(idx / 7);
    const offsetMins = slotOrder === 0 ? 5 : slotOrder === 1 ? 8 : slotOrder === 2 ? 12 : 75;
    // Clamp strictly within [05:00, 21:00 - duration] in Asia/Manila
    const rawTargetMins =
      manilaNow.minutesOfDay >= openMins && manilaNow.minutesOfDay <= maxStartMins
        ? manilaNow.minutesOfDay + offsetMins
        : openMins + slotOrder * 90;
    const clampedMins = Math.max(openMins, Math.min(maxStartMins, rawTargetMins));
    startDate = new Date(
      dateObj.getFullYear(),
      dateObj.getMonth(),
      dateObj.getDate(),
      Math.floor(clampedMins / 60),
      clampedMins % 60,
      0,
      0
    );
  } else {
    const hm = TIME_HOURS[slotIdx];
    const mins = Math.max(openMins, Math.min(maxStartMins, hm.h * 60 + hm.m));
    startDate = new Date(
      dateObj.getFullYear(),
      dateObj.getMonth(),
      dateObj.getDate(),
      Math.floor(mins / 60),
      mins % 60,
      0,
      0
    );
  }
  const endDate = new Date(startDate.getTime() + tpl.duration * 60000);
  const startLabel = formatMinutes12h(startDate.getHours() * 60 + startDate.getMinutes());

  const slotOrderToday = isToday ? Math.floor(idx / 7) : -1;
  const coachOnLeaveToday = coach.onLeaveDates.includes(classDate);

  // Configure realistic coach scenarios on today's slots so admin can test every rule
  let assignedCoachId = coach.id;
  let assignedCoachName = coach.name;
  let coachStatus: CoachSessionStatus = 'on_duty';

  if (isToday && slotOrderToday === 1) {
    // Coach assigned & active, but hasn't checked in yet
    coachStatus = 'not_arrived';
  } else if (isToday && slotOrderToday === 2) {
    // Force Elena (who is on leave today) onto this class to demonstrate Leave -> Assign Substitute Coach
    const elena = INITIAL_ADMIN_COACHES.find((c) => c.id === 'coach-elena') ?? coach;
    assignedCoachId = elena.id;
    assignedCoachName = elena.name;
    coachStatus = 'unavailable';
  } else if (isToday && slotOrderToday === 3) {
    // Upcoming class with no coach assigned yet
    assignedCoachId = '';
    assignedCoachName = 'Unassigned';
    coachStatus = 'unavailable';
  } else if (coachOnLeaveToday) {
    coachStatus = 'unavailable';
  }

  const isLow = idx === 5 || idx === 17 || idx === 25;
  const bookedCount = isLow
    ? 4
    : Math.min(tpl.capacity, Math.max(6, tpl.capacity - (idx % 4)));

  return {
    id: `cls-${String(idx + 1).padStart(2, '0')}`,
    title:
      isToday && slotOrderToday === 2
        ? 'Morning Slow Flow'
        : isToday && slotOrderToday === 0
          ? 'Rings & Bodyweight Practice'
          : tpl.title,
    discipline:
      isToday && slotOrderToday === 2
        ? 'Yoga'
        : isToday && slotOrderToday === 0
          ? 'Calisthenics'
          : tpl.discipline,
    level: tpl.level,
    coachId:
      isToday && slotOrderToday === 0
        ? 'coach-mateo'
        : assignedCoachId,
    substituteCoachId: null,
    coachName:
      isToday && slotOrderToday === 0
        ? 'Mateo Villanueva'
        : assignedCoachName,
    coachStatus:
      isToday && slotOrderToday === 0
        ? 'on_duty'
        : coachStatus,
    room: tpl.room,
    dayIndex,
    dayLabel: isToday ? TODAY_WEEKDAY_SHORT : WEEK_DAYS[dayIndex],
    classDate,
    timeLabel: isToday ? startLabel : TIME_SLOTS[slotIdx],
    startTime: startDate.toISOString(),
    endTime: endDate.toISOString(),
    durationMinutes: tpl.duration,
    capacity: tpl.capacity,
    bookedCount,
    waitlistEnabled: true,
    waitlistCount: bookedCount >= tpl.capacity ? 2 : 0,
    cancelWindowHours: 2,
    recurring: true,
    status: idx === 28 && !isToday ? 'Cancelled' : 'Scheduled',
    isToday,
  };
});

// 100 bookings across the 40 members & 30 classes + guaranteed today open-class coverage for quick lookup
const TODAY_OPEN_CLASSES = INITIAL_ADMIN_CLASSES.filter((c) => c.isToday && c.status === 'Scheduled');
const FIRST_OPEN_CLS = TODAY_OPEN_CLASSES[0] ?? INITIAL_ADMIN_CLASSES[0];
const SECOND_OPEN_CLS = TODAY_OPEN_CLASSES[1] ?? INITIAL_ADMIN_CLASSES[1];
const THIRD_OPEN_CLS = TODAY_OPEN_CLASSES[2] ?? INITIAL_ADMIN_CLASSES[2];

export const INITIAL_ADMIN_BOOKINGS: AdminBooking[] = (() => {
  const base: AdminBooking[] = Array.from({ length: 100 }, (_, i) => {
    const member = INITIAL_ADMIN_MEMBERS[i % INITIAL_ADMIN_MEMBERS.length];
    const cls = INITIAL_ADMIN_CLASSES[i % INITIAL_ADMIN_CLASSES.length];
    const status: AdminBookingStatus =
      i % 16 === 0
        ? 'Cancelled'
        : i % 19 === 0
          ? 'No-show'
          : i % 15 === 0
            ? 'Waitlist'
            : i < 38
              ? 'Attended'
              : 'Booked';
    const dayNum = String(1 + (i % 9)).padStart(2, '0');
    return {
      id: `bk-${String(i + 1).padStart(3, '0')}`,
      memberId: member.id,
      memberName: member.name,
      memberEmail: member.email,
      classId: cls.id,
      classTitle: cls.title,
      discipline: cls.discipline,
      dateTimeLabel: `${cls.dayLabel} · ${cls.timeLabel}`,
      status,
      bookedAt: `2026-12-${dayNum} ${String(7 + (i % 11)).padStart(2, '0')}:15`,
    };
  });

  // Ensure deterministic, clean test states for the top lookup members & today's roster:
  const mBianca = INITIAL_ADMIN_MEMBERS[1]; // Active
  const mCarlo = INITIAL_ADMIN_MEMBERS[2]; // Active (Already checked in to FIRST_OPEN_CLS)
  const mDanica = INITIAL_ADMIN_MEMBERS[3]; // Not activated (Booked in FIRST_OPEN_CLS, blocked until activated)
  const mRafael = INITIAL_ADMIN_MEMBERS[4]; // Expiring/Active — ensure booked in BOTH first & second open classes after coach toggled on duty
  const mHannah = INITIAL_ADMIN_MEMBERS[5]; // Expiring/Active

  const todayExtra: AdminBooking[] = [
    {
      id: 'bk-today-carlo',
      memberId: mCarlo.id,
      memberName: mCarlo.name,
      memberEmail: mCarlo.email,
      classId: FIRST_OPEN_CLS.id,
      classTitle: FIRST_OPEN_CLS.title,
      discipline: FIRST_OPEN_CLS.discipline,
      dateTimeLabel: `${FIRST_OPEN_CLS.dayLabel} · ${FIRST_OPEN_CLS.timeLabel}`,
      status: 'Attended',
      bookedAt: `${TODAY_DATE_STR} 08:15`,
    },
    {
      id: 'bk-today-bianca',
      memberId: mBianca.id,
      memberName: mBianca.name,
      memberEmail: mBianca.email,
      classId: FIRST_OPEN_CLS.id,
      classTitle: FIRST_OPEN_CLS.title,
      discipline: FIRST_OPEN_CLS.discipline,
      dateTimeLabel: `${FIRST_OPEN_CLS.dayLabel} · ${FIRST_OPEN_CLS.timeLabel}`,
      status: 'Booked',
      bookedAt: `${TODAY_DATE_STR} 08:20`,
    },
    {
      id: 'bk-today-danica',
      memberId: mDanica.id,
      memberName: mDanica.name,
      memberEmail: mDanica.email,
      classId: FIRST_OPEN_CLS.id,
      classTitle: FIRST_OPEN_CLS.title,
      discipline: FIRST_OPEN_CLS.discipline,
      dateTimeLabel: `${FIRST_OPEN_CLS.dayLabel} · ${FIRST_OPEN_CLS.timeLabel}`,
      status: 'Booked',
      bookedAt: `${TODAY_DATE_STR} 08:25`,
    },
    {
      id: 'bk-today-hannah',
      memberId: mHannah.id,
      memberName: mHannah.name,
      memberEmail: mHannah.email,
      classId: THIRD_OPEN_CLS.id,
      classTitle: THIRD_OPEN_CLS.title,
      discipline: THIRD_OPEN_CLS.discipline,
      dateTimeLabel: `${THIRD_OPEN_CLS.dayLabel} · ${THIRD_OPEN_CLS.timeLabel}`,
      status: 'Booked',
      bookedAt: `${TODAY_DATE_STR} 08:30`,
    },
    {
      id: 'bk-today-rafael-2',
      memberId: mRafael.id,
      memberName: mRafael.name,
      memberEmail: mRafael.email,
      classId: SECOND_OPEN_CLS.id,
      classTitle: SECOND_OPEN_CLS.title,
      discipline: SECOND_OPEN_CLS.discipline,
      dateTimeLabel: `${SECOND_OPEN_CLS.dayLabel} · ${SECOND_OPEN_CLS.timeLabel}`,
      status: 'Booked',
      bookedAt: `${TODAY_DATE_STR} 08:32`,
    },
  ];

  // Clear conflicting open-class bookings for those sample IDs from base array so each member's test case is crystal clear
  const cleaned = base.filter(
    (b) =>
      !(
        [mCarlo.id, mBianca.id, mDanica.id, mHannah.id].includes(b.memberId) &&
        b.classId === FIRST_OPEN_CLS.id
      )
  );
  return [...todayExtra, ...cleaned];
})();

export const INITIAL_ADMIN_CHECKINS: AdminCheckInRecord[] = [
  {
    id: 'chk-initial-carlo',
    memberId: INITIAL_ADMIN_MEMBERS[2].id,
    classId: FIRST_OPEN_CLS.id,
    coachId: FIRST_OPEN_CLS.coachId || 'coach-mateo',
    checkedInAt: new Date(Date.now() - 4 * 60000).toISOString(),
    checkedInBy: 'admin@solace.studio',
  },
];

const PAYMENT_METHODS: PaymentMethod[] = ['GCash', 'Card', 'Bank Transfer', 'Cash'];

export const INITIAL_ADMIN_PAYMENTS: AdminPayment[] = INITIAL_ADMIN_MEMBERS.map((m, idx) => {
  const plan = INITIAL_ADMIN_PLANS.find((p) => p.id === m.planId) ?? INITIAL_ADMIN_PLANS[1];
  const status: PaymentStatus =
    m.status === 'Not activated'
      ? 'Pending'
      : idx === 12 || idx === 27
        ? 'Refunded'
        : 'Paid';
  return {
    id: `pay-${String(idx + 1).padStart(3, '0')}`,
    date: `2026-12-${String(1 + (idx % 9)).padStart(2, '0')}`,
    memberId: m.id,
    memberName: m.name,
    planName: plan.name,
    amountPhp: plan.pricePhp,
    method: PAYMENT_METHODS[idx % PAYMENT_METHODS.length],
    status,
    receiptNo: `SOL-${20261200 + idx + 1}`,
  };
});

export const INITIAL_ADMIN_ANNOUNCEMENTS: AdminAnnouncement[] = [
  {
    id: 'ann-1',
    title: 'Saturday Workshop: Handstand Line & Wrist Prep',
    body: 'Join Coach Mateo this Saturday at 11:00 AM in Studio C for a 75-minute handstand alignment & parallette session. Reserve via Timetable.',
    audience: 'All members',
    status: 'Published',
    publishAt: '2026-12-08',
    createdAt: '2026-12-08',
  },
  {
    id: 'ann-2',
    title: 'Christmas Eve Studio Hours Notice',
    body: 'SOLACE City of Mati will run morning classes (5:00 AM – 12:00 PM) on Dec 24 and resume regular Mon–Sun hours on Dec 26.',
    audience: 'All members',
    status: 'Published',
    publishAt: '2026-12-09',
    createdAt: '2026-12-09',
  },
  {
    id: 'ann-3',
    title: 'New Gymnastic Rings Installed in Studio C',
    body: 'Six new wooden competition ring stations are now live for Calisthenics Beginner & Intermediate progressions.',
    audience: 'Calisthenics',
    status: 'Draft',
    publishAt: '2026-12-12',
    createdAt: '2026-12-09',
  },
];

export const INITIAL_STUDIO_SETTINGS: StudioSettings = {
  studioName: SITE.name,
  address: SITE.location.address,
  hours: formatStudioHoursRange(SITE.hours),
  operatingHours: { ...SITE.hours },
  specialHours: [],
  mapsUrl: SITE.location.mapUrl,
  cancelWindowHours: 2,
  bookingCutoffMinutes: 30,
  defaultCapacity: 12,
  waitlistDefault: true,
  admins: [
    { id: 'adm-1', name: 'Micwho (Studio Admin)', email: 'reguladanoelmico@gmail.com', role: 'Owner & Admin' },
    { id: 'adm-2', name: 'Linnea Cruz', email: 'linnea@solace.studio', role: 'Front Desk & Coach Lead' },
  ],
  templates: {
    bookingConfirmed: 'Your mat at SOLACE is reserved for {{class_title}} on {{date_time}}. Cancel free up to 2 hours prior (or by 9:00 PM the evening before for 5:00 AM–6:30 AM classes).',
    waitlistPromoted: 'A spot opened in {{class_title}} — your waitlist booking is now confirmed.',
    renewalReminder: 'Your {{plan_name}} cycle renews in 3 days. Keep your training cadence rolling cleanly.',
  },
};

// 30-day realistic daily bookings trend for the Dashboard chart
export const BOOKINGS_LAST_30_DAYS: Array<{ label: string; count: number }> = Array.from(
  { length: 30 },
  (_, idx) => {
    const wave = Math.round(14 + Math.sin(idx * 0.55) * 5 + (idx % 7 === 5 ? 6 : 0));
    return {
      label: `D-${29 - idx}`,
      count: Math.max(7, wave),
    };
  }
);

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>
): void {
  const escape = (val: string | number) => {
    const str = String(val);
    return str.includes(',') || str.includes('"') || str.includes('\n')
      ? `"${str.replace(/"/g, '""')}"`
      : str;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
