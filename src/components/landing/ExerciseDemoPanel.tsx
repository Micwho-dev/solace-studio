import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  ChevronDown,
  Pause,
  Play,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { WorkoutExercise } from '../../lib/trainingTracks';

interface ExerciseMediaPlayerProps {
  exercise: WorkoutExercise;
}

function ExerciseMediaPlayer({ exercise }: ExerciseMediaPlayerProps) {
  const reduced = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  // Respect prefers-reduced-motion: never autoplay moving video; start paused on static poster
  const [playing, setPlaying] = useState(false);
  const [ytLoaded, setYtLoaded] = useState(false);

  const { media } = exercise;

  function toggleVideoPlayback() {
    if (media.type === 'video' && videoRef.current) {
      if (playing) {
        videoRef.current.pause();
        setPlaying(false);
      } else {
        void videoRef.current.play();
        setPlaying(true);
      }
      return;
    }
    setPlaying((prev) => !prev);
  }

  if (media.type === 'youtube' && media.url) {
    const safeUrl = media.url.includes('youtube.com')
      ? media.url.replace('youtube.com', 'youtube-nocookie.com')
      : media.url;

    return (
      <div
        className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border"
        style={{
          borderColor: 'var(--hairline)',
          backgroundColor: 'var(--surface-elevated)',
        }}
      >
        {ytLoaded ? (
          <iframe
            src={`${safeUrl}${safeUrl.includes('?') ? '&' : '?'}autoplay=1&mute=1&rel=0`}
            title={`${exercise.name} demonstration video`}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => setYtLoaded(true)}
            aria-label={`Load video demonstration for ${exercise.name}`}
            className="group relative flex h-full w-full items-center justify-center text-left"
          >
            {media.poster && (
              <img
                src={media.poster}
                alt={`${exercise.name} preview`}
                loading="lazy"
                className="solace-photo-grade absolute inset-0 h-full w-full object-cover opacity-55"
              />
            )}
            <div className="relative z-10 flex flex-col items-center gap-2 px-4 text-center">
              <span
                className="inline-flex h-12 w-12 items-center justify-center rounded-full transition-transform group-hover:scale-105"
                style={{
                  backgroundColor: 'var(--accent-strong)',
                  color: 'var(--accent-on-strong)',
                }}
              >
                <Play size={18} className="ml-0.5" />
              </span>
              <span className="rounded-full bg-black/70 px-3 py-1 text-xs font-medium text-white">
                Click to load demo video
              </span>
            </div>
          </button>
        )}
      </div>
    );
  }

  if (media.type === 'video' && media.url) {
    return (
      <div
        className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border"
        style={{
          borderColor: 'var(--hairline)',
          backgroundColor: 'var(--surface-elevated)',
        }}
      >
        <video
          ref={videoRef}
          src={media.url}
          poster={media.poster}
          muted
          loop
          playsInline
          preload="none"
          aria-label={`${exercise.name} movement demonstration`}
          className="solace-photo-grade h-full w-full object-cover"
        />
        <button
          type="button"
          onClick={toggleVideoPlayback}
          aria-label={playing ? `Pause ${exercise.name} demo` : `Play ${exercise.name} demo`}
          className="absolute bottom-3 left-3 inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-black/75 px-3.5 text-xs font-medium text-white backdrop-blur-sm transition-transform hover:scale-105"
        >
          {playing ? <Pause size={13} /> : <Play size={13} />}
          {playing ? 'Pause' : 'Play demo'}
        </button>
      </div>
    );
  }

  if (media.type === 'gif' && media.url) {
    return (
      <div
        className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border"
        style={{
          borderColor: 'var(--hairline)',
          backgroundColor: 'var(--surface-elevated)',
        }}
      >
        <img
          src={reduced && !playing && media.poster ? media.poster : media.url}
          alt={`${exercise.name} demonstration`}
          loading="lazy"
          className="solace-photo-grade h-full w-full object-cover"
        />
        {reduced && media.poster && (
          <button
            type="button"
            onClick={toggleVideoPlayback}
            aria-label={playing ? `Pause ${exercise.name} gif` : `Play ${exercise.name} gif`}
            className="absolute bottom-3 left-3 inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-black/75 px-3.5 text-xs font-medium text-white backdrop-blur-sm"
          >
            {playing ? <Pause size={13} /> : <Play size={13} />}
            {playing ? 'Static frame' : 'Play demo'}
          </button>
        )}
      </div>
    );
  }

  // Labeled placeholder when no clip URL is supplied (easily swappable in trainingTracks.ts)
  return (
    <div
      className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border"
      style={{
        borderColor: 'var(--hairline)',
        backgroundColor: 'var(--surface-elevated)',
      }}
    >
      {media.poster && (
        <img
          src={media.poster}
          alt={`${exercise.name} studio demo placeholder`}
          loading="lazy"
          className="solace-photo-grade absolute inset-0 h-full w-full object-cover opacity-45"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(20, 19, 17, 0.25) 0%, rgba(20, 19, 17, 0.86) 100%)',
        }}
      />

      {/* Animated tempo cadence bar when active (disabled under reduced motion) */}
      <div className="relative z-10 flex h-full flex-col justify-between p-4 text-white">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full border border-white/25 bg-black/45 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em]">
            Demo Placeholder · {exercise.tempo}
          </span>
          <button
            type="button"
            onClick={toggleVideoPlayback}
            aria-label={
              playing
                ? `Pause ${exercise.name} tempo preview`
                : `Play ${exercise.name} tempo preview`
            }
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-transform hover:scale-105"
            style={{
              backgroundColor: 'var(--accent-strong)',
              color: 'var(--accent-on-strong)',
            }}
          >
            {playing ? <Pause size={12} /> : <Play size={12} />}
            {playing ? 'Pause guide' : 'Play guide'}
          </button>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium text-white/95">
            {media.label ?? `${exercise.name} demonstration`}
          </p>
          {playing && !reduced && (
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="h-full w-1/2 rounded-full"
                style={{ backgroundColor: 'var(--accent)' }}
              />
            </div>
          )}
          <p className="text-[11px] text-white/75">
            Swap <code>media.url</code> in <code>src/lib/trainingTracks.ts</code>{' '}
            with an MP4 or YouTube embed.
          </p>
        </div>
      </div>
    </div>
  );
}

