import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Check,
  Clock,
  Compass,
  Dumbbell,
  Flower2,
  Repeat,
  StretchHorizontal,
  Wrench,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { STUDIO_IMAGES } from '../../lib/images';
import {
  TRAINING_TRACKS,
  type TrackLevel,
  type TrainingTrack,
} from '../../lib/trainingTracks';
import type { ClassCategory, StudioClass } from '../../lib/types';
import { EditorialImage } from '../ui/EditorialImage';
import { ExerciseAccordionItem } from './ExerciseDemoPanel';

const TRACK_ICONS: Record<ClassCategory, typeof Dumbbell> = {
  'Muscle Building': Dumbbell,
  Yoga: Flower2,
  Calisthenics: Activity,
  Pilates: Compass,
  Strength: Dumbbell,
  HIIT: Zap,
  Mobility: StretchHorizontal,
};

const LEVELS: TrackLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

interface ClassesIndexSectionProps {
  classes: StudioClass[];
  loading: boolean;
}

export function ClassesIndexSection({
  classes,
  loading,
}: ClassesIndexSectionProps) {
  const { user, isAdmin } = useAuth();
  const [selectedId, setSelectedId] = useState<string>('muscle-building');
  const [activeLevel, setActiveLevel] = useState<TrackLevel>('Beginner');
  const [openExerciseIdx, setOpenExerciseIdx] = useState<number | null>(0);
  const reduced = useReducedMotion();

  const selectedTrack =
    TRAINING_TRACKS.find((t) => t.id === selectedId) ?? TRAINING_TRACKS[0];

  function handleSelectTrack(track: TrainingTrack) {
    setSelectedId(track.id);
    setOpenExerciseIdx(null);
  }

  function handleSelectLevel(lvl: TrackLevel) {
    setActiveLevel(lvl);
    setOpenExerciseIdx(null);
  }

  const matchingLiveClasses = classes.filter(
    (c) => c.category === selectedTrack.category
  );

  const targetHref = user
    ? isAdmin
      ? '/admin/classes'
      : `/app/timetable?category=${encodeURIComponent(selectedTrack.category)}`
    : '/signup';

  const renderDetailPanel = (track: TrainingTrack, suffix: string): ReactNode => {
    const levelData = track.levels[activeLevel];
    const previewImage =
      STUDIO_IMAGES.classes[track.category] ?? STUDIO_IMAGES.studio;

    return (
      <motion.div
        id={`track-panel-${track.id}-${suffix}`}
        role="region"
        aria-labelledby={`track-card-${track.id}-grid`}
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
        animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="theme-surface mt-5 overflow-hidden rounded-[var(--radius-card)] border p-5 sm:p-8"
        style={{ boxShadow: 'var(--shadow-soft)' }}
      >
        {/* Top Track Overview + Studio Image */}
        <div
          className="grid gap-6 border-b pb-6 lg:grid-cols-12 lg:items-center"
          style={{ borderColor: 'var(--hairline)' }}
        >
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="text-xs font-medium uppercase tracking-[0.16em]"
                style={{ color: 'var(--accent-ink)' }}
              >
                {track.tagline}
              </span>
              {track.focusTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--hairline)',
                    color: 'var(--accent-ink)',
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>

            <h3 className="font-editorial mt-2 text-2xl font-normal sm:text-3xl">
              {track.category}
            </h3>
            <p
              className="mt-2.5 text-sm leading-relaxed"
              style={{ color: 'var(--muted)' }}
            >
              {track.description}
            </p>

            {/* Session Info Strip */}
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div
                className="rounded-xl border px-3.5 py-2.5"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--hairline)',
                }}
              >
                <p
                  className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em]"
                  style={{ color: 'var(--muted)' }}
                >
                  <Clock size={12} /> Duration
                </p>
                <p className="tabular-nums mt-0.5 text-xs font-medium">
                  {track.sessionInfo.duration}
                </p>
              </div>
              <div
                className="rounded-xl border px-3.5 py-2.5"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--hairline)',
                }}
              >
                <p
                  className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em]"
                  style={{ color: 'var(--muted)' }}
                >
                  <Repeat size={12} /> Frequency
                </p>
                <p className="tabular-nums mt-0.5 text-xs font-medium">
                  {track.sessionInfo.frequency}
                </p>
              </div>
              <div
                className="rounded-xl border px-3.5 py-2.5"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--hairline)',
                }}
              >
                <p
                  className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em]"
                  style={{ color: 'var(--muted)' }}
                >
                  <Wrench size={12} /> Equipment
                </p>
                <p className="mt-0.5 text-xs font-medium">
                  {track.sessionInfo.equipment}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <EditorialImage
              key={track.category}
              image={previewImage}
              aspectClassName="aspect-[4/3]"
              fallbackLabel={track.category}
            />
          </div>
        </div>

        {/* Level Tabs + Format / Safety Notes */}
        <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h4 className="font-editorial text-xl font-normal">
              Workout Program
            </h4>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--muted)' }}>
              {levelData.summary} · Click any exercise row for demo &amp; steps.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Difficulty level"
            className="inline-flex self-start rounded-full border p-1 sm:self-auto"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--hairline)',
            }}
          >
            {LEVELS.map((lvl) => {
              const active = activeLevel === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectLevel(lvl)}
                  className="relative min-h-[38px] rounded-full px-3.5 text-xs font-medium transition-colors"
                  style={{
                    color: active ? 'var(--accent-on-strong)' : 'var(--ink)',
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId={`level-tab-${suffix}`}
                      transition={
                        reduced
                          ? { duration: 0.12 }
                          : { type: 'spring', stiffness: 380, damping: 32 }
                      }
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full"
                      style={{ backgroundColor: 'var(--accent-strong)' }}
                    />
                  )}
                  <span className="relative z-10">{lvl}</span>
                </button>
              );
            })}
          </div>
        </div>

        {(track.formatNote || levelData.warmup) && (
          <div
            className="mt-4 space-y-1 rounded-xl border px-4 py-3 text-xs"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--hairline)',
              color: 'var(--muted)',
            }}
          >
            {track.formatNote && (
              <p>
                <strong style={{ color: 'var(--ink)' }}>Structure:</strong>{' '}
                {track.formatNote}
              </p>
            )}
            {levelData.warmup && (
              <p>
                <strong style={{ color: 'var(--ink)' }}>Warm-up:</strong>{' '}
                {levelData.warmup}
              </p>
            )}
            {levelData.cooldown && (
              <p>
                <strong style={{ color: 'var(--ink)' }}>Cool-down:</strong>{' '}
                {levelData.cooldown}
              </p>
            )}
          </div>
        )}

        {track.safetyNote && (
          <div
            role="note"
            className="mt-3 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs"
            style={{
              backgroundColor: 'var(--warning-soft)',
              borderColor: 'var(--warning)',
              color: 'var(--warning)',
            }}
          >
            <AlertTriangle size={15} className="mt-0.5 shrink-0" />
            <span>{track.safetyNote}</span>
          </div>
        )}

        {/* Clickable Accordion Workout Exercise Rows */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${track.id}-${activeLevel}`}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="mt-4 divide-y overflow-hidden rounded-2xl border"
            style={{ borderColor: 'var(--hairline)' }}
          >
            {levelData.exercises.map((ex, idx) => (
              <ExerciseAccordionItem
                key={ex.id}
                exercise={ex}
                index={idx}
                total={levelData.exercises.length}
                isOpen={openExerciseIdx === idx}
                onToggle={() =>
                  setOpenExerciseIdx((prev) => (prev === idx ? null : idx))
                }
                nextExerciseName={
                  idx + 1 < levelData.exercises.length
                    ? levelData.exercises[idx + 1].name
                    : null
                }
                onNext={() =>
                  setOpenExerciseIdx(
                    idx + 1 < levelData.exercises.length ? idx + 1 : null
                  )
                }
              />
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Sub-list (Calisthenics Push-Up Progression Ladder) */}
        {track.subListSteps && (
          <div
            className="mt-5 rounded-2xl border p-4 sm:p-5"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--hairline)',
            }}
          >
            <p
              className="text-xs font-medium uppercase tracking-[0.14em]"
              style={{ color: 'var(--accent-ink)' }}
            >
              {track.subListTitle}
            </p>
            <ol className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
              {track.subListSteps.map((step, i) => (
                <li key={step} className="inline-flex items-center gap-1.5">
                  <span
                    className="rounded-full border px-2.5 py-1 font-medium"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--hairline)',
                      color: 'var(--ink)',
                    }}
                  >
                    <span className="tabular-nums mr-1 opacity-60">{i + 1}.</span>
                    {step}
                  </span>
                  {i < track.subListSteps!.length - 1 && (
                    <span aria-hidden="true" style={{ color: 'var(--muted)' }}>
                      →
                    </span>
                  )}
                </li>
              ))}
            </ol>
            {track.subListMeta && (
              <p
                className="mt-3 text-xs leading-relaxed"
                style={{ color: 'var(--muted)' }}
              >
                {track.subListMeta}
              </p>
            )}
          </div>
        )}

        {/* Live Studio Classes + CTA */}
        <div
          className="mt-6 flex flex-col justify-between gap-4 border-t pt-5 sm:flex-row sm:items-center"
          style={{ borderColor: 'var(--hairline)' }}
        >
          <div className="text-xs" style={{ color: 'var(--muted)' }}>
            {loading ? (
              <span>Checking live studio classes…</span>
            ) : matchingLiveClasses.length > 0 ? (
              <span>
                <strong style={{ color: 'var(--ink)' }}>
                  Studio classes in {track.category}:
                </strong>{' '}
                {matchingLiveClasses
                  .map((c) => `${c.title} (${c.duration_minutes}m)`)
                  .join(' · ')}
              </span>
            ) : (
              <span>
                New {track.category} sessions are scheduled weekly by SOLACE
                coaches.
              </span>
            )}
          </div>

          <Link
            to={targetHref}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full px-6 text-xs font-medium transition-transform hover:scale-[1.02]"
            style={{
              backgroundColor: 'var(--accent-strong)',
              color: 'var(--accent-on-strong)',
            }}
          >
            {user
              ? `Browse ${track.category} schedule`
              : `Start ${track.category} plan`}
            <ArrowRight size={14} strokeWidth={1.6} />
          </Link>
        </div>
      </motion.div>
    );
  };

  return (
    <section
      id="classes"
      className="border-b py-16 sm:py-24"
      style={{ borderColor: 'var(--hairline)' }}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p
              className="text-xs font-medium uppercase tracking-[0.18em]"
              style={{ color: 'var(--accent-ink)' }}
            >
              Programs &amp; Exercise Tracks
            </p>
            <h2
              className="font-editorial mt-2 font-normal"
              style={{ fontSize: 'var(--text-h2)' }}
            >
              Choose your training discipline.
            </h2>
          </div>
          <p className="max-w-sm text-sm" style={{ color: 'var(--muted)' }}>
            Select any track card, then tap any exercise row to open step-by-step
            form cues, muscles worked, and demo controls.
          </p>
        </div>

        {/* 6 Interactive Track Cards (3 cols desktop, 2 cols tablet, 1 col mobile) */}
        <div className="mt-8 grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
          {TRAINING_TRACKS.map((track, idx) => {
            const Icon = TRACK_ICONS[track.category];
            const isSelected = selectedTrack.id === track.id;

            return (
              <div key={track.id} className="contents md:block">
                <motion.button
                  id={`track-card-${track.id}-grid`}
                  type="button"
                  onClick={() => handleSelectTrack(track)}
                  aria-expanded={isSelected}
                  aria-controls={`track-panel-${track.id}-desktop`}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
                  whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-20px' }}
                  whileHover={reduced ? undefined : { y: -3 }}
                  whileTap={reduced ? undefined : { scale: 0.99 }}
                  transition={{
                    duration: 0.3,
                    delay: idx * 0.04,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="group relative flex h-full min-h-[172px] w-full flex-col justify-between overflow-hidden rounded-[var(--radius-card)] border p-5 text-left transition-colors"
                  style={{
                    backgroundColor: isSelected
                      ? 'transparent'
                      : 'var(--surface)',
                    borderColor: isSelected
                      ? 'var(--accent-strong)'
                      : 'var(--hairline)',
                    color: isSelected
                      ? 'var(--accent-on-strong)'
                      : 'var(--ink)',
                    boxShadow: isSelected
                      ? 'var(--shadow-soft)'
                      : 'var(--shadow-card)',
                  }}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="landing-track-card-bg"
                      transition={
                        reduced
                          ? { duration: 0.15 }
                          : { type: 'spring', stiffness: 360, damping: 32 }
                      }
                      aria-hidden="true"
                      className="absolute inset-0 -z-0"
                      style={{
                        background:
                          'linear-gradient(135deg, var(--accent-strong) 0%, var(--accent) 100%)',
                      }}
                    />
                  )}

                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors"
                        style={{
                          backgroundColor: isSelected
                            ? 'rgba(255, 255, 255, 0.18)'
                            : 'var(--accent-soft)',
                          color: isSelected
                            ? 'var(--accent-on-strong)'
                            : 'var(--accent-ink)',
                        }}
                      >
                        <Icon size={19} strokeWidth={1.6} />
                      </span>
                      <span
                        className="text-[11px] font-medium uppercase tracking-[0.14em]"
                        style={{
                          color: isSelected
                            ? 'var(--accent-on-strong)'
                            : 'var(--muted)',
                          opacity: isSelected ? 0.92 : 1,
                        }}
                      >
                        {track.tagline}
                      </span>
                    </div>

                    <h3 className="font-editorial mt-4 text-xl font-normal">
                      {track.category}
                    </h3>
                    <p
                      className="mt-1.5 text-xs leading-relaxed"
                      style={{
                        color: isSelected
                          ? 'var(--accent-on-strong)'
                          : 'var(--muted)',
                        opacity: isSelected ? 0.92 : 1,
                      }}
                    >
                      {track.cardSummary}
                    </p>
                  </div>

                  <div className="relative z-10 mt-4 flex items-center gap-1.5 text-xs font-medium">
                    {isSelected ? (
                      <>
                        <Check size={14} strokeWidth={2} />
                        <span>Selected track</span>
                      </>
                    ) : (
                      <>
                        <span>Choose track</span>
                        <ArrowRight
                          size={13}
                          strokeWidth={1.6}
                          className="transition-transform group-hover:translate-x-1"
                        />
                      </>
                    )}
                  </div>
                </motion.button>

                {/* Mobile (< 768px): detail panel opens directly beneath the selected card */}
                <div className="md:hidden">
                  <AnimatePresence mode="wait">
                    {isSelected && renderDetailPanel(track, 'mobile')}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tablet & Desktop (>= 768px): detail panel renders smoothly below the 2/3-col grid */}
        <div className="hidden md:block">
          <AnimatePresence mode="wait">
            {renderDetailPanel(selectedTrack, 'desktop')}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
