import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { useReducedMotion } from 'motion/react';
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
  const trackRef = useRef<HTMLDivElement>(null);
  const activePosRef = useRef<number>(0);
  const programmaticUntilRef = useRef<number>(0);
  const wheelLockUntilRef = useRef<number>(0);
  const dragStateRef = useRef({ active: false, startX: 0, startScrollLeft: 0 });
  const [activePos, setActivePos] = useState<number>(0);

  const activePillar = PILLARS[activePos];

  const scrollToSlide = useCallback(
    (index: number, instant = false) => {
      const track = trackRef.current;
      if (!track) return;
      const clamped = Math.max(0, Math.min(index, PILLARS.length - 1));
      const useInstant = instant || Boolean(reduced);
      programmaticUntilRef.current = useInstant ? 0 : performance.now() + 850;
      track.style.scrollSnapType = '';
      track.style.scrollBehavior = '';
      track.scrollTo({
        left: clamped * track.clientWidth,
        behavior: useInstant ? 'auto' : 'smooth',
      });
      activePosRef.current = clamped;
      setActivePos(clamped);
    },
    [reduced]
  );

  const handlePrev = () => {
    scrollToSlide((activePosRef.current - 1 + PILLARS.length) % PILLARS.length);
  };

  const handleNext = () => {
    scrollToSlide((activePosRef.current + 1) % PILLARS.length);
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

  // Keep dot & counter indicator synced while swiping or dragging without reverting during smooth programmatic glides
  const handleTrackScroll = () => {
    if (performance.now() < programmaticUntilRef.current) return;
    const track = trackRef.current;
    if (!track || track.clientWidth <= 0) return;
    const nextIdx = Math.round(track.scrollLeft / track.clientWidth);
    const clamped = Math.max(0, Math.min(nextIdx, PILLARS.length - 1));
    activePosRef.current = clamped;
    setActivePos((prev) => (prev === clamped ? prev : clamped));
  };

  // Strict 1-scroll = 1-image stepping on wheel/trackpad; passes vertical scroll through at edges
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const onWheel = (e: WheelEvent) => {
      const useHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      const delta = useHorizontal ? e.deltaX : e.deltaY;
      const now = performance.now();

      if (Math.abs(delta) < 6) {
        if (now < wheelLockUntilRef.current) e.preventDefault();
        return;
      }

      const current = activePosRef.current;
      const dir = delta > 0 ? 1 : -1;
      const target = current + dir;

      // At start or end boundary: hold briefly after an active slide change, then let page scroll pass through
      if (target < 0 || target >= PILLARS.length) {
        if (useHorizontal || now < wheelLockUntilRef.current) {
          e.preventDefault();
        }
        return;
      }

      e.preventDefault();
      if (now < wheelLockUntilRef.current) return;

      wheelLockUntilRef.current = now + 720;
      scrollToSlide(target);
    };

    track.addEventListener('wheel', onWheel, { passive: false });
    return () => track.removeEventListener('wheel', onWheel);
  }, [scrollToSlide]);

  // Keep current slide aligned on viewport resize
  useEffect(() => {
    const onResize = () => {
      const track = trackRef.current;
      if (!track || track.clientWidth <= 0) return;
      track.scrollTo({ left: activePos * track.clientWidth, behavior: 'auto' });
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [activePos]);

  // Desktop mouse click-and-drag support (native touch swipe stays untouched)
  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: track.scrollLeft,
    };
    track.style.scrollSnapType = 'none';
    track.style.scrollBehavior = 'auto';
    track.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    const track = trackRef.current;
    if (!track) return;
    const dx = e.clientX - dragStateRef.current.startX;
    track.scrollLeft = dragStateRef.current.startScrollLeft - dx;
  };

  const finishPointerDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    const track = trackRef.current;
    if (!track) return;
    if (track.hasPointerCapture(e.pointerId)) {
      track.releasePointerCapture(e.pointerId);
    }
    track.style.scrollSnapType = '';
    track.style.scrollBehavior = '';

    const width = Math.max(track.clientWidth, 1);
    const dx = e.clientX - dragStateRef.current.startX;
    const startIdx = Math.round(dragStateRef.current.startScrollLeft / width);
    let targetIdx = Math.round(track.scrollLeft / width);
    if (Math.abs(dx) > Math.min(80, width * 0.12) && targetIdx === startIdx) {
      targetIdx = dx < 0 ? startIdx + 1 : startIdx - 1;
    }
    targetIdx = Math.max(startIdx - 1, Math.min(startIdx + 1, targetIdx));
    scrollToSlide(targetIdx);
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
                  onClick={() => scrollToSlide(idx)}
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

      {/* Scrollable full-screen edge-to-edge showcase + blended open (<) and (>) arrows */}
      <div
        className="relative h-[68svh] min-h-[440px] max-h-[780px] w-full overflow-hidden sm:h-[76svh] sm:min-h-[520px]"
        style={{ backgroundColor: '#141311' }}
      >
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishPointerDrag}
          onPointerCancel={finishPointerDrag}
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="SOLACE training philosophy slides"
          className="solace-track-strip flex h-full w-full cursor-grab select-none active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#e07b5a]"
        >
          {PILLARS.map((pillar) => (
            <div key={pillar.index} className="relative h-full w-full shrink-0 snap-start snap-always">
              <img
                src={pillar.image.src}
                srcSet={pillar.image.srcSet}
                sizes="100vw"
                alt={pillar.image.alt}
                loading="eager"
                decoding="async"
                draggable={false}
                className="solace-photo-grade pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
              />

              {/* Subtle editorial scrim so overlay copy & arrows remain legible */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(16, 15, 13, 0.16) 0%, rgba(16, 15, 13, 0.24) 45%, rgba(16, 15, 13, 0.88) 100%)',
                }}
              />

              {/* Slide copy aligned to page editorial grid */}
              <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1280px] items-end px-5 pb-8 sm:px-8 sm:pb-12 lg:pb-14">
                <div className="max-w-[54ch]">
                  <span
                    className="tabular-nums block text-xs font-semibold tracking-[0.22em]"
                    style={{ color: '#e07b5a' }}
                  >
                    {pillar.index}
                  </span>
                  <h3
                    className="font-editorial mt-2 text-3xl font-normal tracking-tight sm:text-4xl lg:text-5xl"
                    style={{ color: '#f2eee7' }}
                  >
                    {pillar.title}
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
                    {pillar.body}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Large open (<) and (>) chevron arrows blended with SOLACE ivory/terracotta palette */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous philosophy image"
          className="group absolute top-[40%] left-2 z-20 inline-flex h-14 w-12 -translate-y-1/2 cursor-pointer items-center justify-center transition-transform duration-200 hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e07b5a] sm:top-1/2 sm:left-4 sm:h-20 sm:w-16 lg:left-6"
        >
          <ChevronLeft
            className="h-10 w-10 text-[#f2eee7]/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] transition-colors group-hover:text-[#e07b5a] sm:h-12 sm:w-12 lg:h-14 lg:w-14"
            strokeWidth={1.35}
          />
        </button>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next philosophy image"
          className="group absolute top-[40%] right-2 z-20 inline-flex h-14 w-12 -translate-y-1/2 cursor-pointer items-center justify-center transition-transform duration-200 hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e07b5a] sm:top-1/2 sm:right-4 sm:h-20 sm:w-16 lg:right-6"
        >
          <ChevronRight
            className="h-10 w-10 text-[#f2eee7]/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] transition-colors group-hover:text-[#e07b5a] sm:h-12 sm:w-12 lg:h-14 lg:w-14"
            strokeWidth={1.35}
          />
        </button>
      </div>
    </section>
  );
}