interface ExerciseAccordionItemProps {
  exercise: WorkoutExercise;
  index: number;
  total: number;
  isOpen: boolean;
  onToggle: () => void;
  onNext: () => void;
  nextExerciseName: string | null;
}

export function ExerciseAccordionItem({
  exercise,
  index,
  isOpen,
  onToggle,
  onNext,
  nextExerciseName,
}: ExerciseAccordionItemProps) {
  const reduced = useReducedMotion();
  const panelId = `exercise-panel-${exercise.id}`;
  const buttonId = `exercise-btn-${exercise.id}`;

  return (
    <div>
      <button
        id={buttonId}
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="flex min-h-[60px] w-full items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors hover:bg-black/[0.025] dark:hover:bg-white/[0.03]"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="tabular-nums text-xs font-medium"
              style={{ color: 'var(--accent-ink)' }}
            >
              {String(index + 1).padStart(2, '0')}
            </span>
            <p className="text-sm font-medium" style={{ color: 'var(--ink)' }}>
              {exercise.name}
            </p>
          </div>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--muted)' }}>
            Cue: {exercise.cue}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <span
            className="tabular-nums hidden rounded-full px-3 py-1 text-xs font-medium sm:inline-flex"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent-ink)',
            }}
          >
            {exercise.sets} x {exercise.reps}
          </span>
          <span
            className="tabular-nums hidden rounded-full border px-2.5 py-1 text-xs md:inline-flex"
            style={{
              borderColor: 'var(--hairline)',
              color: 'var(--muted)',
            }}
          >
            Rest {exercise.rest}
          </span>
          <motion.span
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border"
            style={{
              borderColor: isOpen ? 'var(--accent)' : 'var(--hairline)',
              color: isOpen ? 'var(--accent-ink)' : 'var(--muted)',
            }}
          >
            <ChevronDown size={15} strokeWidth={1.75} />
          </motion.span>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={panelId}
            role="region"
            aria-labelledby={buttonId}
            initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduced ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t"
            style={{
              borderColor: 'var(--hairline)',
              backgroundColor: 'var(--surface-elevated)',
            }}
          >
            <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-12">
              {/* Left (desktop) / Top (mobile): Demo media + Prescription recap */}
              <div className="space-y-4 lg:col-span-5">
                <ExerciseMediaPlayer exercise={exercise} />

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div
                    className="rounded-xl border px-3 py-2"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--hairline)',
                    }}
                  >
                    <p
                      className="text-[10px] uppercase tracking-[0.12em]"
                      style={{ color: 'var(--muted)' }}
                    >
                      Sets x Reps
                    </p>
                    <p className="tabular-nums mt-0.5 font-medium">
                      {exercise.sets} x {exercise.reps}
                    </p>
                  </div>
                  <div
                    className="rounded-xl border px-3 py-2"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--hairline)',
                    }}
                  >
                    <p
                      className="text-[10px] uppercase tracking-[0.12em]"
                      style={{ color: 'var(--muted)' }}
                    >
                      Tempo
                    </p>
                    <p className="tabular-nums mt-0.5 font-medium">
                      {exercise.tempo}
                    </p>
                  </div>
                  <div
                    className="rounded-xl border px-3 py-2"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--hairline)',
                    }}
                  >
                    <p
                      className="text-[10px] uppercase tracking-[0.12em]"
                      style={{ color: 'var(--muted)' }}
                    >
                      Rest
                    </p>
                    <p className="tabular-nums mt-0.5 font-medium">
                      {exercise.rest}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right (desktop) / Below (mobile): How to perform */}
              <div className="space-y-4 lg:col-span-7">
                <div>
                  <h5 className="text-xs font-medium uppercase tracking-[0.14em]" style={{ color: 'var(--accent-ink)' }}>
                    How to perform
                  </h5>
                  <ol className="mt-2.5 space-y-2 text-xs leading-relaxed sm:text-sm">
                    {exercise.steps.map((step, sIdx) => (
                      <li key={sIdx} className="flex gap-2.5">
                        <span
                          className="tabular-nums mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold"
                          style={{
                            backgroundColor: 'var(--accent-soft)',
                            color: 'var(--accent-ink)',
                          }}
                        >
                          {sIdx + 1}
                        </span>
                        <span style={{ color: 'var(--ink)' }}>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Muscles worked */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs">
                  <span
                    className="mr-1 font-medium"
                    style={{ color: 'var(--muted)' }}
                  >
                    Muscles:
                  </span>
                  {exercise.primaryMuscles.map((m) => (
                    <span
                      key={m}
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent-ink)',
                      }}
                    >
                      {m}
                    </span>
                  ))}
                  {exercise.secondaryMuscles.map((m) => (
                    <span
                      key={m}
                      className="rounded-full border px-2.5 py-0.5 text-[11px]"
                      style={{
                        borderColor: 'var(--hairline)',
                        color: 'var(--muted)',
                      }}
                    >
                      {m}
                    </span>
                  ))}
                </div>

                {/* Common mistakes */}
                <div
                  className="rounded-xl border p-3.5 text-xs"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--hairline)',
                  }}
                >
                  <p className="flex items-center gap-1.5 font-medium" style={{ color: 'var(--warning)' }}>
                    <AlertCircle size={13} /> Common mistakes
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4" style={{ color: 'var(--muted)' }}>
                    {exercise.mistakes.map((err) => (
                      <li key={err}>{err}</li>
                    ))}
                  </ul>
                </div>

                {/* Regression & Progression */}
                <div className="grid gap-2.5 text-xs sm:grid-cols-2">
                  <div
                    className="rounded-xl border px-3.5 py-2.5"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--hairline)',
                    }}
                  >
                    <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.1em]" style={{ color: 'var(--muted)' }}>
                      <TrendingDown size={13} /> Regression (Easier)
                    </p>
                    <p className="mt-1" style={{ color: 'var(--ink)' }}>
                      {exercise.regression}
                    </p>
                  </div>
                  <div
                    className="rounded-xl border px-3.5 py-2.5"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--hairline)',
                    }}
                  >
                    <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.1em]" style={{ color: 'var(--accent-ink)' }}>
                      <TrendingUp size={13} /> Progression (Harder)
                    </p>
                    <p className="mt-1" style={{ color: 'var(--ink)' }}>
                      {exercise.progression}
                    </p>
                  </div>
                </div>

                {nextExerciseName && (
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={onNext}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 text-xs font-medium transition-colors hover:border-[var(--accent)]"
                      style={{
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--hairline)',
                        color: 'var(--ink)',
                      }}
                    >
                      Next exercise: {nextExerciseName}
                      <ArrowRight size={13} strokeWidth={1.6} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
