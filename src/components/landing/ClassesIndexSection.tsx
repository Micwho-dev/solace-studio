import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import type { StudioClass } from '../../lib/types';
import { STUDIO_IMAGES } from '../../lib/images';
import { EditorialImage } from '../ui/EditorialImage';

interface ClassesIndexSectionProps {
  classes: StudioClass[];
  loading: boolean;
}

export function ClassesIndexSection({ classes, loading }: ClassesIndexSectionProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const reduced = useReducedMotion();

  const selected =
    classes.find((c) => c.id === activeId) ?? classes[0] ?? null;

  return (
    <section
      id="classes"
      className="border-b py-16 sm:py-24"
      style={{ borderColor: 'var(--hairline)' }}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <p
          className="text-xs font-medium uppercase tracking-[0.18em]"
          style={{ color: 'var(--accent-ink)' }}
        >
          Class Index
        </p>
        <h2
          className="font-editorial mt-2 font-normal"
          style={{ fontSize: 'var(--text-h2)' }}
        >
          Five disciplines, one steady studio.
        </h2>

        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-start">
          <div
            className="divide-y border-y lg:col-span-7"
            style={{ borderColor: 'var(--hairline)' }}
          >
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="py-5">
                  <div className="skeleton-shimmer h-6 w-56 rounded-full" />
                </div>
              ))
            ) : classes.length === 0 ? (
              <p className="py-8 text-sm" style={{ color: 'var(--muted)' }}>
                Class catalog is currently empty.
              </p>
            ) : (
              classes.map((cls, idx) => {
                const isSelected = selected?.id === cls.id;
                return (
                  <motion.button
                    key={cls.id}
                    type="button"
                    onMouseEnter={() => setActiveId(cls.id)}
                    onFocus={() => setActiveId(cls.id)}
                    onClick={() => setActiveId(cls.id)}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
                    whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-20px' }}
                    transition={{
                      duration: 0.35,
                      delay: idx * 0.04,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="group flex w-full flex-col gap-1.5 py-4 text-left transition-transform duration-200 hover:translate-x-1.5 focus-visible:translate-x-1.5"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-baseline gap-3">
                        <span
                          className="w-16 shrink-0 text-[11px] font-medium uppercase tracking-[0.14em]"
                          style={{
                            color: isSelected ? 'var(--accent-ink)' : 'var(--muted)',
                          }}
                        >
                          {cls.category}
                        </span>
                        <span
                          className="font-editorial text-xl font-normal sm:text-2xl"
                          style={{
                            color: isSelected ? 'var(--ink)' : 'var(--ink)',
                          }}
                        >
                          {cls.title}
                        </span>
                      </div>
                      <ArrowUpRight
                        size={18}
                        strokeWidth={1.5}
                        className={`shrink-0 transition-transform duration-200 ${
                          isSelected
                            ? 'translate-x-0.5 -translate-y-0.5 opacity-100'
                            : 'opacity-40 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100'
                        }`}
                        style={{
                          color: isSelected ? 'var(--accent)' : 'var(--muted)',
                        }}
                      />
                    </div>
                    {isSelected && (
                      <p
                        className="pr-4 text-sm leading-relaxed sm:pl-[4.75rem] sm:pr-6"
                        style={{ color: 'var(--muted)' }}
                      >
                        {cls.description}{' '}
                        <span className="tabular-nums font-medium" style={{ color: 'var(--ink)' }}>
                          ({cls.duration_minutes} min · {cls.level})
                        </span>
                      </p>
                    )}
                  </motion.button>
                );
              })
            )}
          </div>

          <div className="lg:sticky lg:top-24 lg:col-span-5">
            {selected && (
              <div className="space-y-3">
                <EditorialImage
                  key={selected.category}
                  image={STUDIO_IMAGES.classes[selected.category]}
                  aspectClassName="aspect-[4/3]"
                  fallbackLabel={selected.title}
                />
                <div className="flex items-center justify-between text-xs" style={{ color: 'var(--muted)' }}>
                  <span>
                    {selected.category} · <span className="capitalize">{selected.level}</span>
                  </span>
                  <span className="tabular-nums">{selected.duration_minutes} minutes</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
