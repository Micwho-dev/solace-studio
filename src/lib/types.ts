export type UserRole = 'admin' | 'user';
export const CLASS_CATEGORIES = [
  'Muscle Building',
  'Yoga',
  'Calisthenics',
  'Pilates',
  'Strength',
  'HIIT',
  'Mobility',
] as const;
export type ClassCategory = (typeof CLASS_CATEGORIES)[number];
export type ClassLevel = 'beginner' | 'intermediate' | 'advanced';
export type ScheduleStatus = 'scheduled' | 'cancelled' | 'completed';
export type BookingStatus = 'booked' | 'cancelled' | 'attended' | 'no_show';

export interface MembershipPlan {
  id: string;
  name: string;
  price_php: number;
  duration_days: number;
  monthly_class_limit: number | null;
  description: string;
  is_active: boolean;
  created_at: string;
}

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  membership_plan_id: string | null;
  membership_started_on: string | null;
  preferred_category: ClassCategory | null;
  created_at: string;
  membership_plans?: MembershipPlan | null;
}

export interface Trainer {
  id: string;
  full_name: string;
  specialty: string;
  bio: string;
  is_active: boolean;
  created_at: string;
}

export interface StudioClass {
  id: string;
  title: string;
  category: ClassCategory;
  description: string;
  level: ClassLevel;
  duration_minutes: number;
}

export interface ClassSchedule {
  id: string;
  class_id: string;
  trainer_id: string;
  starts_at: string;
  capacity: number;
  room: string;
  status: ScheduleStatus;
}

export interface ClassAvailability {
  schedule_id: string;
  class_id: string;
  trainer_id: string;
  title: string;
  category: ClassCategory;
  description: string;
  level: ClassLevel;
  duration_minutes: number;
  trainer_name: string;
  trainer_specialty: string;
  starts_at: string;
  capacity: number;
  room: string;
  status: ScheduleStatus;
  booked_count: number;
  spots_left: number;
}

export interface Booking {
  id: string;
  profile_id: string;
  class_schedule_id: string;
  status: BookingStatus;
  booked_at: string;
}

export interface DashboardSummary {
  active_members: number;
  bookings_today: number;
  upcoming_classes_week: number;
  fill_rate_pct: number;
  revenue_estimate_php: number;
}
