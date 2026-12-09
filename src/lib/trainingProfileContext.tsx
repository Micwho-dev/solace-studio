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
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './auth';
import { supabase } from './supabase';
import {
  BODY_TYPES,
  categoryToTrackId,
  consumeRedirectAfterLogin,
  DEFAULT_ACCOUNT_TRAINING_STATE,
  getRedirectAfterLogin,
  recommendTrainingPlan,
  setRedirectAfterLogin,
  shouldAutoOpenOnboarding,
  type AccountTrainingState,
  type TrainingProfilePreferences,
} from './bodyTypeMatching';
import type { ClassAvailability } from './types';
import type { TrackLevel } from './trainingTracks';
import type { FigureBody } from '../components/landing/anatomyMeshBuilder';

export type PersonalizeIntent = 'reserve' | 'login' | 'edit';
export type PersonalizeModalStep = 1 | 2 | 3 | 'result';

export interface OpenPersonalizeOptions {
  intent?: PersonalizeIntent;
  returnTo?: string;
  step?: PersonalizeModalStep;
}

interface TrainingProfileContextValue {
  trainingProfile: TrainingProfilePreferences | null;
  onboardingComplete: boolean;
  liveSchedules: ClassAvailability[];
  modalOpen: boolean;
  modalIntent: PersonalizeIntent;
  modalStep: PersonalizeModalStep;
  returnTo: string | null;
  recommendedTrackId: string | null;
  recommendedLevel: TrackLevel | null;
  preferredFigure: FigureBody;
  openPersonalizeModal: (opts?: OpenPersonalizeOptions) => void;
  closeAndSkipOnboarding: () => Promise<void>;
  setModalStep: (step: PersonalizeModalStep) => void;
  saveTrainingProfile: (prefs: TrainingProfilePreferences) => Promise<void>;
  completeWithoutRedirect: () => void;
}

const TrainingProfileContext = createContext<TrainingProfileContextValue | undefined>(
  undefined
);

function parseProfilePrefs(raw: unknown): TrainingProfilePreferences | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<TrainingProfilePreferences>;
  if (!candidate.bodyType || !BODY_TYPES.some((b) => b.id === candidate.bodyType)) {
    return null;
  }
  return {
    bodyType: candidate.bodyType,
    goals: Array.isArray(candidate.goals) ? candidate.goals : [],
    level: candidate.level ?? 'Beginner',
    preferredDuration: candidate.preferredDuration ?? 45,
    daysPerWeek: typeof candidate.daysPerWeek === 'number' ? candidate.daysPerWeek : 3,
    figure: candidate.figure === 'female' ? 'female' : 'male',
    limitations: typeof candidate.limitations === 'string' ? candidate.limitations : '',
    quizUsed: Boolean(candidate.quizUsed),
    updatedAt: candidate.updatedAt ?? new Date().toISOString(),
  };
}

function parseAccountTrainingState(
  meta: Record<string, unknown> | undefined
): AccountTrainingState {
  if (!meta) return DEFAULT_ACCOUNT_TRAINING_STATE;

  const v2 = meta.solace_training_state as Partial<AccountTrainingState> | undefined;
  if (v2 && typeof v2 === 'object') {
    return {
      trainingProfile: parseProfilePrefs(v2.trainingProfile),
      onboardingComplete: Boolean(v2.onboardingComplete),
      skippedAt: typeof v2.skippedAt === 'string' ? v2.skippedAt : null,
      skipCount: typeof v2.skipCount === 'number' ? v2.skipCount : 0,
    };
  }

  // Legacy fallback for accounts saved prior to v2 envelope
  const legacy = parseProfilePrefs(meta.solace_training_profile);
  if (legacy) {
    return {
      trainingProfile: legacy,
      onboardingComplete: true,
      skippedAt: null,
      skipCount: 0,
    };
  }

  return DEFAULT_ACCOUNT_TRAINING_STATE;
}

