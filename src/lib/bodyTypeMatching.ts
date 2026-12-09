import type { TrackLevel } from './trainingTracks';
import type { ClassAvailability, ClassCategory } from './types';
import type { FigureBody } from '../components/landing/anatomyMeshBuilder';

export type BodyTypeId = 'lean' | 'athletic' | 'solid';

export type TrainingGoalId =
  | 'build-strength'
  | 'build-muscle'
  | 'improve-flexibility'
  | 'move-without-pain'
  | 'improve-conditioning'
  | 'core-and-posture'
  | 'relaxation-and-recovery';

export type ClassTag =
  | 'strength'
  | 'hypertrophy'
  | 'conditioning'
  | 'low-impact'
  | 'flexibility'
  | 'recovery'
  | 'core'
  | 'posture'
  | 'skill';

export interface BodyTypeSpec {
  id: BodyTypeId;
  label: string;
  technicalName: string;
  description: string;
  focus: string[];
  tracks: ClassCategory[];
  classTags: ClassTag[];
}

export const BODY_TYPES: BodyTypeSpec[] = [
  {
    id: 'lean',
    label: 'Lean Build',
    technicalName: 'Ectomorph',
    description:
      'Slim frame, narrower shoulders and hips, finds it harder to gain size, tends to burn energy quickly.',
    focus: [
      'Build strength and muscle with big compound lifts and progressive overload',
      'Shorter and more intense sessions',
      'Enough rest and recovery between hard sets',
      'Keep conditioning light',
    ],
    tracks: ['Muscle Building', 'Calisthenics', 'Mobility'],
    classTags: ['strength', 'hypertrophy', 'recovery'],
  },
  {
    id: 'athletic',
    label: 'Athletic Build',
    technicalName: 'Mesomorph',
    description:
      'Naturally muscular, broad shoulders, responds quickly to strength training.',
    focus: [
      'A balanced mix of strength and conditioning',
      'Variety in training to keep progressing',
      'Watch recovery as weekly volume increases',
    ],
    tracks: ['Muscle Building', 'Calisthenics', 'HIIT', 'Pilates'],
    classTags: ['strength', 'hypertrophy', 'conditioning', 'core', 'skill'],
  },
  {
    id: 'solid',
    label: 'Solid Build',
    technicalName: 'Endomorph',
    description:
      'Rounder or sturdier frame, builds strength well, tends to store energy more easily and may find endurance work more demanding at first.',
    focus: [
      'Strength training plus regular low-impact conditioning',
      'Steady consistency and joint-friendly progressions',
      'Plenty of mobility work',
    ],
    tracks: ['Muscle Building', 'HIIT', 'Yoga', 'Mobility'],
    classTags: ['strength', 'low-impact', 'conditioning', 'flexibility', 'recovery'],
  },
];

export interface TrainingGoalOption {
  id: TrainingGoalId;
  label: string;
  tags: ClassTag[];
  preferredTracks: ClassCategory[];
}

export const TRAINING_GOALS: TrainingGoalOption[] = [
  {
    id: 'build-strength',
    label: 'Build strength',
    tags: ['strength'],
    preferredTracks: ['Muscle Building', 'Calisthenics'],
  },
  {
    id: 'build-muscle',
    label: 'Build muscle',
    tags: ['hypertrophy', 'strength'],
    preferredTracks: ['Muscle Building', 'Calisthenics'],
  },
  {
    id: 'improve-flexibility',
    label: 'Improve flexibility',
    tags: ['flexibility'],
    preferredTracks: ['Yoga', 'Mobility'],
  },
  {
    id: 'move-without-pain',
    label: 'Move without pain',
    tags: ['recovery', 'flexibility', 'low-impact'],
    preferredTracks: ['Mobility', 'Yoga', 'Pilates'],
  },
  {
    id: 'improve-conditioning',
    label: 'Improve conditioning',
    tags: ['conditioning', 'low-impact'],
    preferredTracks: ['HIIT', 'Calisthenics'],
  },
  {
    id: 'core-and-posture',
    label: 'Core and posture',
    tags: ['core', 'posture'],
    preferredTracks: ['Pilates', 'Calisthenics'],
  },
  {
    id: 'relaxation-and-recovery',
    label: 'Relaxation and recovery',
    tags: ['recovery', 'flexibility'],
    preferredTracks: ['Yoga', 'Mobility'],
  },
];

