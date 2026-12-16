import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AlertTriangle } from 'lucide-react';
import type { TrackLevel, TrainingTrack } from '../../lib/trainingTracks';
import type { FigureBody } from './anatomyMeshBuilder';
import { ExerciseAccordionItem } from './ExerciseDemoPanel';

export const TRACK_LEVELS: TrackLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

interface TrackWorkoutProgramProps {
  track: TrainingTrack;
  activeLevel: TrackLevel;
  onSelectLevel: (level: TrackLevel) => void;
  openExerciseIdx: number | null;
  onToggleExercise: (idx: number) => void;
  onNextExercise: (nextIdx: number | null) => void;
  preferredFigure: FigureBody;
  layoutSuffix: string;
  title?: string;
  showSubListAndGoals?: boolean;
  topMarginClassName?: string;
}

/**
 * Shared workout program block rendering difficulty tabs, warm-up/cool-down notes,
 * interactive 3D ExerciseAccordionItem demos, progression ladder, and long-term skill goals.
 */
export function TrackWorkoutProgram({
  track,
  activeLevel,
  onSelectLevel,
  openExerciseIdx,
  onToggleExercise,
  onNextExercise,
  preferredFigure,
  layoutSuffix,
  title = 'Workout Program',
  showSubListAndGoals = true,
  topMarginClassName = 'mt-6',
}: TrackWorkoutProgramProps) {
  const reduced = useReducedMotion();
  const levelData = track.levels[activeLevel];

  return (
    <>
      <div
        className={`${topMarginClassName} flex flex-col justify-between gap-4 sm:flex-row sm:items-center`}
      >
        <div>
          <h4 className="font-editorial text-xl font-normal">{title}</h4>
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
          {TRACK_LEVELS.map((lvl) => {
            const active = activeLevel === lvl;
            return (
              <button
                key={lvl}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectLevel(lvl)}
                className="relative min-h-[38px] rounded-full px-3.5 text-xs font-medium transition-colors"
                style={{
                  color: active ? 'var(--accent-on-strong)' : 'var(--ink)',
                }}
              >
                {active && (
                  <motion.span
                    layoutId={`level-tab-${layoutSuffix}`}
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
              onToggle={() => onToggleExercise(idx)}
              nextExerciseName={
                idx + 1 < levelData.exercises.length
                  ? levelData.exercises[idx + 1].name
                  : null
              }
              defaultFigure={preferredFigure}
              onNext={() =>
                onNextExercise(
                  idx + 1 < levelData.exercises.length ? idx + 1 : null
                )
              }
            />
          ))}
        </motion.div>
      </AnimatePresence>

      {showSubListAndGoals && track.subListSteps && (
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

      {showSubListAndGoals &&
        track.longTermGoals &&
        track.longTermGoals.length > 0 && (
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
                  <p
                    className="mt-1.5 leading-relaxed"
                    style={{ color: 'var(--muted)' }}
                  >
                    <strong style={{ color: 'var(--ink)' }}>
                      Prerequisites:
                    </strong>{' '}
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
    </>
  );
}
