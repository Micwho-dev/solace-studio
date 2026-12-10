import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Repeat,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { useTrainingProfile } from '../../lib/trainingProfileContext';
import { BODY_TYPES, setRedirectAfterLogin } from '../../lib/bodyTypeMatching';
import { STUDIO_IMAGES } from '../../lib/images';
import {
  TRAINING_TRACKS,
  type TrackLevel,
  type TrainingTrack,
} from '../../lib/trainingTracks';
import type { StudioClass } from '../../lib/types';
import { EditorialImage } from '../ui/EditorialImage';
import { ExerciseAccordionItem } from './ExerciseDemoPanel';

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
  const {
    trainingProfile,
    recommendedTrackId,
    recommendedLevel,
    preferredFigure,
    openPersonalizeModal,
  } = useTrainingProfile();
  const [selectedId, setSelectedId] = useState<string>(
    recommendedTrackId ?? 'muscle-building'
  );
  const [activeLevel, setActiveLevel] = useState<TrackLevel>(
    recommendedLevel ?? 'Beginner'
  );
  const [openExerciseIdx, setOpenExerciseIdx] = useState<number | null>(0);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);
  const reduced = useReducedMotion();
  const trackStripRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    dragged: false,
  });
  const suppressClickRef = useRef(false);

  useEffect(() => {
    const onSelectTrack = (ev: Event) => {
      const custom = ev as CustomEvent<{ trackId?: string }>;
      const tid = custom.detail?.trackId;
      if (!tid) return;
      if (TRAINING_TRACKS.some((t) => t.id === tid)) {
        setSelectedId(tid);
        setOpenExerciseIdx(null);
      }
    };
    window.addEventListener('solace:select-track', onSelectTrack);
    return () => window.removeEventListener('solace:select-track', onSelectTrack);
  }, []);

  useEffect(() => {
    const el = trackStripRef.current;
    if (!el) return;

    const updateScrollButtons = () => {
      setCanScrollPrev(el.scrollLeft > 1);
      setCanScrollNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    };

    updateScrollButtons();
    const rafId = requestAnimationFrame(updateScrollButtons);

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || e.deltaY === 0) return;

      const atStart = el.scrollLeft <= 1;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1;
      if ((e.deltaY < 0 && atStart) || (e.deltaY > 0 && atEnd)) {
        return;
      }

      e.preventDefault();
      el.scrollBy({ left: e.deltaY, behavior: 'auto' });
    };

    const onMouseMove = (e: MouseEvent) => {
      const drag = dragStateRef.current;
      if (!drag.isDown) return;
      const dx = e.clientX - drag.startX;
      if (!drag.dragged && Math.abs(dx) > 6) {
        drag.dragged = true;
        el.style.scrollSnapType = 'none';
      }
      if (drag.dragged) {
        el.scrollLeft = drag.scrollLeft - dx;
      }
    };

    const onMouseUp = () => {
      const drag = dragStateRef.current;
      if (!drag.isDown) return;
      if (drag.dragged) {
        suppressClickRef.current = true;
        requestAnimationFrame(() => {
          setTimeout(() => {
            suppressClickRef.current = false;
          }, 0);
        });
      }
      drag.isDown = false;
      drag.dragged = false;
      el.style.scrollSnapType = '';
    };

    el.addEventListener('scroll', updateScrollButtons, { passive: true });
    el.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', updateScrollButtons);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener('scroll', updateScrollButtons);
      el.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', updateScrollButtons);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  const scrollTracksBy = (dir: -1 | 1) => {
    const el = trackStripRef.current;
    if (!el) return;
    if (dir === -1 && !canScrollPrev) return;
    if (dir === 1 && !canScrollNext) return;

    const firstCard = el.firstElementChild as HTMLElement | null;
    const cardWidth = firstCard?.getBoundingClientRect().width ?? 300;
    const styles = window.getComputedStyle(el);
    const gap = Number.parseFloat(styles.columnGap || styles.gap) || 16;
    const amount = Math.round(cardWidth + gap);

    el.scrollBy({
      left: dir * amount,
      behavior: reduced ? 'auto' : 'smooth',
    });
  };

  useEffect(() => {
    if (recommendedTrackId) {
      setSelectedId(recommendedTrackId);
    }
    if (recommendedLevel) {
      setActiveLevel(recommendedLevel);
    }
  }, [recommendedTrackId, recommendedLevel]);

  const matchedBuild = trainingProfile
    ? BODY_TYPES.find((b) => b.id === trainingProfile.bodyType)
    : null;

  const selectedTrack =
    TRAINING_TRACKS.find((t) => t.id === selectedId) ?? TRAINING_TRACKS[0];

  function handleSelectTrack(track: TrainingTrack) {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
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

  const trackReserveTarget = `/app/timetable?category=${encodeURIComponent(selectedTrack.category)}`;
  const targetHref = user
    ? isAdmin
      ? '/admin/classes'
      : trackReserveTarget
    : `/signup?redirect=${encodeURIComponent(trackReserveTarget)}`;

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
                {track.formatNote.replace(/^Structure:\s*/i, '')}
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
                defaultFigure={preferredFigure}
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

        {/* Long-term skill goals (elite movements kept outside standard track levels) */}
        {track.longTermGoals && track.longTermGoals.length > 0 && (
          <div
            className="mt-5 rounded-2xl border p-4 sm:p-5"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--hairline)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p
                className="text-xs font-medium uppercase tracking-[0.14em]"
                style={{ color: 'var(--accent-ink)' }}
              >
                Long-term skill goals (beyond standard classes)
              </p>
              <span className="text-[11px]" style={{ color: 'var(--muted)' }}>
                Progress at your own pace under a coach&apos;s guidance
              </span>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {track.longTermGoals.map((goal) => (
                <div
                  key={goal.name}
                  className="rounded-xl border px-3.5 py-3 text-xs"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--hairline)',
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium" style={{ color: 'var(--ink)' }}>
                      {goal.name}
                    </p>
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent-ink)',
                      }}
                    >
                      {goal.timeline}
                    </span>
                  </div>
                  <p className="mt-1.5 leading-relaxed" style={{ color: 'var(--muted)' }}>
                    <strong style={{ color: 'var(--ink)' }}>Prerequisites:</strong>{' '}
                    {goal.prerequisites}
                  </p>
                  <p className="mt-1 text-[11px]" style={{ color: 'var(--muted)' }}>
                    {goal.note}
                  </p>
                </div>
              ))}
            </div>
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
            onClick={() => {
              if (!user) setRedirectAfterLogin(trackReserveTarget);
            }}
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
      className="border-b py-24 sm:py-28"
      style={{ borderColor: 'var(--hairline)' }}
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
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
          <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
            <p className="max-w-sm text-sm" style={{ color: 'var(--muted)' }}>
              Select any track card, then tap any exercise row to open step-by-step
              form cues, muscles worked, and demo controls.
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => scrollTracksBy(-1)}
                aria-label="Previous tracks"
                aria-disabled={!canScrollPrev}
                className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition-all sm:h-10 sm:w-10 ${
                  canScrollPrev
                    ? 'hover:border-[#e07b5a] hover:text-[#e07b5a]'
                    : 'pointer-events-none opacity-35'
                }`}
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--hairline)',
                  color: 'var(--ink)',
                }}
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => scrollTracksBy(1)}
                aria-label="Next tracks"
                aria-disabled={!canScrollNext}
                className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition-all sm:h-10 sm:w-10 ${
                  canScrollNext
                    ? 'hover:border-[#e07b5a] hover:text-[#e07b5a]'
                    : 'pointer-events-none opacity-35'
                }`}
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--hairline)',
                  color: 'var(--ink)',
                }}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Personalized build banner (logged-in accounts only) */}
        {user && (
          <div
            className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs"
            style={{
              backgroundColor: matchedBuild
                ? 'rgba(224, 123, 90, 0.08)'
                : 'var(--surface)',
              borderColor: matchedBuild
                ? 'rgba(224, 123, 90, 0.4)'
                : 'var(--hairline)',
            }}
          >
            {matchedBuild ? (
              <>
                <span style={{ color: 'var(--ink)' }}>
                  Matched to your{' '}
                  <strong style={{ color: '#e07b5a' }}>
                    {matchedBuild.label} ({matchedBuild.technicalName})
                  </strong>{' '}
                  · Pre-selected{' '}
                  <strong>
                    {TRAINING_TRACKS.find((t) => t.id === recommendedTrackId)?.category ??
                      selectedTrack.category}
                  </strong>{' '}
                  ({activeLevel})
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openPersonalizeModal({ intent: 'edit', step: 'result' })}
                    className="font-medium underline underline-offset-4"
                    style={{ color: '#e07b5a' }}
                  >
                    View my plan
                  </button>
                  <button
                    type="button"
                    onClick={() => openPersonalizeModal({ intent: 'edit', step: 1 })}
                    className="font-medium underline underline-offset-4"
                    style={{ color: 'var(--muted)' }}
                  >
                    Change build
                  </button>
                </div>
              </>
            ) : (
              <>
                <span style={{ color: 'var(--muted)' }}>
                  Not sure which discipline to start with? Match a track and timetable
                  slots to your build and goals in 30 seconds.
                </span>
                <button
                  type="button"
                  onClick={() => openPersonalizeModal({ intent: 'edit', step: 1 })}
                  className="inline-flex min-h-[34px] items-center rounded-full border px-3.5 font-medium transition-colors hover:border-[#e07b5a]"
                  style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                >
                  Personalize my track
                </button>
              </>
            )}
          </div>
        )}

        {/* 6 Interactive Photo Track Cards: Horizontal Scrollable Row with Snap + Hidden Scrollbar */}
        <div
          ref={trackStripRef}
          onMouseDown={(e) => {
            if (e.button !== 0 || !trackStripRef.current) return;
            dragStateRef.current = {
              isDown: true,
              startX: e.clientX,
              scrollLeft: trackStripRef.current.scrollLeft,
              dragged: false,
            };
          }}
          className="solace-track-strip mt-8 flex cursor-grab select-none gap-4 pb-3 active:cursor-grabbing"
          role="list"
          aria-label="Training tracks"
        >
          {TRAINING_TRACKS.map((track) => {
            const isSelected = selectedTrack.id === track.id;
            const photo = STUDIO_IMAGES.classes[track.category] ?? STUDIO_IMAGES.studio;

            return (
              <div
                key={track.id}
                role="listitem"
                className="shrink-0 snap-start"
              >
                <div
                  id={`track-card-${track.id}-grid`}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleSelectTrack(track)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectTrack(track);
                    }
                  }}
                  onMouseEnter={(e) => e.currentTarget.classList.add('is-hovered')}
                  onMouseLeave={(e) => e.currentTarget.classList.remove('is-hovered')}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== 'touch') e.currentTarget.classList.add('is-hovered');
                  }}
                  onPointerLeave={(e) => e.currentTarget.classList.remove('is-hovered')}
                  aria-expanded={isSelected}
                  aria-controls={`track-panel-${track.id}-main`}
                  className={`solace-track-card group relative flex min-h-[250px] w-[268px] flex-col justify-between overflow-hidden rounded-[var(--radius-card)] border p-5 text-left sm:w-[290px] lg:w-[300px] ${
                    isSelected ? 'is-selected' : ''
                  }`}
                  style={{
                    borderColor: isSelected ? '#e07b5a' : 'var(--hairline)',
                    boxShadow: isSelected
                      ? '0 14px 36px rgba(224, 123, 90, 0.24)'
                      : 'var(--shadow-card)',
                  }}
                >
                  {/* Background Discipline Photo */}
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    draggable={false}
                    className="solace-track-card__img pointer-events-none absolute inset-0 z-0 h-full w-full object-cover group-hover:scale-[1.06] group-focus-visible:scale-[1.06]"
                    style={{ filter: 'saturate(0.82) contrast(1.04)' }}
                  />

                  {/* Light Default Gradient Overlay for depth */}
                  <div
                    aria-hidden="true"
                    className="solace-track-card__scrim-default pointer-events-none absolute inset-0 z-[1]"
                    style={{
                      background: isSelected
                        ? 'linear-gradient(180deg, rgba(20,18,16,0.12) 0%, rgba(20,18,16,0.34) 55%, rgba(20,18,16,0.72) 86%, rgba(224,123,90,0.30) 100%)'
                        : 'linear-gradient(180deg, rgba(20,18,16,0.10) 0%, rgba(20,18,16,0.22) 60%, rgba(20,18,16,0.58) 100%)',
                    }}
                  />

                  {/* Darker Hover/Focus Gradient Overlay (~75-85% bottom for readability) */}
                  <div
                    aria-hidden="true"
                    className="solace-track-card__scrim-hover pointer-events-none absolute inset-0 z-[2] group-hover:opacity-100 group-focus-visible:opacity-100 group-focus-within:opacity-100"
                    style={{
                      background: isSelected
                        ? 'linear-gradient(180deg, rgba(20,18,16,0.26) 0%, rgba(20,18,16,0.78) 58%, rgba(20,18,16,0.90) 86%, rgba(224,123,90,0.36) 100%)'
                        : 'linear-gradient(180deg, rgba(20,18,16,0.25) 0%, rgba(20,18,16,0.76) 58%, rgba(20,18,16,0.92) 100%)',
                    }}
                  />

                  {/* Top Label Pill (Right-aligned without icon badge) */}
                  <div className="pointer-events-none relative z-10 flex w-full items-center justify-end">
                    <span
                      className="rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] backdrop-blur-md"
                      style={{
                        backgroundColor: 'rgba(20, 18, 16, 0.68)',
                        color: isSelected ? '#e07b5a' : '#e6dfd7',
                      }}
                    >
                      {track.tagline}
                    </span>
                  </div>

                  {/* Bottom Hover-Reveal Title, Description & CTA Row */}
                  <div className="pointer-events-none relative z-10 mt-auto w-full pt-10">
                    <h3 className="solace-track-reveal-title font-editorial text-xl font-normal text-[#f7f3ee] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
                      {track.category}
                    </h3>
                    <p className="solace-track-reveal-desc mt-1 line-clamp-2 text-xs leading-relaxed text-[#d6cfc7] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
                      {track.cardSummary}
                    </p>

                    <div className="solace-track-reveal-cta mt-4 flex items-center justify-between gap-2 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
                      <span
                        className="inline-flex items-center gap-1.5 text-xs font-medium"
                        style={{ color: isSelected ? '#e07b5a' : '#f7f3ee' }}
                      >
                        {isSelected ? (
                          <>
                            <Check size={14} strokeWidth={2.2} />
                            Selected track
                          </>
                        ) : (
                          'Choose track'
                        )}
                      </span>

                      <span
                        aria-hidden="true"
                        className="solace-track-card__arrow inline-flex h-8 w-8 items-center justify-center rounded-full border"
                      >
                        <ArrowUpRight size={15} strokeWidth={1.8} />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive Detail + Exercise Demo Panel below track cards */}
        <div>
          <AnimatePresence mode="wait">
            {renderDetailPanel(selectedTrack, 'main')}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