export const CATEGORY_DEFAULT_TAGS: Record<ClassCategory, ClassTag[]> = {
  'Muscle Building': ['strength', 'hypertrophy'],
  Strength: ['strength', 'hypertrophy'],
  Calisthenics: ['strength', 'skill', 'core'],
  Yoga: ['flexibility', 'recovery', 'posture'],
  Pilates: ['core', 'posture', 'low-impact'],
  HIIT: ['conditioning', 'low-impact'],
  Mobility: ['recovery', 'flexibility', 'low-impact'],
};

export interface TrainingProfilePreferences {
  bodyType: BodyTypeId;
  goals: TrainingGoalId[];
  level: TrackLevel;
  preferredDuration: 30 | 45 | 60;
  daysPerWeek: number;
  figure: FigureBody;
  limitations: string;
  quizUsed?: boolean;
  updatedAt: string;
}

export interface QuizAnswers {
  frameSize: 'narrow' | 'balanced' | 'broad';
  strengthGain: 'gradual' | 'quick' | 'steady';
  cardioResponse: 'high-burn' | 'adaptable' | 'prefers-pacing';
  mainPriority: 'size-strength' | 'balanced-performance' | 'stamina-joints';
}

export function suggestBodyTypeFromQuiz(answers: QuizAnswers): {
  bodyType: BodyTypeId;
  reason: string;
} {
  const scores: Record<BodyTypeId, number> = { lean: 0, athletic: 0, solid: 0 };

  if (answers.frameSize === 'narrow') scores.lean += 2;
  else if (answers.frameSize === 'balanced') scores.athletic += 2;
  else scores.solid += 2;

  if (answers.strengthGain === 'gradual') scores.lean += 2;
  else if (answers.strengthGain === 'quick') scores.athletic += 2;
  else scores.solid += 1.5;

  if (answers.cardioResponse === 'high-burn') scores.lean += 2;
  else if (answers.cardioResponse === 'adaptable') scores.athletic += 1.5;
  else scores.solid += 2;

  if (answers.mainPriority === 'size-strength') scores.lean += 1.5;
  else if (answers.mainPriority === 'balanced-performance') scores.athletic += 1.5;
  else scores.solid += 1.5;

  const sorted = (Object.entries(scores) as Array<[BodyTypeId, number]>).sort(
    (a, b) => b[1] - a[1]
  );
  const picked = sorted[0][0];
  const spec = BODY_TYPES.find((b) => b.id === picked) ?? BODY_TYPES[1];

  return {
    bodyType: picked,
    reason: `Suggested starting point: ${spec.label} (${spec.technicalName}) based on your frame and training response.`,
  };
}

export interface RecommendedClassItem {
  key: string;
  scheduleId?: string;
  title: string;
  trackCategory: ClassCategory;
  trackId: string;
  level: TrackLevel;
  durationMinutes: number;
  trainerName: string;
  availableTimes: string[];
  whyFits: string;
  score: number;
}

export interface PersonalizedPlanResult {
  bodyType: BodyTypeSpec;
  recommendedTrackCategory: ClassCategory;
  recommendedTrackId: string;
  level: TrackLevel;
  recommendations: RecommendedClassItem[];
}

export function categoryToTrackId(category: ClassCategory): string {
  switch (category) {
    case 'Muscle Building':
    case 'Strength':
      return 'muscle-building';
    case 'Yoga':
      return 'yoga';
    case 'Calisthenics':
      return 'calisthenics';
    case 'Pilates':
      return 'pilates';
    case 'HIIT':
      return 'hiit';
    case 'Mobility':
      return 'mobility';
  }
}

function toTrackLevel(level: ClassAvailability['level']): TrackLevel {
  if (level === 'intermediate') return 'Intermediate';
  if (level === 'advanced') return 'Advanced';
  return 'Beginner';
}

