import { motion, useReducedMotion } from 'motion/react';
import {
  Activity,
  ArrowRight,
  Check,
  Compass,
  Dumbbell,
  Flame,
  Flower2,
  StretchHorizontal,
  Zap,
} from 'lucide-react';
import type { ClassCategory } from '../../lib/types';

export interface ExerciseTrackMeta {
  category: ClassCategory;
  tagline: string;
  focus: string;
  icon: typeof Dumbbell;
}

export const EXERCISE_TRACKS: ExerciseTrackMeta[] = [
  {
    category: 'Muscle Building',
    tagline: 'Hypertrophy & Tempo',
    focus: 'Progressive compound lifts, controlled eccentrics, and structured strength volume.',
    icon: Dumbbell,
  },
  {
    category: 'Yoga',
    tagline: 'Breath & Alignment',
    focus: 'Unhurried vinyasa sequences and candlelit yin recovery for nervous-system balance.',
    icon: Flower2,
  },
  {
    category: 'Calisthenics',
    tagline: 'Rings & Bodyweight',
    focus: 'Relative strength on gymnastic rings, bars, and floor progressions.',
    icon: Activity,
  },
  {
    category: 'Pilates',
    tagline: 'Core & Posture',
    focus: 'Precision mat control and deep stabilizer endurance with light resistance.',
    icon: Compass,
  },
  {
    category: 'HIIT',
    tagline: 'Conditioning Blocks',
    focus: 'Low-impact interval rounds designed to elevate conditioning safely.',
    icon: Zap,
  },
  {
    category: 'Mobility',
    tagline: 'Joints & Reset',
    focus: 'End-range articular rotations and fascia release for longevity.',
    icon: StretchHorizontal,
  },
];

interface ExerciseBoxSelectorProps {
  selected: ClassCategory | null;
  onSelect: (category: ClassCategory) => void;
  tracks?: ExerciseTrackMeta[];
  savingCategory?: ClassCategory | null;
  layoutGroupId?: string;
  columnsClassName?: string;
}

/**
 * Clickable box-type exercise selector inspired by high-contrast fitness program grids.
 * Clicking a box highlights it in solid terracotta using a shared spring layoutId.
 */
export function ExerciseBoxSelector({
  selected,
  onSelect,
  tracks = EXERCISE_TRACKS,
  savingCategory = null,
  layoutGroupId = 'exercise-box-active',
  columnsClassName = 'grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3',
}: ExerciseBoxSelectorProps) {
  const reduced = useReducedMotion();

  return (
    <div className={columnsClassName}>
      {tracks.map((track, idx) => {
        const Icon = track.icon ?? Flame;
        const isSelected = selected === track.category;
        const isSaving = savingCategory === track.category;

        return (
          <motion.button
            key={track.category}
            type="button"
            onClick={() => onSelect(track.category)}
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
            aria-pressed={isSelected}
            className="group relative flex min-h-[168px] flex-col justify-between overflow-hidden rounded-[var(--radius-card)] border p-5 text-left transition-colors"
            style={{
              backgroundColor: isSelected ? 'transparent' : 'var(--surface)',
              borderColor: isSelected ? 'var(--accent-strong)' : 'var(--hairline)',
              color: isSelected ? 'var(--accent-on-strong)' : 'var(--ink)',
              boxShadow: isSelected ? 'var(--shadow-soft)' : 'var(--shadow-card)',
            }}
          >
            {isSelected && (
              <motion.div
                layoutId={layoutGroupId}
                transition={{ type: 'spring', stiffness: 360, damping: 32 }}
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
                    color: isSelected ? 'var(--accent-on-strong)' : 'var(--accent-ink)',
                  }}
                >
                  <Icon size={19} strokeWidth={1.6} />
                </span>
                <span
                  className="text-[11px] font-medium uppercase tracking-[0.14em]"
                  style={{
                    color: isSelected ? 'var(--accent-on-strong)' : 'var(--muted)',
                    opacity: isSelected ? 0.9 : 1,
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
                  color: isSelected ? 'var(--accent-on-strong)' : 'var(--muted)',
                  opacity: isSelected ? 0.92 : 1,
                }}
              >
                {track.focus}
              </p>
            </div>

            <div className="relative z-10 mt-4 flex items-center gap-1.5 text-xs font-medium">
              {isSaving ? (
                <span>Saving focus…</span>
              ) : isSelected ? (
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
        );
      })}
    </div>
  );
}
