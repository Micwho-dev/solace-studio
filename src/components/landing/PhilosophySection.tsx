import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Minus, Plus } from 'lucide-react';
import { STUDIO_IMAGES } from '../../lib/images';
import { EditorialImage } from '../ui/EditorialImage';

const PILLARS = [
  {
    index: '01',
    title: 'Unhurried Tempo',
    body: 'Sessions open with breath settling and close with deliberate down-regulation — never rushed out the door.',
  },
  {
    index: '02',
    title: 'Small Rooms, Real Attention',
    body: 'Capped at 8 to 16 mats per session so coaches notice posture, alignment, and subtle progress.',
  },
  {
    index: '03',
    title: 'Consistency Over Intensity',
    body: 'Structured monthly plans and fair 2-hour cancellation windows encourage steady weekly rituals.',
  },
];

export function PhilosophySection() {
  const reduced = useReducedMotion();
  const [openIndex, setOpenIndex] = useState<string>('01');

  return (
    <section
      className="border-b py-24 sm:py-28"
      style={{ borderColor: 'var(--hairline)' }}
    >
      <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-14">
        <motion.div
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
          whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
        >
          <div className="overflow-hidden rounded-[1.5rem] border" style={{ borderColor: 'var(--hairline)' }}>
            <EditorialImage
              image={STUDIO_IMAGES.studio}
              aspectClassName="aspect-[4/4.5]"
              fallbackLabel="Quiet rooms, natural light"
            />
          </div>
        </motion.div>

        <div className="lg:col-span-7">
          <p
            className="text-xs font-medium uppercase tracking-[0.18em]"
            style={{ color: 'var(--accent-ink)' }}
          >
            Philosophy
          </p>
          <h2
            className="font-editorial mt-2 font-normal"
            style={{ fontSize: 'var(--text-h2)' }}
          >
            Strength without the noise.
          </h2>

          {/* Terracotta divider that draws in */}
          <motion.div
            initial={reduced ? { scaleX: 1 } : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 h-[2px] w-24 origin-left rounded-full"
            style={{ backgroundColor: '#e07b5a' }}
            aria-hidden="true"
          />

          {/* Accordion benefit points (one open at a time, keyboard accessible) */}
          <div
            className="mt-8 divide-y border-y"
            style={{ borderColor: 'var(--hairline)' }}
          >
            {PILLARS.map((pillar, idx) => {
              const isOpen = openIndex === pillar.index;
              const panelId = `philosophy-panel-${pillar.index}`;
              const btnId = `philosophy-btn-${pillar.index}`;

              return (
                <motion.div
                  key={pillar.index}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
                  whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{
                    duration: 0.3,
                    delay: idx * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(pillar.index)}
                    className="flex min-h-[60px] w-full items-center justify-between gap-4 py-4 text-left transition-colors"
                  >
                    <div className="flex items-baseline gap-4">
                      <span
                        className="tabular-nums text-xs font-medium tracking-[0.15em]"
                        style={{ color: 'var(--accent-ink)' }}
                      >
                        {pillar.index}
                      </span>
                      <h3
                        className="font-editorial text-lg font-normal transition-colors sm:text-xl"
                        style={{ color: isOpen ? '#e07b5a' : 'var(--ink)' }}
                      >
                        {pillar.title}
                      </h3>
                    </div>

                    <span
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors"
                      style={{
                        borderColor: isOpen ? '#e07b5a' : 'var(--hairline)',
                        color: isOpen ? '#e07b5a' : 'var(--muted)',
                      }}
                      aria-hidden="true"
                    >
                      {isOpen ? <Minus size={14} /> : <Plus size={14} />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={btnId}
                        initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        animate={reduced ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                        exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p
                          className="pb-5 pl-8 text-sm leading-relaxed"
                          style={{ color: 'var(--muted)' }}
                        >
                          {pillar.body}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
