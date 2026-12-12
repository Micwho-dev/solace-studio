import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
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
  const [openIndex, setOpenIndex] = useState<string>('01');

  return (
    <section
      aria-labelledby="philosophy-heading"
      className="border-b"
      style={{ borderColor: 'var(--hairline)', backgroundColor: '#141311' }}
    >
      <h2 id="philosophy-heading" className="sr-only">
        Philosophy — Strength without the noise.
      </h2>

      {/* Edge-to-edge 3-panel expanding editorial showcase */}
      <div
        className="flex w-full flex-col overflow-hidden md:h-[540px] md:flex-row lg:h-[600px]"
        aria-label="SOLACE training philosophy pillars"
      >
        {PILLARS.map((pillar, idx) => {
          const isOpen = openIndex === pillar.index;

          return (
            <button
              key={pillar.index}
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(pillar.index)}
              className={`group relative flex overflow-hidden text-left transition-[flex-grow,width,height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#e07b5a] ${
                isOpen
                  ? 'h-[360px] w-full cursor-default md:h-full md:flex-1'
                  : 'h-[78px] w-full shrink-0 cursor-pointer md:h-full md:w-[86px] md:flex-none lg:w-[102px]'
              } ${
                idx > 0
                  ? 'border-t md:border-t-0 md:border-l'
                  : ''
              }`}
              style={{ borderColor: 'rgba(242, 238, 231, 0.14)' }}
            >
              {/* Full-bleed pillar photograph */}
              <img
                src={pillar.image.src}
                srcSet={pillar.image.srcSet}
                sizes={isOpen ? '(max-width: 768px) 100vw, 85vw' : '(max-width: 768px) 100vw, 140px'}
                alt={pillar.image.alt}
                loading="lazy"
                decoding="async"
                className={`solace-photo-grade pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out motion-reduce:transition-none ${
                  isOpen ? 'scale-100' : 'scale-105 group-hover:scale-110'
                }`}
              />

              {/* Layered scrim: richer contrast on open panel bottom-left, deeper tint on collapsed spine */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none"
                style={{
                  background: isOpen
                    ? 'linear-gradient(180deg, rgba(16, 15, 13, 0.22) 0%, rgba(16, 15, 13, 0.34) 45%, rgba(16, 15, 13, 0.9) 100%)'
                    : 'linear-gradient(180deg, rgba(16, 15, 13, 0.72) 0%, rgba(16, 15, 13, 0.6) 50%, rgba(16, 15, 13, 0.78) 100%)',
                }}
              />

              {/* Subtle terracotta highlight along collapsed spine on hover */}
              {!isOpen && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[#e07b5a]/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none"
                />
              )}

              {/* EXPANDED STATE CONTENT (bottom-left over full visual image) */}
              <div
                className={`pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-6 transition-all duration-300 sm:p-10 lg:p-14 ${
                  isOpen ? 'translate-y-0 opacity-100 delay-100' : 'translate-y-3 opacity-0'
                }`}
                aria-hidden={!isOpen}
              >
                {/* Top counter badge */}
                <div className="flex items-center justify-between">
                  <span
                    className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] backdrop-blur-md sm:text-xs"
                    style={{
                      backgroundColor: 'rgba(20, 19, 17, 0.56)',
                      borderColor: 'rgba(242, 238, 231, 0.16)',
                      color: '#f2eee7',
                    }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: '#e07b5a' }}
                      aria-hidden="true"
                    />
                    Philosophy
                  </span>

                  <span
                    className="rounded-full border px-3 py-1 tabular-nums text-xs font-medium tracking-[0.2em] backdrop-blur-md"
                    style={{
                      backgroundColor: 'rgba(20, 19, 17, 0.56)',
                      borderColor: 'rgba(242, 238, 231, 0.16)',
                      color: 'rgba(242, 238, 231, 0.88)',
                    }}
                  >
                    {pillar.index} / 0{PILLARS.length}
                  </span>
                </div>

                {/* Bottom-left editorial copy matching wireframe */}
                <div className="max-w-[54ch]">
                  <span
                    className="block text-[11px] font-medium uppercase tracking-[0.22em] sm:text-xs"
                    style={{ color: '#e07b5a' }}
                  >
                    Strength without the noise
                  </span>
                  <span
                    className="font-editorial mt-2 block text-2xl font-normal tracking-tight sm:text-4xl lg:text-5xl"
                    style={{ color: '#f2eee7' }}
                  >
                    {pillar.title}
                  </span>
                  <span
                    aria-hidden="true"
                    className="mt-3 block h-[2px] w-16 rounded-full"
                    style={{ backgroundColor: '#e07b5a' }}
                  />
                  <span
                    className="mt-3 block text-sm leading-relaxed sm:mt-4 sm:text-base"
                    style={{ color: 'rgba(242, 238, 231, 0.84)' }}
                  >
                    {pillar.body}
                  </span>
                </div>
              </div>

              {/* COLLAPSED SPINE LABEL (vertical strip on desktop, compact row on mobile) */}
              <div
                className={`pointer-events-none absolute inset-0 z-10 flex items-center justify-between px-5 transition-opacity duration-300 md:flex-col md:justify-between md:px-0 md:py-8 ${
                  !isOpen ? 'opacity-100 delay-75' : 'opacity-0'
                }`}
                aria-hidden={isOpen}
              >
                <span
                  className="tabular-nums text-xs font-semibold tracking-[0.2em] transition-colors group-hover:text-[#f2eee7]"
                  style={{ color: '#e07b5a' }}
                >
                  {pillar.index}
                </span>

                {/* Mobile horizontal collapsed title */}
                <span
                  className="font-editorial truncate px-3 text-base font-normal md:hidden"
                  style={{ color: '#f2eee7' }}
                >
                  {pillar.title}
                </span>

                {/* Desktop vertical spine title matching wireframe */}
                <span
                  className="font-editorial hidden whitespace-nowrap text-base font-normal tracking-wide transition-colors group-hover:text-white md:block lg:text-lg [writing-mode:vertical-rl]"
                  style={{ color: 'rgba(242, 238, 231, 0.86)' }}
                >
                  {pillar.title}
                </span>

                <span
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors group-hover:border-[#e07b5a] group-hover:text-[#e07b5a]"
                  style={{
                    borderColor: 'rgba(242, 238, 231, 0.22)',
                    color: 'rgba(242, 238, 231, 0.72)',
                  }}
                  aria-hidden="true"
                >
                  <ArrowUpRight size={14} strokeWidth={1.6} />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
