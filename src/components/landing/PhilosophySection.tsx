import { motion, useReducedMotion } from 'motion/react';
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

  return (
    <section
      className="border-b py-16 sm:py-24"
      style={{ borderColor: 'var(--hairline)' }}
    >
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <EditorialImage
            image={STUDIO_IMAGES.studio}
            aspectClassName="aspect-[4/3]"
            fallbackLabel="Quiet rooms, natural light"
          />
        </div>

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

          <div
            className="mt-8 divide-y border-y"
            style={{ borderColor: 'var(--hairline)' }}
          >
            {PILLARS.map((pillar, idx) => (
              <motion.div
                key={pillar.index}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="grid gap-2 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6"
              >
                <span
                  className="tabular-nums text-xs font-medium tracking-[0.15em] sm:col-span-2"
                  style={{ color: 'var(--accent-ink)' }}
                >
                  {pillar.index}
                </span>
                <h3 className="font-editorial text-lg font-normal sm:col-span-4">
                  {pillar.title}
                </h3>
                <p
                  className="text-sm leading-relaxed sm:col-span-6"
                  style={{ color: 'var(--muted)' }}
                >
                  {pillar.body}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
