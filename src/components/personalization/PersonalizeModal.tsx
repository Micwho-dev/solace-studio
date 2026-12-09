import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  SlidersHorizontal,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { useToast } from '../../lib/toast';
import { useTrainingProfile } from '../../lib/trainingProfileContext';
import {
  BODY_TYPES,
  recommendTrainingPlan,
  suggestBodyTypeFromQuiz,
  TRAINING_GOALS,
  type BodyTypeId,
  type QuizAnswers,
  type TrainingGoalId,
  type TrainingProfilePreferences,
} from '../../lib/bodyTypeMatching';
import type { TrackLevel } from '../../lib/trainingTracks';
import type { FigureBody } from '../landing/anatomyMeshBuilder';
import { BuildIllustration } from './BuildIllustrations';

const RADIO_KEYS: Array<BodyTypeId | 'mixed'> = ['lean', 'athletic', 'solid', 'mixed'];
const LEVELS: TrackLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
const DURATIONS: Array<30 | 45 | 60> = [30, 45, 60];
const DAYS_OPTIONS = [2, 3, 4, 5, 6] as const;

export function PersonalizeModal() {
  const { user, isAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const reduced = useReducedMotion();

  const {
    trainingProfile,
    liveSchedules,
    modalOpen,
    modalStep,
    returnTo,
    closeAndSkipOnboarding,
    setModalStep,
    saveTrainingProfile,
    completeWithoutRedirect,
  } = useTrainingProfile();

  const [selectedChoice, setSelectedChoice] = useState<BodyTypeId | 'mixed'>(
    trainingProfile?.bodyType ?? 'athletic'
  );
  const [resolvedBuild, setResolvedBuild] = useState<BodyTypeId>(
    trainingProfile?.bodyType ?? 'athletic'
  );
  const [goals, setGoals] = useState<TrainingGoalId[]>(trainingProfile?.goals ?? []);
  const [level, setLevel] = useState<TrackLevel>(trainingProfile?.level ?? 'Beginner');
  const [preferredDuration, setPreferredDuration] = useState<30 | 45 | 60>(
    trainingProfile?.preferredDuration ?? 45
  );
  const [daysPerWeek, setDaysPerWeek] = useState<number>(
    trainingProfile?.daysPerWeek ?? 3
  );
  const [figure, setFigure] = useState<FigureBody>(trainingProfile?.figure ?? 'male');
  const [limitations, setLimitations] = useState<string>(
    trainingProfile?.limitations ?? ''
  );
  const [quizAnswers, setQuizAnswers] = useState<QuizAnswers>({
    frameSize: 'balanced',
    strengthGain: 'quick',
    cardioResponse: 'adaptable',
    mainPriority: 'balanced-performance',
  });
  const [quizSuggestion, setQuizSuggestion] = useState<{
    bodyType: BodyTypeId;
    reason: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const radioRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Sync draft form with stored profile whenever modal opens
  useEffect(() => {
    if (!modalOpen) return;
    if (trainingProfile) {
      setSelectedChoice(trainingProfile.bodyType);
      setResolvedBuild(trainingProfile.bodyType);
      setGoals(trainingProfile.goals);
      setLevel(trainingProfile.level);
      setPreferredDuration(trainingProfile.preferredDuration);
      setDaysPerWeek(trainingProfile.daysPerWeek);
      setFigure(trainingProfile.figure);
      setLimitations(trainingProfile.limitations);
    }
    setQuizSuggestion(null);
  }, [modalOpen, trainingProfile]);

  // Focus trap + Escape-to-skip inside open dialog
  useEffect(() => {
    if (!modalOpen) return;

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        void closeAndSkipOnboarding();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);

        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [modalOpen, closeAndSkipOnboarding]);

  const draftPrefs: TrainingProfilePreferences = useMemo(
    () => ({
      bodyType: resolvedBuild,
      goals,
      level,
      preferredDuration,
      daysPerWeek,
      figure,
      limitations: limitations.trim(),
      quizUsed: selectedChoice === 'mixed',
      updatedAt: new Date().toISOString(),
    }),
    [resolvedBuild, goals, level, preferredDuration, daysPerWeek, figure, limitations, selectedChoice]
  );

  const planResult = useMemo(
    () => recommendTrainingPlan(draftPrefs, liveSchedules),
    [draftPrefs, liveSchedules]
  );

  function selectRadio(val: BodyTypeId | 'mixed') {
    setSelectedChoice(val);
    if (val !== 'mixed') {
      setResolvedBuild(val);
      setQuizSuggestion(null);
    }
  }

  function handleRadioKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIdx = (idx + 1) % RADIO_KEYS.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIdx = (idx - 1 + RADIO_KEYS.length) % RADIO_KEYS.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = RADIO_KEYS.length - 1;
    }
    if (nextIdx === null) return;
    e.preventDefault();
    const val = RADIO_KEYS[nextIdx];
    selectRadio(val);
    radioRefs.current[nextIdx]?.focus();
  }

  function toggleGoal(goalId: TrainingGoalId) {
    setGoals((prev) =>
      prev.includes(goalId) ? prev.filter((g) => g !== goalId) : [...prev, goalId]
    );
  }

  function handleRunQuiz() {
    const res = suggestBodyTypeFromQuiz(quizAnswers);
    setQuizSuggestion(res);
    setResolvedBuild(res.bodyType);
  }

  async function handleViewPlan() {
    setSaving(true);
    try {
      await saveTrainingProfile(draftPrefs);
      setModalStep('result');
    } finally {
      setSaving(false);
    }
  }

  async function handleSkip() {
    await closeAndSkipOnboarding();
  }

  async function handleReservePrimary(trackCategory?: string) {
    setSaving(true);
    try {
      await saveTrainingProfile(draftPrefs);
    } finally {
      setSaving(false);
    }
    completeWithoutRedirect();

    if (isAdmin) {
      navigate('/admin');
      return;
    }

    if (returnTo && returnTo.startsWith('/app/') && !trackCategory) {
      navigate(returnTo);
      return;
    }

    const cat = trackCategory ?? planResult.recommendedTrackCategory;
    showToast(`Applied ${planResult.bodyType.label} recommendations to your schedule.`, 'success');
    navigate(`/app/timetable?category=${encodeURIComponent(cat)}`);
  }

  function handleBrowseAllClasses() {
    completeWithoutRedirect();
    const el = document.getElementById('classes');
    if (el) {
      el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    } else if (user) {
      navigate('/app/timetable');
    } else {
      navigate('/#classes');
    }
  }

  const numericStep = modalStep === 'result' ? 3 : modalStep;

  return (
    <AnimatePresence>
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="personalize-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.05 : 0.2 }}
            onClick={() => void handleSkip()}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Responsive Dialog: bottom sheet on mobile, centered card on desktop */}
          <motion.div
            ref={dialogRef}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: reduced ? 0.05 : 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="theme-surface relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-[24px] border sm:max-h-[88vh] sm:max-w-3xl sm:rounded-[24px]"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--hairline)',
              boxShadow: 'var(--shadow-soft)',
            }}
          >
            {/* Mobile bottom-sheet drag indicator */}
            <div className="flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
              <span
                className="h-1 w-10 rounded-full"
                style={{ backgroundColor: 'var(--hairline)' }}
              />
            </div>

            {/* Modal Header + Progress Dots */}
            <div
              className="flex items-start justify-between gap-4 border-b px-5 py-4 sm:px-7 sm:py-5"
              style={{ borderColor: 'var(--hairline)' }}
            >
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em]"
                    style={{ color: 'var(--accent-ink)' }}
                  >
                    <Sparkles size={13} strokeWidth={1.75} />
                    {modalStep === 'result'
                      ? 'Personalized Recommendation'
                      : `Step ${numericStep} of 3`}
                  </span>

                  {/* Progress Dots */}
                  {modalStep !== 'result' && (
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      {[1, 2, 3].map((dot) => {
                        const active = dot === numericStep;
                        const completed = dot < numericStep;
                        return (
                          <span
                            key={dot}
                            className="h-2 rounded-full transition-all"
                            style={{
                              width: active ? '20px' : '8px',
                              backgroundColor:
                                active || completed ? '#e07b5a' : 'var(--hairline)',
                              opacity: completed ? 0.55 : 1,
                            }}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>

                <h2
                  id="personalize-modal-title"
                  className="font-editorial mt-1 text-2xl font-normal sm:text-[1.75rem]"
                >
                  {modalStep === 1 && 'Personalize your training'}
                  {modalStep === 2 && 'What are you training for?'}
                  {modalStep === 3 && 'Fine-tune your schedule'}
                  {modalStep === 'result' && 'Your Personalized Plan'}
                </h2>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => void handleSkip()}
                aria-label="Close personalization dialog"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors hover:border-[var(--accent)]"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--hairline)',
                  color: 'var(--ink)',
                }}
              >
                <X size={18} strokeWidth={1.6} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
              {modalStep === 1 && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="max-w-lg text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                      Choose the build that feels closest to you so SOLACE can highlight
                      suitable tracks and sessions from the start.
                    </p>
                    <div className="flex items-center gap-2.5">
                      <span
                        className="text-xs font-medium uppercase tracking-[0.12em]"
                        style={{ color: 'var(--muted)' }}
                      >
                        Training as
                      </span>
                      <div
                        role="group"
                        aria-label="Select male or female"
                        className="inline-flex shrink-0 items-center rounded-full border p-0.5"
                        style={{
                          backgroundColor: 'var(--surface)',
                          borderColor: 'var(--hairline)',
                        }}
                      >
                        {(['male', 'female'] as const).map((fig) => {
                          const active = figure === fig;
                          return (
                            <button
                              key={fig}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setFigure(fig)}
                              className="min-h-[32px] rounded-full px-3.5 text-xs font-medium capitalize transition-colors"
                              style={{
                                backgroundColor: active ? '#e07b5a' : 'transparent',
                                color: active ? '#141311' : 'var(--muted)',
                              }}
                            >
                              {fig}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Radio Card Group */}
                  <div
                    role="radiogroup"
                    aria-label="Choose your build"
                    className="mt-4 grid gap-3 sm:grid-cols-2"
                  >
                    {BODY_TYPES.map((bt, idx) => {
                      const isSelected = selectedChoice === bt.id;
                      return (
                        <button
                          key={bt.id}
                          ref={(el) => {
                            radioRefs.current[idx] = el;
                          }}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          tabIndex={
                            selectedChoice === bt.id ||
                            (selectedChoice !== 'mixed' && idx === 0 && !selectedChoice)
                              ? 0
                              : isSelected
                                ? 0
                                : -1
                          }
                          onClick={() => selectRadio(bt.id)}
                          onKeyDown={(e) => handleRadioKeyDown(e, idx)}
                          className="group relative flex flex-col justify-between rounded-[18px] border p-4 text-left transition-all focus-visible:outline-2"
                          style={{
                            backgroundColor: isSelected
                              ? 'rgba(224, 123, 90, 0.1)'
                              : 'var(--surface)',
                            borderColor: isSelected ? '#e07b5a' : 'var(--hairline)',
                            boxShadow: isSelected ? 'var(--shadow-card)' : 'none',
                          }}
                        >
                          <div className="flex items-start gap-3.5">
                            <BuildIllustration
                              variant={bt.id}
                              figure={figure}
                              selected={isSelected}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-editorial text-lg font-normal">
                                  {bt.label}
                                </span>
                                <span
                                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border"
                                  style={{
                                    borderColor: isSelected ? '#e07b5a' : 'var(--hairline)',
                                    backgroundColor: isSelected ? '#e07b5a' : 'transparent',
                                    color: '#141311',
                                  }}
                                  aria-hidden="true"
                                >
                                  {isSelected && <Check size={12} strokeWidth={2.5} />}
                                </span>
                              </div>
                              <span
                                className="mt-0.5 inline-block rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em]"
                                style={{
                                  borderColor: 'var(--hairline)',
                                  color: 'var(--muted)',
                                }}
                              >
                                {bt.technicalName}
                              </span>
                              <p
                                className="mt-2 text-xs leading-relaxed"
                                style={{ color: 'var(--muted)' }}
                              >
                                {bt.description}
                              </p>
                            </div>
                          </div>

                          <div
                            className="mt-3 border-t pt-3"
                            style={{ borderColor: 'var(--hairline)' }}
                          >
                            <p
                              className="text-[11px] font-medium uppercase tracking-[0.12em]"
                              style={{ color: 'var(--accent-ink)' }}
                            >
                              Focus &amp; Tracks
                            </p>
                            <ul
                              className="mt-1.5 space-y-1 text-xs"
                              style={{ color: 'var(--muted)' }}
                            >
                              {bt.focus.slice(0, 3).map((item) => (
                                <li key={item} className="flex items-start gap-1.5">
                                  <span style={{ color: '#e07b5a' }}>·</span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              {bt.tracks.map((tr) => (
                                <span
                                  key={tr}
                                  className="rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                                  style={{
                                    borderColor: isSelected
                                      ? 'rgba(224, 123, 90, 0.4)'
                                      : 'var(--hairline)',
                                    color: 'var(--ink)',
                                  }}
                                >
                                  {tr}
                                </span>
                              ))}
                            </div>
                          </div>
                        </button>
                      );
                    })}

                    {/* 4th Card: Not sure / Mixed */}
                    <button
                      ref={(el) => {
                        radioRefs.current[3] = el;
                      }}
                      type="button"
                      role="radio"
                      aria-checked={selectedChoice === 'mixed'}
                      tabIndex={selectedChoice === 'mixed' ? 0 : -1}
                      onClick={() => selectRadio('mixed')}
                      onKeyDown={(e) => handleRadioKeyDown(e, 3)}
                      className="flex flex-col justify-between rounded-[18px] border p-4 text-left transition-all focus-visible:outline-2"
                      style={{
                        backgroundColor:
                          selectedChoice === 'mixed'
                            ? 'rgba(224, 123, 90, 0.1)'
                            : 'var(--surface)',
                        borderColor:
                          selectedChoice === 'mixed' ? '#e07b5a' : 'var(--hairline)',
                      }}
                    >
                      <div className="flex items-start gap-3.5">
                        <BuildIllustration
                          variant="mixed"
                          figure={figure}
                          selected={selectedChoice === 'mixed'}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-editorial text-lg font-normal">
                              Not sure / Mixed
                            </span>
                            <span
                              className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border"
                              style={{
                                borderColor:
                                  selectedChoice === 'mixed' ? '#e07b5a' : 'var(--hairline)',
                                backgroundColor:
                                  selectedChoice === 'mixed' ? '#e07b5a' : 'transparent',
                                color: '#141311',
                              }}
                              aria-hidden="true"
                            >
                              {selectedChoice === 'mixed' && (
                                <Check size={12} strokeWidth={2.5} />
                              )}
                            </span>
                          </div>
                          <span
                            className="mt-0.5 inline-block rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em]"
                            style={{
                              borderColor: 'var(--hairline)',
                              color: 'var(--muted)',
                            }}
                          >
                            Quick Guide Quiz
                          </span>
                          <p
                            className="mt-2 text-xs leading-relaxed"
                            style={{ color: 'var(--muted)' }}
                          >
                            Most people sit somewhere between builds. Answer four quick
                            questions to get a suggested starting point, or go straight to
                            your training goals.
                          </p>
                        </div>
                      </div>

                      <div
                        className="mt-3 flex items-center justify-between border-t pt-3 text-xs font-medium"
                        style={{ borderColor: 'var(--hairline)', color: 'var(--accent-ink)' }}
                      >
                        <span>Includes 4-question frame &amp; goal finder</span>
                        <SlidersHorizontal size={14} strokeWidth={1.6} />
                      </div>
                    </button>
                  </div>

                  {/* Quick Quiz Drawer inside Step 1 when Not sure / Mixed is selected */}
                  {selectedChoice === 'mixed' && (
                    <div
                      className="mt-4 rounded-[18px] border p-4 sm:p-5"
                      style={{
                        backgroundColor: 'var(--surface-elevated)',
                        borderColor: '#e07b5a',
                      }}
                    >
                      <p
                        className="text-xs font-medium uppercase tracking-[0.14em]"
                        style={{ color: 'var(--accent-ink)' }}
                      >
                        Quick Build Finder
                      </p>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-medium" style={{ color: 'var(--ink)' }}>
                            Natural frame size
                          </label>
                          <select
                            value={quizAnswers.frameSize}
                            onChange={(e) =>
                              setQuizAnswers((a) => ({
                                ...a,
                                frameSize: e.target.value as QuizAnswers['frameSize'],
                              }))
                            }
                            className="mt-1 min-h-[40px] w-full rounded-xl border px-3 text-xs"
                            style={{
                              backgroundColor: 'var(--bg)',
                              borderColor: 'var(--hairline)',
                              color: 'var(--ink)',
                            }}
                          >
                            <option value="narrow">Lighter, narrower bone structure</option>
                            <option value="balanced">Medium, balanced proportions</option>
                            <option value="broad">Broad, sturdy bone structure</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium" style={{ color: 'var(--ink)' }}>
                            How easily you build strength
                          </label>
                          <select
                            value={quizAnswers.strengthGain}
                            onChange={(e) =>
                              setQuizAnswers((a) => ({
                                ...a,
                                strengthGain: e.target.value as QuizAnswers['strengthGain'],
                              }))
                            }
                            className="mt-1 min-h-[40px] w-full rounded-xl border px-3 text-xs"
                            style={{
                              backgroundColor: 'var(--bg)',
                              borderColor: 'var(--hairline)',
                              color: 'var(--ink)',
                            }}
                          >
                            <option value="gradual">Gradual strength &amp; size gains</option>
                            <option value="quick">Respond quickly to lifting</option>
                            <option value="steady">Build strength reliably over time</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium" style={{ color: 'var(--ink)' }}>
                            How you respond to cardio
                          </label>
                          <select
                            value={quizAnswers.cardioResponse}
                            onChange={(e) =>
                              setQuizAnswers((a) => ({
                                ...a,
                                cardioResponse: e.target.value as QuizAnswers['cardioResponse'],
                              }))
                            }
                            className="mt-1 min-h-[40px] w-full rounded-xl border px-3 text-xs"
                            style={{
                              backgroundColor: 'var(--bg)',
                              borderColor: 'var(--hairline)',
                              color: 'var(--ink)',
                            }}
                          >
                            <option value="high-burn">Burn energy quickly, fatigue late</option>
                            <option value="adaptable">Adapt quickly to mixed intervals</option>
                            <option value="prefers-pacing">
                              Better with steady low-impact pacing
                            </option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium" style={{ color: 'var(--ink)' }}>
                            Primary training aim
                          </label>
                          <select
                            value={quizAnswers.mainPriority}
                            onChange={(e) =>
                              setQuizAnswers((a) => ({
                                ...a,
                                mainPriority: e.target.value as QuizAnswers['mainPriority'],
                              }))
                            }
                            className="mt-1 min-h-[40px] w-full rounded-xl border px-3 text-xs"
                            style={{
                              backgroundColor: 'var(--bg)',
                              borderColor: 'var(--hairline)',
                              color: 'var(--ink)',
                            }}
                          >
                            <option value="size-strength">Gain muscle &amp; compound strength</option>
                            <option value="balanced-performance">
                              All-round strength &amp; conditioning
                            </option>
                            <option value="stamina-joints">
                              Joint mobility, strength &amp; low-impact stamina
                            </option>
                          </select>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={handleRunQuiz}
                          className="inline-flex min-h-[38px] items-center rounded-full px-4 text-xs font-medium"
                          style={{
                            backgroundColor: 'var(--accent-strong)',
                            color: 'var(--accent-on-strong)',
                          }}
                        >
                          Suggest my build
                        </button>
                        <button
                          type="button"
                          onClick={() => setModalStep(2)}
                          className="inline-flex min-h-[38px] items-center rounded-full border px-4 text-xs font-medium"
                          style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                        >
                          Skip quiz &amp; pick goals
                        </button>
                      </div>

                      {quizSuggestion && (
                        <p
                          className="mt-3 rounded-xl border px-3.5 py-2.5 text-xs"
                          style={{
                            backgroundColor: 'rgba(224, 123, 90, 0.12)',
                            borderColor: 'rgba(224, 123, 90, 0.45)',
                            color: 'var(--ink)',
                          }}
                        >
                          {quizSuggestion.reason}
                        </p>
                      )}
                    </div>
                  )}

                  <p className="mt-4 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                    Body types are a starting point, not a label. Everyone is different, and
                    you can choose any class.
                  </p>
                </div>
              )}

              {modalStep === 2 && (
                <div>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                    Select one or more goals (optional). When a goal prioritizes a
                    specific outcome like flexibility or conditioning, it refines or
                    overrides your build default.
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2.5">
                    {TRAINING_GOALS.map((goal) => {
                      const active = goals.includes(goal.id);
                      return (
                        <button
                          key={goal.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleGoal(goal.id)}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors"
                          style={{
                            backgroundColor: active ? '#e07b5a' : 'var(--surface)',
                            borderColor: active ? '#e07b5a' : 'var(--hairline)',
                            color: active ? '#141311' : 'var(--ink)',
                          }}
                        >
                          {active && <Check size={15} strokeWidth={2.2} />}
                          <span>{goal.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <p className="mt-5 text-xs" style={{ color: 'var(--muted)' }}>
                    Currently matched to:{' '}
                    <strong style={{ color: 'var(--ink)' }}>
                      {planResult.bodyType.label}
                    </strong>{' '}
                    → Primary track suggestion:{' '}
                    <strong style={{ color: '#e07b5a' }}>
                      {planResult.recommendedTrackCategory}
                    </strong>
                    .
                  </p>
                </div>
              )}

              {modalStep === 3 && (
                <div className="space-y-5">
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                    Set your preferred experience tab, weekly rhythm, and 3D demo figure.
                    All fields are optional.
                  </p>

                  {/* Experience Level */}
                  <div>
                    <p
                      className="text-xs font-medium uppercase tracking-[0.14em]"
                      style={{ color: 'var(--muted)' }}
                    >
                      Experience level
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {LEVELS.map((lvl) => {
                        const active = level === lvl;
                        return (
                          <button
                            key={lvl}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setLevel(lvl)}
                            className="inline-flex min-h-[40px] items-center rounded-full border px-4 text-xs font-medium"
                            style={{
                              backgroundColor: active ? '#e07b5a' : 'var(--surface)',
                              borderColor: active ? '#e07b5a' : 'var(--hairline)',
                              color: active ? '#141311' : 'var(--ink)',
                            }}
                          >
                            {lvl}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Session Length & Weekly Cadence */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p
                        className="text-xs font-medium uppercase tracking-[0.14em]"
                        style={{ color: 'var(--muted)' }}
                      >
                        Preferred session length
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {DURATIONS.map((dur) => {
                          const active = preferredDuration === dur;
                          return (
                            <button
                              key={dur}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setPreferredDuration(dur)}
                              className="inline-flex min-h-[38px] items-center rounded-full border px-3.5 text-xs font-medium"
                              style={{
                                backgroundColor: active ? '#e07b5a' : 'var(--surface)',
                                borderColor: active ? '#e07b5a' : 'var(--hairline)',
                                color: active ? '#141311' : 'var(--ink)',
                              }}
                            >
                              {dur} min
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <p
                        className="text-xs font-medium uppercase tracking-[0.14em]"
                        style={{ color: 'var(--muted)' }}
                      >
                        Days per week
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {DAYS_OPTIONS.map((d) => {
                          const active = daysPerWeek === d;
                          return (
                            <button
                              key={d}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setDaysPerWeek(d)}
                              className="inline-flex h-9 w-10 items-center justify-center rounded-full border text-xs font-medium tabular-nums"
                              style={{
                                backgroundColor: active ? '#e07b5a' : 'var(--surface)',
                                borderColor: active ? '#e07b5a' : 'var(--hairline)',
                                color: active ? '#141311' : 'var(--ink)',
                              }}
                            >
                              {d}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Figure Preference for 3D Exercise Demos */}
                  <div>
                    <p
                      className="text-xs font-medium uppercase tracking-[0.14em]"
                      style={{ color: 'var(--muted)' }}
                    >
                      Exercise demo figure preference
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(['male', 'female'] as const).map((fig) => {
                        const active = figure === fig;
                        return (
                          <button
                            key={fig}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setFigure(fig)}
                            className="inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 text-xs font-medium capitalize"
                            style={{
                              backgroundColor: active ? '#e07b5a' : 'var(--surface)',
                              borderColor: active ? '#e07b5a' : 'var(--hairline)',
                              color: active ? '#141311' : 'var(--ink)',
                            }}
                          >
                            <User size={13} strokeWidth={1.7} />
                            {fig} anatomy model
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Optional Injuries / Limitations */}
                  <div>
                    <label
                      htmlFor="training-limitations"
                      className="block text-xs font-medium uppercase tracking-[0.14em]"
                      style={{ color: 'var(--muted)' }}
                    >
                      Injuries or limitations (optional)
                    </label>
                    <textarea
                      id="training-limitations"
                      rows={2}
                      value={limitations}
                      onChange={(e) => setLimitations(e.target.value)}
                      placeholder="E.g. sensitive wrists in planks, recovering knee, prefer low-impact..."
                      className="mt-2 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                      style={{
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--hairline)',
                        color: 'var(--ink)',
                      }}
                    />
                    <p className="mt-1.5 text-[11px]" style={{ color: 'var(--muted)' }}>
                      Privacy note: stored only with your training preferences for session
                      selection. For nutrition or health conditions, ask a qualified
                      professional.
                    </p>
                  </div>
                </div>
              )}

              {modalStep === 'result' && (
                <div className="space-y-4">
                  <div
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border px-4 py-3.5"
                    style={{
                      backgroundColor: 'rgba(224, 123, 90, 0.1)',
                      borderColor: 'rgba(224, 123, 90, 0.45)',
                    }}
                  >
                    <div>
                      <p className="text-xs font-medium" style={{ color: 'var(--ink)' }}>
                        Matched profile:{' '}
                        <strong>
                          {planResult.bodyType.label} ({planResult.bodyType.technicalName})
                        </strong>{' '}
                        · {level} · {preferredDuration} min · {daysPerWeek}x/week
                      </p>
                      <p className="mt-0.5 text-xs" style={{ color: 'var(--muted)' }}>
                        Pre-selected track in Disciplines:{' '}
                        <strong style={{ color: '#e07b5a' }}>
                          {planResult.recommendedTrackCategory}
                        </strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setModalStep(1)}
                      className="text-xs font-medium underline underline-offset-4"
                      style={{ color: 'var(--accent-ink)' }}
                    >
                      Change
                    </button>
                  </div>

                  {/* Top 3 Recommended Classes */}
                  <div className="space-y-3">
                    {planResult.recommendations.map((rec, idx) => (
                      <div
                        key={rec.key}
                        className="rounded-[18px] border p-4 sm:p-5"
                        style={{
                          backgroundColor: 'var(--surface)',
                          borderColor: idx === 0 ? '#e07b5a' : 'var(--hairline)',
                        }}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em]"
                                style={{
                                  backgroundColor:
                                    idx === 0 ? '#e07b5a' : 'var(--accent-soft)',
                                  color: idx === 0 ? '#141311' : 'var(--accent-ink)',
                                }}
                              >
                                {rec.trackCategory}
                              </span>
                              <span
                                className="rounded-full border px-2.5 py-0.5 text-[10px] font-medium"
                                style={{
                                  borderColor: 'var(--hairline)',
                                  color: 'var(--muted)',
                                }}
                              >
                                {rec.level}
                              </span>
                            </div>
                            <h3 className="font-editorial mt-2 text-xl font-normal">
                              {rec.title}
                            </h3>
                          </div>

                          <div
                            className="flex items-center gap-3 text-xs"
                            style={{ color: 'var(--muted)' }}
                          >
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Clock size={13} strokeWidth={1.6} />
                              {rec.durationMinutes} min
                            </span>
                            <span>Coach {rec.trainerName}</span>
                          </div>
                        </div>

                        <p
                          className="mt-2.5 text-xs leading-relaxed"
                          style={{ color: 'var(--ink)' }}
                        >
                          {rec.whyFits}
                        </p>

                        <div
                          className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3"
                          style={{ borderColor: 'var(--hairline)' }}
                        >
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Calendar
                              size={13}
                              strokeWidth={1.6}
                              style={{ color: '#e07b5a' }}
                            />
                            {rec.availableTimes.map((slot) => (
                              <span
                                key={slot}
                                className="rounded-full border px-2.5 py-0.5 text-[11px]"
                                style={{
                                  borderColor: 'var(--hairline)',
                                  color: 'var(--muted)',
                                }}
                              >
                                {slot}
                              </span>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() => void handleReservePrimary(rec.trackCategory)}
                            className="inline-flex min-h-[34px] items-center rounded-full border px-3.5 text-xs font-medium transition-colors hover:border-[#e07b5a]"
                            style={{
                              borderColor: 'var(--hairline)',
                              color: 'var(--ink)',
                            }}
                          >
                            Book this track
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                    Body types are a starting point, not a label. Everyone is different, and
                    you can choose any class. For nutrition or health conditions, ask a
                    qualified professional.
                  </p>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div
              className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4 sm:px-7"
              style={{ borderColor: 'var(--hairline)', backgroundColor: 'var(--surface)' }}
            >
              {modalStep !== 'result' ? (
                <>
                  <div className="flex items-center gap-2">
                    {modalStep > 1 && (
                      <button
                        type="button"
                        onClick={() => setModalStep((modalStep - 1) as 1 | 2)}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-4 text-xs font-medium"
                        style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                      >
                        <ArrowLeft size={14} strokeWidth={1.6} />
                        Back
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleSkip()}
                      className="inline-flex min-h-[42px] items-center rounded-full px-3 text-xs font-medium underline-offset-4 hover:underline"
                      style={{ color: 'var(--muted)' }}
                    >
                      Skip for now
                    </button>
                  </div>

                  {modalStep < 3 ? (
                    <button
                      type="button"
                      onClick={() => setModalStep((modalStep + 1) as 2 | 3)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 text-sm font-medium transition-transform hover:scale-[1.01]"
                      style={{
                        backgroundColor: 'var(--accent-strong)',
                        color: 'var(--accent-on-strong)',
                      }}
                    >
                      Continue
                      <ArrowRight size={15} strokeWidth={1.7} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleViewPlan()}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 text-sm font-medium transition-transform hover:scale-[1.01] disabled:opacity-60"
                      style={{
                        backgroundColor: 'var(--accent-strong)',
                        color: 'var(--accent-on-strong)',
                      }}
                    >
                      Continue
                      <ArrowRight size={15} strokeWidth={1.7} />
                    </button>
                  )}
                </>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleBrowseAllClasses}
                      className="inline-flex min-h-[42px] items-center rounded-full border px-4 text-xs font-medium"
                      style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                    >
                      Browse all classes
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalStep(1)}
                      className="inline-flex min-h-[42px] items-center rounded-full px-3.5 text-xs font-medium underline-offset-4 hover:underline"
                      style={{ color: 'var(--muted)' }}
                    >
                      Change my build
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleReservePrimary()}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 text-sm font-medium transition-transform hover:scale-[1.01]"
                    style={{
                      backgroundColor: 'var(--accent-strong)',
                      color: 'var(--accent-on-strong)',
                    }}
                  >
                    Reserve this class
                    <ArrowRight size={15} strokeWidth={1.7} />
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