function getScheduleTags(s: ClassAvailability): ClassTag[] {
  const base = CATEGORY_DEFAULT_TAGS[s.category] ?? ['strength'];
  const title = `${s.title} ${s.description}`.toLowerCase();
  const extra = new Set<ClassTag>(base);
  if (title.includes('yin') || title.includes('restore') || title.includes('reset')) {
    extra.add('recovery');
  }
  if (title.includes('tempo') || title.includes('hypertrophy') || title.includes('compound')) {
    extra.add('hypertrophy');
    extra.add('strength');
  }
  if (title.includes('sculpt') || title.includes('core') || title.includes('mat')) {
    extra.add('core');
    extra.add('posture');
  }
  if (title.includes('low-impact') || title.includes('pulse') || title.includes('interval')) {
    extra.add('low-impact');
    extra.add('conditioning');
  }
  return Array.from(extra);
}

const FALLBACK_CATALOG_SESSIONS: Array<{
  title: string;
  category: ClassCategory;
  level: TrackLevel;
  durationMinutes: number;
  trainerName: string;
  times: string[];
  tags: ClassTag[];
}> = [
  {
    title: 'Strength & Hypertrophy Lab',
    category: 'Muscle Building',
    level: 'Beginner',
    durationMinutes: 60,
    trainerName: 'Sora Takahashi',
    times: ['Tue · 6:30 PM', 'Thu · 7:00 AM', 'Sat · 9:30 AM'],
    tags: ['strength', 'hypertrophy'],
  },
  {
    title: 'Beginner Calisthenics Foundations',
    category: 'Calisthenics',
    level: 'Beginner',
    durationMinutes: 50,
    trainerName: 'Mateo Villanueva',
    times: ['Mon · 6:00 PM', 'Wed · 6:30 PM', 'Sat · 11:00 AM'],
    tags: ['strength', 'skill', 'core'],
  },
  {
    title: 'Joint Space & Reset',
    category: 'Mobility',
    level: 'Beginner',
    durationMinutes: 50,
    trainerName: 'Linnea Cruz',
    times: ['Wed · 5:30 PM', 'Fri · 8:00 AM', 'Sun · 10:00 AM'],
    tags: ['recovery', 'flexibility', 'low-impact'],
  },
  {
    title: 'Low-Impact Pulse Intervals',
    category: 'HIIT',
    level: 'Intermediate',
    durationMinutes: 50,
    trainerName: 'Dante Mercado',
    times: ['Tue · 7:30 AM', 'Thu · 6:00 PM', 'Sat · 8:00 AM'],
    tags: ['conditioning', 'low-impact'],
  },
  {
    title: 'Sculpt & Lengthen Mat',
    category: 'Pilates',
    level: 'Beginner',
    durationMinutes: 50,
    trainerName: 'Mateo Villanueva',
    times: ['Mon · 8:30 AM', 'Thu · 5:00 PM', 'Sun · 9:00 AM'],
    tags: ['core', 'posture', 'low-impact'],
  },
  {
    title: 'Morning Slow Flow & Yin Restore',
    category: 'Yoga',
    level: 'Beginner',
    durationMinutes: 60,
    trainerName: 'Elena Navarro',
    times: ['Wed · 4:00 PM', 'Fri · 6:30 PM', 'Sun · 5:00 PM'],
    tags: ['flexibility', 'recovery', 'posture'],
  },
];

function buildWhyLine(
  spec: BodyTypeSpec,
  goals: TrainingGoalId[],
  trackCategory: ClassCategory
): string {
  const goalLabels = goals
    .map((id) => TRAINING_GOALS.find((g) => g.id === id)?.label.toLowerCase())
    .filter((v): v is string => Boolean(v));

  const goalPhrase =
    goalLabels.length > 0
      ? `aiming to ${goalLabels.slice(0, 2).join(' and ')}`
      : 'starting with balanced progression';

  if (trackCategory === 'Muscle Building') {
    return `Why this fits you: compound lifts and controlled tempo sessions suit a ${spec.label} ${goalPhrase}.`;
  }
  if (trackCategory === 'Calisthenics') {
    return `Why this fits you: skill-first progressions and scalable bodyweight strength suit a ${spec.label} ${goalPhrase}.`;
  }
  if (trackCategory === 'HIIT') {
    return `Why this fits you: low-impact pacing blocks build stamina cleanly without excess joint stress for a ${spec.label} ${goalPhrase}.`;
  }
  if (trackCategory === 'Pilates') {
    return `Why this fits you: deep core bracing and posture alignment support a ${spec.label} ${goalPhrase}.`;
  }
  if (trackCategory === 'Yoga') {
    return `Why this fits you: breath-led alignment and unhurried holds reinforce mobility and recovery for a ${spec.label} ${goalPhrase}.`;
  }
  return `Why this fits you: joint-by-joint rotations and end-range control support longevity for a ${spec.label} ${goalPhrase}.`;
}

