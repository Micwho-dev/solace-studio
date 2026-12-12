import { useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { STUDIO_IMAGES, images, type StudioImage } from '../../lib/images';

interface PhilosophyPillar {
  index: string;
  title: string;
  body: string;
  image: StudioImage;
}

const PILLARS: PhilosophyPillar[] = [
  {
    index: '01',
    title: 'Unhurried Tempo',
    body: 'Sessions open with breath settling and close with deliberate down-regulation — never rushed out the door.',
    image: STUDIO_IMAGES.studio,
  },
  {
    index: '02',
    title: 'Small Rooms, Real Attention',
    body: 'Capped at 8 to 16 mats per session so coaches notice posture, alignment, and subtle progress.',
    image: images.pilates,
  },
  {
    index: '03',
    title: 'Consistency Over Intensity',
    body: 'Structured monthly plans and fair 2-hour cancellation windows encourage steady weekly rituals.',
    image: images.calisthenics,
  },
];

export function PhilosophySection() {
  const reduced = useReducedMotion();
  const [activePos, setActivePos] = useState<number>(0);

  const activePillar = PILLARS[activePos];

  const handlePrev = () => {
    setActivePos((prev) => (prev - 1 + PILLARS.length) % PILLARS.length);
  };

  const handleNext = () => {
    setActivePos((prev) => (prev + 1) % PILLARS.length);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    }
  };

  return (
    <section
      aria-labelledby="philosophy-heading"
      onKeyDown={handleKeyDown}
      className="border-b pt-16 sm:pt-24"
      style={{ borderColor: 'var(--hairline)', backgroundColor: 'var(--bg)' }}
    >
      {/* Generous breathing space & header row separating banner above from full-screen showcase below */}
      <div className="mx-auto mb-8 flex max-w-[1280px] flex-wrap items-end justify-between gap-4 px-5 sm:mb-10 sm:px-8">
        <div>
          <p
            className="text-xs font-medium uppercase tracking-[0.2em]"
            style={{ color: 'var(--accent-ink)' }}
          >
            Philosophy
          </p>
          <h2
            id="philosophy-heading"
            className="font-editorial mt-2 font-normal"
            style={{ fontSize: 'var(--text-h2)' }}
          >
            Strength without the noise.
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-label="Select philosophy slide">
            {PILLARS.map((pillar, idx) => {
              const active = idx === activePos;
              return (
                <button
                  key={pillar.index}
                  type="button"
                  aria-label={`View ${pillar.index} ${pillar.title}`}
                  aria-current={active ? 'true' : undefined}
                  onClick={() => setActivePos(idx)}
                  className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                    active
                      ? 'w-7 bg-[#e07b5a]'
                      : 'w-2 bg-[var(--hairline)] hover:bg-[var(--muted)]'
                  }`}
                />
              );
            })}
          </div>
          <span
            className="tabular-nums text-xs font-medium tracking-[0.2em]"
            style={{ color: 'var(--muted)' }}
          >
            {activePillar.index} / 0{PILLARS.length}
          </span>
        </div>
      </div>

      {/* Full-screen edge-to-edge showcase with (<) and (>) arrow controls */}
      <div
        className="relative h-[68svh] min-h-[440px] max-h-[780px] w-full overflow-hidden sm:h-[76svh] sm:min-h-[520px]"
        style={{ backgroundColor: '#141311' }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activePillar.index}
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.15 : 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <img
              src={activePillar.image.src}
              srcSet={activePillar.image.srcSet}
              sizes="100vw"
              alt={activePillar.image.alt}
              loading="eager"
              decoding="async"
              className="solace-photo-grade pointer-events-none h-full w-full object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>

        {/* Subtle editorial scrim so overlay copy and (<) (>) buttons stay readable over any photo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(16, 15, 13, 0.16) 0%, rgba(16, 15, 13, 0.24) 45%, rgba(16, 15, 13, 0.88) 100%)',
          }}
        />

        {/* Overlay container aligned to page editorial grid */}
        <div className="relative z-10 mx-auto flex h-full max-w-[1280px] flex-col justify-end gap-5 px-5 pb-8 sm:flex-row sm:items-end sm:justify-between sm:gap-6 sm:px-8 sm:pb-12 lg:pb-14">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activePillar.index}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: reduced ? 0.15 : 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-[54ch]"
            >
              <span
                className="tabular-nums block text-xs font-semibold tracking-[0.22em]"
                style={{ color: '#e07b5a' }}
              >
                {activePillar.index}
              </span>
              <h3
                className="font-editorial mt-2 text-3xl font-normal tracking-tight sm:text-4xl lg:text-5xl"
                style={{ color: '#f2eee7' }}
              >
                {activePillar.title}
              </h3>
              <div
                aria-hidden="true"
                className="mt-3 h-[2px] w-14 rounded-full"
                style={{ backgroundColor: '#e07b5a' }}
              />
              <p
                className="mt-3 text-sm leading-relaxed sm:mt-4 sm:text-base lg:text-lg"
                style={{ color: 'rgba(242, 238, 231, 0.86)' }}
              >
                {activePillar.body}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* (<) and (>) buttons for viewing other images */}
          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous philosophy image"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md transition-colors hover:border-[#e07b5a] hover:text-[#e07b5a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e07b5a] sm:h-12 sm:w-12"
              style={{
                backgroundColor: 'rgba(20, 19, 17, 0.72)',
                borderColor: 'rgba(242, 238, 231, 0.24)',
                color: '#f2eee7',
              }}
            >
              <ChevronLeft size={20} strokeWidth={1.7} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next philosophy image"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md transition-colors hover:border-[#e07b5a] hover:text-[#e07b5a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e07b5a] sm:h-12 sm:w-12"
              style={{
                backgroundColor: 'rgba(20, 19, 17, 0.72)',
                borderColor: 'rgba(242, 238, 231, 0.24)',
                color: '#f2eee7',
              }}
            >
              <ChevronRight size={20} strokeWidth={1.7} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
