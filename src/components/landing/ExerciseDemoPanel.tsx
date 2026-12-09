import { useEffect, useRef, useState } from 'react';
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
import {
  WOMEN_VARIATION_DISCLAIMER,
  type WorkoutExercise,
} from '../../lib/trainingTracks';
import { ExerciseMotionDemo, type FigureBody } from './ExerciseMotionDemo';

interface ExerciseMediaPlayerProps {
  exercise: WorkoutExercise;
  figure: FigureBody;
  onFigureChange: (fig: FigureBody) => void;
}

function ExerciseMediaPlayer({
  exercise,
  figure,
  onFigureChange,
}: ExerciseMediaPlayerProps) {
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

  // Default: live 3D biomechanical anatomy studio
  return (
    <ExerciseMotionDemo
      exercise={exercise}
      figure={figure}
      onFigureChange={onFigureChange}
    />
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
  defaultFigure?: FigureBody;
}

export function ExerciseAccordionItem({
  exercise,
  index,
  isOpen,
  onToggle,
  onNext,
  nextExerciseName,
  defaultFigure = 'male',
}: ExerciseAccordionItemProps) {
  const reduced = useReducedMotion();
  const [figure, setFigure] = useState<FigureBody>(defaultFigure);

  useEffect(() => {
    setFigure(defaultFigure);
  }, [defaultFigure]);
  const [execTab, setExecTab] = useState<'standard' | 'women'>('standard');
  const panelId = `exercise-panel-${exercise.id}`;
  const buttonId = `exercise-btn-${exercise.id}`;

  const handleFigureChange = (next: FigureBody) => {
    setFigure(next);
    if (next === 'female' && exercise.womenVariation) {
      setExecTab('women');
    } else if (next === 'male') {
      setExecTab('standard');
    }
  };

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
            <div className="grid min-w-0 gap-6 p-3.5 sm:p-6 lg:grid-cols-12">
              {/* Left (desktop) / Top (mobile): Demo media + Prescription recap */}
              <div className="min-w-0 space-y-4 lg:col-span-5">
                <ExerciseMediaPlayer
                  exercise={exercise}
                  figure={figure}
                  onFigureChange={handleFigureChange}
                />

                <div
                  className={`grid gap-2 text-[11px] sm:text-xs ${
                    exercise.tempo.trim() ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2'
                  }`}
                >
                  <div
                    className="rounded-xl border px-2.5 py-2 sm:px-3"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--hairline)',
                    }}
                  >
                    <p
                      className="text-[10px] uppercase tracking-[0.1em]"
                      style={{ color: 'var(--muted)' }}
                    >
                      Sets x Reps
                    </p>
                    <p className="tabular-nums mt-0.5 font-medium">
                      {exercise.sets} x {exercise.reps}
                    </p>
                  </div>
                  {exercise.tempo.trim() && (
                    <div
                      className="rounded-xl border px-2.5 py-2 sm:px-3"
                      style={{
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--hairline)',
                      }}
                    >
                      <p
                        className="text-[10px] uppercase tracking-[0.1em]"
                        style={{ color: 'var(--muted)' }}
                      >
                        Tempo
                      </p>
                      <p className="tabular-nums mt-0.5 whitespace-nowrap font-medium">
                        {exercise.tempo}
                      </p>
                    </div>
                  )}
                  <div
                    className={`rounded-xl border px-2.5 py-2 sm:px-3 ${
                      exercise.tempo.trim() ? 'col-span-2 sm:col-span-1' : ''
                    }`}
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--hairline)',
                    }}
                  >
                    <p
                      className="text-[10px] uppercase tracking-[0.1em]"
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
              <div className="min-w-0 space-y-4 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h5
                      className="text-xs font-medium uppercase tracking-[0.14em]"
                      style={{ color: 'var(--accent-ink)' }}
                    >
                      How to perform
                    </h5>

                    {exercise.womenVariation ? (
                      <div
                        role="tablist"
                        aria-label="Execution notes"
                        className="inline-flex rounded-full border p-0.5 text-[11px] font-medium"
                        style={{
                          backgroundColor: 'var(--surface)',
                          borderColor: 'var(--hairline)',
                        }}
                      >
                        <button
                          type="button"
                          role="tab"
                          aria-selected={execTab === 'standard'}
                          onClick={() => setExecTab('standard')}
                          className="rounded-full px-3 py-1 transition-colors"
                          style={
                            execTab === 'standard'
                              ? {
                                  backgroundColor: 'var(--accent-strong)',
                                  color: 'var(--accent-on-strong)',
                                }
                              : { color: 'var(--muted)' }
                          }
                        >
                          Standard
                        </button>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={execTab === 'women'}
                          onClick={() => setExecTab('women')}
                          className="rounded-full px-3 py-1 transition-colors"
                          style={
                            execTab === 'women'
                              ? {
                                  backgroundColor: 'var(--accent-strong)',
                                  color: 'var(--accent-on-strong)',
                                }
                              : { color: 'var(--muted)' }
                          }
                        >
                          Women&apos;s execution
                        </button>
                      </div>
                    ) : (
                      <span
                        className="rounded-full border px-2.5 py-0.5 text-[11px]"
                        style={{
                          borderColor: 'var(--hairline)',
                          color: 'var(--muted)',
                        }}
                      >
                        Same technique for all athletes
                      </span>
                    )}
                  </div>

                  {execTab === 'women' && exercise.womenVariation ? (
                    <div
                      role="tabpanel"
                      className="mt-3 space-y-3 rounded-2xl border p-4 text-xs sm:text-sm"
                      style={{
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--accent)',
                      }}
                    >
                      <p className="leading-relaxed" style={{ color: 'var(--ink)' }}>
                        {exercise.womenVariation.summary}
                      </p>

                      <ol className="space-y-2 text-xs leading-relaxed sm:text-sm">
                        {exercise.womenVariation.steps.map((step, sIdx) => (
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

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {exercise.womenVariation.cues.map((cue) => (
                          <span
                            key={cue}
                            className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                            style={{
                              backgroundColor: 'var(--accent-soft)',
                              color: 'var(--accent-ink)',
                            }}
                          >
                            {cue}
                          </span>
                        ))}
                      </div>

                      <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                        <strong style={{ color: 'var(--ink)' }}>Note:</strong>{' '}
                        {exercise.womenVariation.notes}
                      </p>

                      <p
                        className="border-t pt-2.5 text-[11px] leading-relaxed"
                        style={{
                          borderColor: 'var(--hairline)',
                          color: 'var(--muted)',
                        }}
                      >
                        {WOMEN_VARIATION_DISCLAIMER}
                      </p>
                    </div>
                  ) : (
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
                  )}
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
                    {(execTab === 'women' && exercise.womenVariation
                      ? exercise.womenVariation.mistakes
                      : exercise.mistakes
                    ).map((err) => (
                      <li key={err}>{err}</li>
                    ))}
                  </ul>
                </div>

                {exercise.safetyNote && (
                  <p
                    className="rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--hairline)',
                      color: 'var(--muted)',
                    }}
                  >
                    <strong style={{ color: 'var(--ink)' }}>Safety note:</strong>{' '}
                    {exercise.safetyNote}
                  </p>
                )}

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
                      {execTab === 'women' && exercise.womenVariation
                        ? exercise.womenVariation.regression
                        : exercise.regression}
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
                      {execTab === 'women' && exercise.womenVariation
                        ? exercise.womenVariation.progression
                        : exercise.progression}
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