export function TrainingProfileProvider({ children }: { children: ReactNode }) {
  const { user, profile, isLoggedIn, loading, isAdmin, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [accountState, setAccountState] = useState<AccountTrainingState>(
    DEFAULT_ACCOUNT_TRAINING_STATE
  );
  const [liveSchedules, setLiveSchedules] = useState<ClassAvailability[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalIntent, setModalIntent] = useState<PersonalizeIntent>('edit');
  const [modalStep, setModalStep] = useState<PersonalizeModalStep>(1);
  const [returnTo, setReturnTo] = useState<string | null>(null);

  const shownSessionUserIdsRef = useRef<Set<string>>(new Set());
  const wasLoggedInRef = useRef(false);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const restorePreviousFocus = useCallback(() => {
    const prev = previousFocusRef.current;
    previousFocusRef.current = null;
    if (prev && typeof prev.focus === 'function' && document.contains(prev)) {
      window.requestAnimationFrame(() => prev.focus());
    }
  }, []);

  // Load account-specific state & trigger post-login onboarding ONLY after auth + profile finish loading
  useEffect(() => {
    if (loading) return;

    // Session expired or user signed out while modal was open -> close and send to Log in
    if (!isLoggedIn || !user) {
      if (wasLoggedInRef.current && modalOpen) {
        setModalOpen(false);
        restorePreviousFocus();
        navigate('/login', { replace: true });
      } else {
        setModalOpen(false);
      }
      wasLoggedInRef.current = false;
      setAccountState(DEFAULT_ACCOUNT_TRAINING_STATE);
      return;
    }

    wasLoggedInRef.current = true;

    const nextState = parseAccountTrainingState(
      user.user_metadata as Record<string, unknown> | undefined
    );
    setAccountState(nextState);

    // Do not auto-open onboarding while sitting on auth routes or for admin console users
    const onAuthRoute =
      location.pathname === '/login' || location.pathname === '/signup';
    if (onAuthRoute || isAdmin) return;

    const alreadyShown = shownSessionUserIdsRef.current.has(user.id);
    if (shouldAutoOpenOnboarding(nextState, alreadyShown)) {
      shownSessionUserIdsRef.current.add(user.id);
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      const intended = getRedirectAfterLogin();
      setReturnTo(intended);
      setModalIntent('edit');
      setModalStep(1);
      setModalOpen(true);
    }
  }, [
    loading,
    isLoggedIn,
    user,
    profile,
    isAdmin,
    modalOpen,
    location.pathname,
    navigate,
    restorePreviousFocus,
  ]);

  // Load upcoming live timetable classes for recommendation scoring
  useEffect(() => {
    const nowIso = new Date().toISOString();
    supabase
      .from('class_availability')
      .select('*')
      .eq('status', 'scheduled')
      .gte('starts_at', nowIso)
      .order('starts_at', { ascending: true })
      .limit(24)
      .then(({ data }) => {
        if (data) setLiveSchedules(data as ClassAvailability[]);
      });
  }, []);

  const persistAccountState = useCallback(
    async (nextState: AccountTrainingState, preferredCategory?: string) => {
      if (!user || !isLoggedIn) return;
      setAccountState(nextState);
      await supabase.auth.updateUser({
        data: { solace_training_state: nextState },
      });
      if (preferredCategory) {
        await supabase
          .from('profiles')
          .update({ preferred_category: preferredCategory })
          .eq('id', user.id);
        await refreshProfile();
      }
    },
    [user, isLoggedIn, refreshProfile]
  );

  const saveTrainingProfile = useCallback(
    async (prefs: TrainingProfilePreferences) => {
      if (!user || !isLoggedIn) return;
      const plan = recommendTrainingPlan(prefs, liveSchedules);
      const nextState: AccountTrainingState = {
        trainingProfile: prefs,
        onboardingComplete: true,
        skippedAt: null,
        skipCount: 0,
      };
      await persistAccountState(nextState, plan.recommendedTrackCategory);
    },
    [user, isLoggedIn, liveSchedules, persistAccountState]
  );

  const closeAndSkipOnboarding = useCallback(async () => {
    setModalOpen(false);
    restorePreviousFocus();

    if (user && isLoggedIn) {
      shownSessionUserIdsRef.current.add(user.id);
      if (!accountState.onboardingComplete) {
        const nextState: AccountTrainingState = {
          trainingProfile: accountState.trainingProfile,
          onboardingComplete: false,
          skippedAt: new Date().toISOString(),
          skipCount: accountState.skipCount + 1,
        };
        await persistAccountState(nextState);
      }
    }

    const pending = consumeRedirectAfterLogin();
    if (pending && location.pathname !== pending) {
      navigate(pending);
    }
  }, [
    user,
    isLoggedIn,
    accountState,
    location.pathname,
    navigate,
    persistAccountState,
    restorePreviousFocus,
  ]);

  const completeWithoutRedirect = useCallback(() => {
    setModalOpen(false);
    setRedirectAfterLogin(null);
    restorePreviousFocus();
  }, [restorePreviousFocus]);

  const openPersonalizeModal = useCallback(
    (opts?: OpenPersonalizeOptions) => {
      // Strictly login-only: never open for logged-out visitors
      if (!isLoggedIn || !user) return;
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      setModalIntent(opts?.intent ?? 'edit');
      setReturnTo(opts?.returnTo ?? getRedirectAfterLogin());
      setModalStep(opts?.step ?? 1);
      setModalOpen(true);
    },
    [isLoggedIn, user]
  );

  const activeProfile = isLoggedIn ? accountState.trainingProfile : null;

  const computedPlan = useMemo(() => {
    if (!activeProfile) return null;
    return recommendTrainingPlan(activeProfile, liveSchedules);
  }, [activeProfile, liveSchedules]);

  const recommendedTrackId = computedPlan
    ? categoryToTrackId(computedPlan.recommendedTrackCategory)
    : null;
  const recommendedLevel = activeProfile?.level ?? null;
  const preferredFigure: FigureBody = activeProfile?.figure ?? 'male';

  const value = useMemo<TrainingProfileContextValue>(
    () => ({
      trainingProfile: activeProfile,
      onboardingComplete: isLoggedIn ? accountState.onboardingComplete : false,
      liveSchedules,
      modalOpen: isLoggedIn ? modalOpen : false,
      modalIntent,
      modalStep,
      returnTo,
      recommendedTrackId,
      recommendedLevel,
      preferredFigure,
      openPersonalizeModal,
      closeAndSkipOnboarding,
      setModalStep,
      saveTrainingProfile,
      completeWithoutRedirect,
    }),
    [
      activeProfile,
      isLoggedIn,
      accountState.onboardingComplete,
      liveSchedules,
      modalOpen,
      modalIntent,
      modalStep,
      returnTo,
      recommendedTrackId,
      recommendedLevel,
      preferredFigure,
      openPersonalizeModal,
      closeAndSkipOnboarding,
      saveTrainingProfile,
      completeWithoutRedirect,
    ]
  );

  return (
    <TrainingProfileContext.Provider value={value}>
      {children}
    </TrainingProfileContext.Provider>
  );
}

export function useTrainingProfile() {
  const ctx = useContext(TrainingProfileContext);
  if (!ctx) {
    throw new Error('useTrainingProfile must be used within TrainingProfileProvider');
  }
  return ctx;
}