export function recommendTrainingPlan(
  prefs: TrainingProfilePreferences,
  liveSchedules: ClassAvailability[]
): PersonalizedPlanResult {
  const spec = BODY_TYPES.find((b) => b.id === prefs.bodyType) ?? BODY_TYPES[1];

  // Calculate goal-refined track priority (goals can override body-type defaults when distinct)
  const trackScores: Record<ClassCategory, number> = {
    'Muscle Building': 0,
    Calisthenics: 0,
    Yoga: 0,
    Pilates: 0,
    HIIT: 0,
    Mobility: 0,
    Strength: 0,
  };

  spec.tracks.forEach((cat, idx) => {
    trackScores[cat] += 6 - idx; // 6, 5, 4, 3 baseline
  });

  const activeGoals = prefs.goals
    .map((id) => TRAINING_GOALS.find((g) => g.id === id))
    .filter((g): g is TrainingGoalOption => Boolean(g));

  const goalTagSet = new Set<ClassTag>();
  activeGoals.forEach((g) => {
    g.tags.forEach((t) => goalTagSet.add(t));
    // Strong weight so explicit goals refine/override body type defaults
    g.preferredTracks.forEach((cat, idx) => {
      trackScores[cat] += 8 - idx * 2;
    });
  });

  const primaryTrackCategory = (
    Object.entries(trackScores) as Array<[ClassCategory, number]>
  )
    .filter(([cat]) => cat !== 'Strength')
    .sort((a, b) => b[1] - a[1])[0][0];

  const recommendedTrackId = categoryToTrackId(primaryTrackCategory);

  // Build candidate pool from live timetable grouped by class title, supplemented cleanly if <3 future rows
  const now = Date.now();
  const groupedLive = new Map<
    string,
    {
      rep: ClassAvailability;
      times: string[];
    }
  >();

  liveSchedules
    .filter((s) => s.status === 'scheduled' && new Date(s.starts_at).getTime() >= now - 60000)
    .forEach((s) => {
      const existing = groupedLive.get(s.class_id);
      const d = new Date(s.starts_at);
      const formatted = `${d.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      })} · ${d.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      })}${s.spots_left > 0 ? ` (${s.spots_left} left)` : ' (Waitlist)'}`;

      if (!existing) {
        groupedLive.set(s.class_id, { rep: s, times: [formatted] });
      } else if (existing.times.length < 3) {
        existing.times.push(formatted);
      }
    });

  const scoredItems: RecommendedClassItem[] = [];
  const usedTitles = new Set<string>();

  groupedLive.forEach(({ rep, times }) => {
    const tags = getScheduleTags(rep);
    const bodyTagMatch = tags.filter((t) => spec.classTags.includes(t)).length * 4;
    const goalMatch =
      tags.filter((t) => goalTagSet.has(t)).length * 5 +
      (rep.category === primaryTrackCategory ? 6 : 0);
    const lvl = toTrackLevel(rep.level);
    const levelMatch = lvl === prefs.level ? 6 : lvl === 'Beginner' ? 2 : 0;
    const durDiff = Math.abs(rep.duration_minutes - prefs.preferredDuration);
    const timeAvailMatch = (durDiff <= 15 ? 4 : 1) + (rep.spots_left > 0 ? 3 : 0);

    const score = bodyTagMatch + goalMatch + levelMatch + timeAvailMatch;
    usedTitles.add(rep.title.toLowerCase());

    scoredItems.push({
      key: rep.class_id,
      scheduleId: rep.schedule_id,
      title: rep.title,
      trackCategory: rep.category,
      trackId: categoryToTrackId(rep.category),
      level: lvl,
      durationMinutes: rep.duration_minutes,
      trainerName: rep.trainer_name,
      availableTimes: times,
      whyFits: buildWhyLine(spec, prefs.goals, rep.category),
      score,
    });
  });

  // Ensure at least 3 rich recommendations using studio catalog if timetable has fewer than 3 unique classes
  FALLBACK_CATALOG_SESSIONS.forEach((fb, idx) => {
    if (usedTitles.has(fb.title.toLowerCase())) return;
    const bodyTagMatch = fb.tags.filter((t) => spec.classTags.includes(t)).length * 4;
    const goalMatch =
      fb.tags.filter((t) => goalTagSet.has(t)).length * 5 +
      (fb.category === primaryTrackCategory ? 6 : 0);
    const levelMatch = fb.level === prefs.level ? 5 : 2;
    const durDiff = Math.abs(fb.durationMinutes - prefs.preferredDuration);
    const timeAvailMatch = durDiff <= 15 ? 3 : 1;
    const score = bodyTagMatch + goalMatch + levelMatch + timeAvailMatch;

    scoredItems.push({
      key: `fallback-${idx}-${fb.category}`,
      title: fb.title,
      trackCategory: fb.category,
      trackId: categoryToTrackId(fb.category),
      level: prefs.level,
      durationMinutes: fb.durationMinutes,
      trainerName: fb.trainerName,
      availableTimes: fb.times,
      whyFits: buildWhyLine(spec, prefs.goals, fb.category),
      score,
    });
  });

  const top3 = scoredItems.sort((a, b) => b.score - a.score).slice(0, 3);

  return {
    bodyType: spec,
    recommendedTrackCategory: primaryTrackCategory,
    recommendedTrackId,
    level: prefs.level,
    recommendations: top3,
  };
}

