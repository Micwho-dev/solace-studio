import { useRef, useState, type KeyboardEvent } from 'react';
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
  const panelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const activePos = Math.max(
    PILLARS.findIndex((p) => p.index === openIndex),
    0
  );

  const handlePanelKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    let targetPos: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      targetPos = (activePos + 1) % PILLARS.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      targetPos = (activePos - 1 + PILLARS.length) % PILLARS.length;
    }
    if (targetPos !== null) {
      e.preventDefault();
      setOpenIndex(PILLARS[targetPos].index);
      panelRefs.current[targetPos]?.focus();
    }
  };

  return (
    <section
      aria-labelledby="philosophy-heading"
      className="border-b px-4 py-16 sm:px-8 sm:py-24"
      style={{ borderColor: 'var(--hairline)', backgroundColor: 'var(--bg)' }}
    >
      <div className="mx-auto max-w-[1280px]">
        {/* Clean editorial section header above the framed 3-panel showcase */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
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
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {PILLARS.map((p) => {
                const active = p.index === openIndex;
                return (
                  <span
                    key={p.index}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      active ? 'w-6 bg-[#e07b5a]' : 'w-1.5 bg-[var(--hairline)]'
                    }`}
                  />
                );
              })}
            </div>
            <span
              className="tabular-nums text-xs font-medium tracking-[0.2em]"
              style={{ color: 'var(--muted)' }}
            >
              {PILLARS[activePos].index} / 0{PILLARS.length}
            </span>
          </div>
        </div>

        {/* Framed rounded 3-panel showcase with breathing space and soft ambient glow */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 -z-10 rounded-[2.25rem] opacity-55 blur-3xl"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(224, 123, 90, 0.16) 0%, transparent 72%)',
            }}
          />

          <div
            className="flex w-full flex-col overflow-hidden rounded-[1.5rem] border shadow-2xl sm:rounded-[1.75rem] md:h-[500px] md:flex-row lg:h-[540px]"
            style={{
              borderColor: 'var(--hairline)',
              backgroundColor: '#141311',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.36)',
            }}
            aria-label="SOLACE training philosophy pillars"
          >
            {PILLARS.map((pillar, idx) => {
              const isOpen = openIndex === pillar.index;

              return (
                <button
                  key={pillar.index}
                  ref={(el) => {
                    panelRefs.current[idx] = el;
                  }}
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(pillar.index)}
                  onKeyDown={handlePanelKeyDown}
                  className={`group relative flex overflow-hidden text-left transition-[flex-grow,width,height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#e07b5a] ${
                    isOpen
                      ? 'h-[340px] w-full cursor-default md:h-full md:flex-1'
                      : 'h-[74px] w-full shrink-0 cursor-pointer md:h-full md:w-[88px] md:flex-none md:hover:w-[106px] lg:w-[100px] lg:hover:w-[118px]'
                  } ${idx > 0 ? 'border-t md:border-t-0 md:border-l' : ''}`}
                  style={{ borderColor: 'rgba(242, 238, 231, 0.14)' }}
                >
                  {/* Full-bleed pillar photograph */}
                  <img
                    src={pillar.image.src}
                    srcSet={pillar.image.srcSet}
                    sizes={
                      isOpen
                        ? '(max-width: 768px) 100vw, 1080px'
                        : '(max-width: 768px) 100vw, 140px'
                    }
                    alt={pillar.image.alt}
                    loading="lazy"
                    decoding="async"
                    className={`solace-photo-grade pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out motion-reduce:transition-none ${
                      isOpen ? 'scale-100' : 'scale-105 group-hover:scale-110'
                    }`}
                  />

                  {/* Layered scrim: crisp readability bottom-left on open panel, moody tint on collapsed strip */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none"
                    style={{
                      background: isOpen
                        ? 'linear-gradient(180deg, rgba(16, 15, 13, 0.08) 0%, rgba(16, 15, 13, 0.22) 45%, rgba(16, 15, 13, 0.92) 100%)'
                        : 'linear-gradient(180deg, rgba(16, 15, 13, 0.72) 0%, rgba(16, 15, 13, 0.58) 50%, rgba(16, 15, 13, 0.78) 100%)',
                    }}
                  />

                  {/* Subtle warm highlight along collapsed spine on hover */}
                  {!isOpen && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[#e07b5a]/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none"
                    />
                  )}

                  {/* EXPANDED STATE CONTENT (pure photo top, clean editorial copy bottom-left) */}
                  <div
                    className={`pointer-events-none absolute inset-0 z-10 flex flex-col justify-end p-6 transition-all duration-300 sm:p-10 lg:p-12 ${
                      isOpen ? 'translate-y-0 opacity-100 delay-100' : 'translate-y-3 opacity-0'
                    }`}
                    aria-hidden={!isOpen}
                  >
                    <div className="max-w-[50ch]">
                      <span
                        className="tabular-nums block text-xs font-semibold tracking-[0.22em]"
                        style={{ color: '#e07b5a' }}
                      >
                        {pillar.index}
                      </span>
                      <span
                        className="font-editorial mt-2 block text-2xl font-normal tracking-tight sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]"
                        style={{ color: '#f2eee7' }}
                      >
                        {pillar.title}
                      </span>
                      <span
                        aria-hidden="true"
                        className="mt-3 block h-[2px] w-14 rounded-full"
                        style={{ backgroundColor: '#e07b5a' }}
                      />
                      <span
                        className="mt-3 block text-sm leading-relaxed sm:mt-4 sm:text-base"
                        style={{ color: 'rgba(242, 238, 231, 0.86)' }}
                      >
                        {pillar.body}
                      </span>
                    </div>
                  </div>

                  {/* COLLAPSED SPINE LABEL (vertical strip on desktop, compact row on mobile) */}
                  <div
                    className={`pointer-events-none absolute inset-0 z-10 flex items-center justify-between px-5 transition-opacity duration-300 md:flex-col md:justify-between md:px-0 md:py-7 ${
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

                    <span
                      className="font-editorial truncate px-3 text-base font-normal md:hidden"
                      style={{ color: '#f2eee7' }}
                    >
                      {pillar.title}
                    </span>

                    <span
                      className="font-editorial hidden whitespace-nowrap text-base font-normal tracking-wide transition-colors group-hover:text-white md:block lg:text-lg [writing-mode:vertical-rl]"
                      style={{ color: 'rgba(242, 238, 231, 0.88)' }}
                    >
                      {pillar.title}
                    </span>

                    <span
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors group-hover:border-[#e07b5a] group-hover:text-[#e07b5a]"
                      style={{
                        borderColor: 'rgba(242, 238, 231, 0.24)',
                        color: 'rgba(242, 238, 231, 0.76)',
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
        </div>
      </div>
    </section>
  );
}
