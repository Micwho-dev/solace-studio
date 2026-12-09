import { motion, useReducedMotion } from 'motion/react';
import type { Trainer } from '../../lib/types';

interface TrainersSectionProps {
  trainers: Trainer[];
  loading: boolean;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function TrainersSection({ trainers, loading }: TrainersSectionProps) {
  const reduced = useReducedMotion();

  return (
    <section
      id="trainers"
      className="border-b py-24 sm:py-28"
      style={{ borderColor: 'var(--hairline)' }}
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <p
          className="text-xs font-medium uppercase tracking-[0.18em]"
          style={{ color: 'var(--accent-ink)' }}
        >
          Instructors
        </p>
        <h2
          className="font-editorial mt-2 font-normal"
          style={{ fontSize: 'var(--text-h2)' }}
        >
          Guided by attentive coaches.
        </h2>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="theme-surface rounded-[var(--radius-card)] border p-6"
              >
                <div className="skeleton-shimmer h-12 w-12 rounded-full" />
                <div className="skeleton-shimmer mt-4 h-5 w-36 rounded-full" />
                <div className="skeleton-shimmer mt-2 h-4 w-48 rounded-full" />
              </div>
            ))
          ) : trainers.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--muted)' }}>
              Trainer roster is currently updating.
            </p>
          ) : (
            trainers.map((trainer, idx) => (
              <motion.article
                key={trainer.id}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-20px' }}
                transition={{
                  duration: 0.4,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="theme-surface flex flex-col justify-between rounded-[var(--radius-card)] border p-6"
                style={{ boxShadow: 'var(--shadow-card)' }}
              >
                <div>
                  <div
                    className="font-editorial flex h-12 w-12 items-center justify-center rounded-full border text-base"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--hairline)',
                      color: 'var(--accent-ink)',
                    }}
                  >
                    {getInitials(trainer.full_name)}
                  </div>
                  <h3 className="font-editorial mt-5 text-xl font-normal">
                    {trainer.full_name}
                  </h3>
                  <p
                    className="mt-1 text-xs font-medium uppercase tracking-[0.12em]"
                    style={{ color: 'var(--accent-ink)' }}
                  >
                    {trainer.specialty}
                  </p>
                  <p
                    className="mt-3 text-sm leading-relaxed"
                    style={{ color: 'var(--muted)' }}
                  >
                    {trainer.bio}
                  </p>
                </div>
              </motion.article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