export interface AccountTrainingState {
  trainingProfile: TrainingProfilePreferences | null;
  onboardingComplete: boolean;
  skippedAt: string | null;
  skipCount: number;
}

export const DEFAULT_ACCOUNT_TRAINING_STATE: AccountTrainingState = {
  trainingProfile: null,
  onboardingComplete: false,
  skippedAt: null,
  skipCount: 0,
};

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Determines whether the post-login Personalization modal should auto-open.
 * Never opens twice per session; respects 7-day / max-once-more skip cooldown.
 */
export function shouldAutoOpenOnboarding(
  state: AccountTrainingState,
  shownThisSession: boolean
): boolean {
  if (shownThisSession) return false;
  if (state.onboardingComplete && state.trainingProfile) return false;
  if (!state.onboardingComplete && state.skippedAt) {
    if (state.skipCount >= 2) return false;
    const elapsed = Date.now() - Date.parse(state.skippedAt);
    if (!Number.isFinite(elapsed) || elapsed < SEVEN_DAYS_MS) return false;
  }
  return true;
}

const REDIRECT_AFTER_LOGIN_KEY = 'solace.redirect_after_login';

export function setRedirectAfterLogin(target: string | null): void {
  try {
    if (!target || !target.startsWith('/')) {
      window.sessionStorage.removeItem(REDIRECT_AFTER_LOGIN_KEY);
    } else {
      window.sessionStorage.setItem(REDIRECT_AFTER_LOGIN_KEY, target);
    }
  } catch {
    // Ignore storage unavailability cleanly
  }
}

export function getRedirectAfterLogin(): string | null {
  try {
    const val = window.sessionStorage.getItem(REDIRECT_AFTER_LOGIN_KEY);
    return val && val.startsWith('/') ? val : null;
  } catch {
    return null;
  }
}

export function consumeRedirectAfterLogin(): string | null {
  try {
    const val = window.sessionStorage.getItem(REDIRECT_AFTER_LOGIN_KEY);
    window.sessionStorage.removeItem(REDIRECT_AFTER_LOGIN_KEY);
    return val && val.startsWith('/') ? val : null;
  } catch {
    return null;
  }
}
