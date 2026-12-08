import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import type { ClassCategory, StudioClass } from '../../lib/types';
import { STUDIO_IMAGES } from '../../lib/images';
import { EditorialImage } from '../ui/EditorialImage';
import {
  EXERCISE_TRACKS,
  ExerciseBoxSelector,
} from '../booking/ExerciseBoxSelector';

interface ClassesIndexSectionProps {
  classes: StudioClass[];
  loading: boolean;
}

export function ClassesIndexSection({
  classes,
  loading,
}: ClassesIndexSectionProps) {
  const { user, isAdmin } = useAuth();
  const [selectedCategory, setSelectedCategory] =
    useState<ClassCategory>('Muscle Building');
  const reduced = useReducedMotion();

  const matchingClasses = classes.filter(
    (c) => c.category === selectedCategory
  );
  const previewImage =
    STUDIO_IMAGES.classes[selectedCategory] ?? STUDIO_IMAGES.studio;
  const targetHref = user
    ? isAdmin
      ? '/admin/classes'
      : `/app/timetable?category=${encodeURIComponent(selectedCategory)}`
    : '/signup';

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
            Tap any exercise box below to preview the discipline, classes, and
            studio focus.
          </p>
        </div>

        {/* Clickable Box-Type UI inspired by program grid */}
        <div className="mt-8">
          <ExerciseBoxSelector
            selected={selectedCategory}
            onSelect={setSelectedCategory}
            tracks={EXERCISE_TRACKS}
            layoutGroupId="landing-exercise-box"
            columnsClassName="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3"
          />
        </div>

        {/* Crossfading Selected Track Detail & Matching Classes */}
        <div
          className="theme-surface mt-8 grid gap-8 overflow-hidden rounded-[var(--radius-card)] border p-6 sm:p-8 lg:grid-cols-12 lg:items-center"
          style={{ boxShadow: 'var(--shadow-soft)' }}
        >
          <div className="lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedCategory}
                initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <EditorialImage
                  image={previewImage}
                  aspectClassName="aspect-[4/3]"
                  fallbackLabel={selectedCategory}
                />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedCategory}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                <p
                  className="text-xs font-medium uppercase tracking-[0.16em]"
                  style={{ color: 'var(--accent-ink)' }}
                >
                  {selectedCategory} Track
                </p>
                <h3 className="font-editorial mt-1.5 text-2xl font-normal">
                  Sessions in {selectedCategory}
                </h3>

                {loading ? (
                  <div className="mt-4 space-y-2.5">
                    <div className="skeleton-shimmer h-12 rounded-xl" />
                    <div className="skeleton-shimmer h-12 rounded-xl" />
                  </div>
                ) : matchingClasses.length === 0 ? (
                  <p className="mt-3 text-sm" style={{ color: 'var(--muted)' }}>
                    New {selectedCategory} sessions are scheduled weekly by our
                    coaches.
                  </p>
                ) : (
                  <div
                    className="mt-4 divide-y border-y"
                    style={{ borderColor: 'var(--hairline)' }}
                  >
                    {matchingClasses.map((cls) => (
                      <div key={cls.id} className="py-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-editorial text-lg">
                            {cls.title}
                          </span>
                          <span
                            className="tabular-nums rounded-full border px-2.5 py-0.5 text-[11px] capitalize"
                            style={{
                              borderColor: 'var(--hairline)',
                              color: 'var(--muted)',
                            }}
                          >
                            {cls.level} · {cls.duration_minutes}m
                          </span>
                        </div>
                        <p
                          className="mt-1 text-xs leading-relaxed"
                          style={{ color: 'var(--muted)' }}
                        >
                          {cls.description}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-6">
                  <Link
                    to={targetHref}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 text-xs font-medium transition-transform hover:scale-[1.02]"
                    style={{
                      backgroundColor: 'var(--accent-strong)',
                      color: 'var(--accent-on-strong)',
                    }}
                  >
                    {user
                      ? `Browse ${selectedCategory} schedule`
                      : `Start ${selectedCategory} plan`}
                    <ArrowRight size={14} strokeWidth={1.6} />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
