import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { ArrowRight, ChevronDown, Star } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { setRedirectAfterLogin } from '../../lib/bodyTypeMatching';
import { STUDIO_IMAGES } from '../../lib/images';
import { TRAINING_TRACKS } from '../../lib/trainingTracks';
import { EditorialImage } from '../ui/EditorialImage';
import { BrandLogo } from '../ui/BrandLogo';
import { CountUpNumber } from '../ui/CountUpNumber';
import { HeroKettlebell3D } from './HeroKettlebell3D';
import { HERO_SEQUENCE_CONFIG } from './heroConfig';

const COACH_AVATAR_INITIALS = ['ST', 'EN', 'MV', 'CR', 'LC'];

function HeroStatsAndPhotoSection() {
  return (
    <div
      className="editorial-grain relative border-b py-14 sm:py-20"
      style={{ borderColor: 'var(--hairline)' }}
    >
      <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
        {/* Horizontal stats strip with count-up animation */}
        <div className="lg:col-span-6">
          <p
            className="mb-4 text-xs font-medium uppercase tracking-[0.18em]"
            style={{ color: 'var(--accent-ink)' }}
          >
            Movement Studio · City of Mati
          </p>
          <div
            className="grid grid-cols-3 divide-x rounded-2xl border py-5"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--hairline)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="px-3 sm:px-6">
              <p className="font-editorial tabular-nums text-2xl font-normal sm:text-4xl">
                <CountUpNumber value={5} suffix="+" />
              </p>
              <p
                className="mt-1 text-[10px] uppercase tracking-[0.08em] sm:text-[11px]"
                style={{ color: 'var(--muted)' }}
              >
                Expert coaches
              </p>
            </div>
            <div className="px-3 sm:px-6" style={{ borderColor: 'var(--hairline)' }}>
              <p className="font-editorial tabular-nums text-2xl font-normal sm:text-4xl">
                <CountUpNumber value={6} />
              </p>
              <p
                className="mt-1 text-[10px] uppercase tracking-[0.08em] sm:text-[11px]"
                style={{ color: 'var(--muted)' }}
              >
                Exercise tracks
              </p>
            </div>
            <div className="px-3 sm:px-6" style={{ borderColor: 'var(--hairline)' }}>
              <p className="font-editorial tabular-nums text-2xl font-normal sm:text-4xl">
                <CountUpNumber value={8} />–<CountUpNumber value={16} />
              </p>
              <p
                className="mt-1 text-[10px] uppercase tracking-[0.08em] sm:text-[11px]"
                style={{ color: 'var(--muted)' }}
              >
                Small studio caps
              </p>
            </div>
          </div>
        </div>

        {/* Studio hero photograph */}
        <div className="relative z-10 lg:col-span-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 -z-10 rounded-[2rem] opacity-70 blur-2xl"
            style={{
              background:
                'radial-gradient(circle at 55% 45%, rgba(224, 123, 90, 0.28) 0%, transparent 72%)',
            }}
          />
          <div
            className="overflow-hidden rounded-[1.75rem] border shadow-2xl"
            style={{
              borderColor: 'rgba(224, 123, 90, 0.28)',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.35)',
            }}
          >
            <EditorialImage
              image={STUDIO_IMAGES.hero}
              priority
              aspectClassName="aspect-[16/10] sm:aspect-[16/10] lg:aspect-[16/11]"
              fallbackLabel="Move at your own pace."
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Reduced-motion / static State 2 fallback: no pinning, no scrubbing, no auto-rotation.
 */
function HeroStaticReduced({
  primaryHref,
  primaryLabel,
  onPrimaryClick,
  onTrackChipClick,
}: {
  primaryHref: string;
  primaryLabel: string;
  onPrimaryClick: () => void;
  onTrackChipClick: (trackId: string) => void;
}) {
  const staticProgress = useMotionValue(1);

  return (
    <section aria-label="SOLACE Movement Studio introduction">
      <div
        className="editorial-grain relative flex min-h-[90svh] flex-col items-center justify-between border-b px-5 pt-20 pb-14 sm:px-8"
        style={{ borderColor: 'var(--hairline)' }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 left-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-55 blur-3xl sm:h-[560px] sm:w-[560px]"
          style={{
            background:
              'radial-gradient(circle, rgba(224, 123, 90, 0.2) 0%, transparent 68%)',
          }}
        />

        {/* Top bar */}
        <div className="relative flex flex-wrap items-center justify-center gap-3">
          <BrandLogo size="sm" className="opacity-95" />
          <span
            className="hidden h-4 w-px sm:inline-block"
            style={{ backgroundColor: 'var(--hairline)' }}
            aria-hidden="true"
          />
          <span
            className="text-[11px] font-medium uppercase tracking-[0.18em]"
            style={{ color: 'var(--accent-ink)' }}
          >
            Movement Studio · City of Mati
          </span>
        </div>

        {/* Centered State 2 Column */}
        <div className="relative mx-auto my-auto flex w-full max-w-[1100px] flex-col items-center py-8 text-center">
          <h1
            className="solace-hero-headline font-editorial font-normal"
            aria-label="Move at your own pace."
          >
            <span className="block">Move at</span>
            <span className="mt-4 inline-flex items-baseline justify-center gap-[0.18em] whitespace-nowrap sm:mt-5">
              <span>your</span>
              <span
                className="relative inline-flex items-center justify-center align-baseline"
                style={{ width: '2.55em', height: '1em' }}
              >
                <span className="sr-only">own</span>
                <HeroKettlebell3D
                  progress={staticProgress}
                  reducedMotion
                  className="pointer-events-none absolute top-1/2 left-1/2 h-[2.05em] w-[2.05em] -translate-x-1/2 -translate-y-[32%]"
                />
              </span>
              <span>pace.</span>
            </span>
          </h1>

          <p
            className="mt-[clamp(2.5rem,6.2vw,5.4rem)] max-w-[58ch] text-sm leading-relaxed sm:text-base lg:text-lg"
            style={{ color: 'var(--muted)' }}
          >
            Quiet rooms, small class sizes, and disciplined coaching across
            Muscle Building, Yoga, Calisthenics, Pilates, and Mobility — built
            to turn effort into lasting strength.
          </p>

          <div className="mt-7 grid w-full max-w-[440px] grid-cols-1 gap-3 min-[480px]:grid-cols-2">
            <Link
              to={primaryHref}
              onClick={onPrimaryClick}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-medium"
              style={{
                backgroundColor: 'var(--accent-strong)',
                color: 'var(--accent-on-strong)',
              }}
            >
              {primaryLabel}
              <ArrowRight size={16} strokeWidth={1.5} />
            </Link>
            <a
              href="#timetable"
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border px-6 text-sm font-medium"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--hairline)',
                color: 'var(--ink)',
              }}
            >
              See the timetable
            </a>
          </div>

          <div className="mt-6 flex flex-col items-center gap-3">
            <div
              className="inline-flex flex-wrap items-center justify-center gap-3 rounded-full border px-3.5 py-1.5"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--hairline)',
              }}
            >
              <div className="flex -space-x-2" aria-hidden="true">
                {COACH_AVATAR_INITIALS.map((init) => (
                  <span
                    key={init}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full border text-[10px] font-semibold"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--bg)',
                      color: 'var(--accent-ink)',
                    }}
                  >
                    {init}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-0.5" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={11}
                    fill="#e07b5a"
                    strokeWidth={0}
                    style={{ color: '#e07b5a' }}
                  />
                ))}
              </div>
              <span className="text-xs font-medium" style={{ color: 'var(--ink)' }}>
                5+ expert coaches
              </span>
            </div>

            <div className="flex flex-wrap justify-center gap-2" aria-label="Jump to training track">
              {TRAINING_TRACKS.map((track) => (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => onTrackChipClick(track.id)}
                  className="inline-flex min-h-[36px] items-center rounded-full border px-3 text-xs font-medium transition-colors hover:border-[#e07b5a] hover:text-[#e07b5a]"
                  style={{
                    backgroundColor: 'transparent',
                    borderColor: 'var(--hairline)',
                    color: 'var(--muted)',
                  }}
                >
                  {track.category}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="h-2" />
      </div>

      <HeroStatsAndPhotoSection />
    </section>
  );
}

function HeroScrubbedPinned({
  primaryHref,
  primaryLabel,
  onPrimaryClick,
  onTrackChipClick,
}: {
  primaryHref: string;
  primaryLabel: string;
  onPrimaryClick: () => void;
  onTrackChipClick: (trackId: string) => void;
}) {
  const pinRef = useRef<HTMLDivElement>(null);
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [ctasRevealed, setCtasRevealed] = useState(false);
  const [secondaryRevealed, setSecondaryRevealed] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobileViewport(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: pinRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress: MotionValue<number> = useSpring(
    scrollYProgress,
    HERO_SEQUENCE_CONFIG.scrubSpring
  );

  const { phases } = HERO_SEQUENCE_CONFIG;

  // Inline hero brand fades out BEFORE LandingHeader finishes sliding in so they never share the same space
  const inlineBrandOpacity = useTransform(
    smoothProgress,
    [phases.heroBrandFadeOut[0], phases.heroBrandFadeOut[1]],
    [1, 0]
  );
  const centeredEyebrowOpacity = useTransform(
    smoothProgress,
    [phases.heroBrandFadeOut[1], phases.heroBrandFadeOut[1] + 0.12],
    [0, 1]
  );

  // Phase 0: Bottom scroll cue fades away once user starts scrolling
  const cueOpacity = useTransform(smoothProgress, [phases.scrollCueOut[0], phases.scrollCueOut[1]], [1, 0]);
  const cueY = useTransform(smoothProgress, [phases.scrollCueOut[0], phases.scrollCueOut[1]], [0, 10]);

  // Phase 1: Headline scales down and drifts upward from viewport center
  const headlineScale = useTransform(
    smoothProgress,
    [phases.headlineShrink[0], phases.headlineShrink[1]],
    [isMobileViewport ? 1.24 : 1.38, 1]
  );
  const headlineY = useTransform(
    smoothProgress,
    [phases.headlineShrink[0], phases.headlineShrink[1]],
    [isMobileViewport ? '12svh' : '15svh', '0svh']
  );

  // Phase 2: Simultaneous Crossfade inside reserved slot (zero layout jump, zero empty gap)
  // "own": opacity 1 -> 0 and blur 0 -> 6px across crossfadeStart -> ownFadeEnd
  const ownOpacity = useTransform(
    smoothProgress,
    [phases.crossfadeStart, phases.modelFullOpacityAt, phases.ownFadeEnd],
    [1, 0.45, 0]
  );
  const ownFilter = useTransform(
    smoothProgress,
    [phases.crossfadeStart, phases.ownFadeEnd],
    ['blur(0px)', 'blur(6px)']
  );

  // Kettlebell: enters at exact same crossfadeStart, reaches full opacity (1.0 >= 0.8) BEFORE "own" finishes fading out,
  // and completes scale 0.6 -> 1.0 cleanly at modelLanded label
  const modelOpacity = useTransform(
    smoothProgress,
    [phases.crossfadeStart, phases.modelFullOpacityAt],
    [0, 1]
  );
  const modelWrapScale = useTransform(
    smoothProgress,
    [phases.crossfadeStart, phases.modelLanded],
    [0.6, 1]
  );

  // Phase 3: Paragraph fades up ONLY AFTER modelLanded label
  const paraOpacity = useTransform(
    smoothProgress,
    [phases.paragraphIn[0], phases.paragraphIn[1]],
    [0, 1]
  );
  const paraY = useTransform(
    smoothProgress,
    [phases.paragraphIn[0], phases.paragraphIn[1]],
    [24, 0]
  );

  // Phase 5: Equal-width CTAs fade up with subtle stagger
  const ctaPrimaryOpacity = useTransform(
    smoothProgress,
    [phases.ctasIn[0], phases.ctasIn[1] - 0.05],
    [0, 1]
  );
  const ctaPrimaryY = useTransform(
    smoothProgress,
    [phases.ctasIn[0], phases.ctasIn[1] - 0.05],
    [20, 0]
  );
  const ctaGhostOpacity = useTransform(
    smoothProgress,
    [phases.ctasIn[0] + 0.05, phases.ctasIn[1]],
    [0, 1]
  );
  const ctaGhostY = useTransform(
    smoothProgress,
    [phases.ctasIn[0] + 0.05, phases.ctasIn[1]],
    [22, 0]
  );

  // Phase 6: Secondary row (coach avatars/stars pill + track chips) fades in quietly
  const secondaryOpacity = useTransform(
    smoothProgress,
    [phases.secondaryIn[0], phases.secondaryIn[1]],
    [0, 1]
  );
  const secondaryY = useTransform(
    smoothProgress,
    [phases.secondaryIn[0], phases.secondaryIn[1]],
    [16, 0]
  );

  // Keyboard & pointer-events gate: hidden controls are unfocusable until revealed
  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    const nextCtas = latest >= phases.ctasIn[0] + 0.04;
    const nextSec = latest >= phases.secondaryIn[0] + 0.04;
    setCtasRevealed((prev) => (prev === nextCtas ? prev : nextCtas));
    setSecondaryRevealed((prev) => (prev === nextSec ? prev : nextSec));
  });

  // Gentle optional snap to State 1 (0) or State 2 (1) when user stops mid-scroll
  useEffect(() => {
    if (!HERO_SEQUENCE_CONFIG.gentleSnap.enabled) return;

    let timerId = 0;
    let userInteracting = false;

    const cancelSnap = () => {
      userInteracting = true;
      if (timerId) {
        window.clearTimeout(timerId);
        timerId = 0;
      }
    };

    const scheduleSnap = () => {
      userInteracting = false;
      if (timerId) window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        if (userInteracting) return;
        const el = pinRef.current;
        if (!el) return;
        const p = scrollYProgress.get();
        const { minActive, maxActive, midpoint } = HERO_SEQUENCE_CONFIG.gentleSnap;
        if (p <= minActive || p >= maxActive) return;

        const rectTop = window.scrollY + el.getBoundingClientRect().top;
        const pinTravel = Math.max(el.offsetHeight - window.innerHeight, 0);
        if (pinTravel <= 0) return;

        const targetY = p < midpoint ? rectTop : rectTop + pinTravel;
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }, HERO_SEQUENCE_CONFIG.gentleSnap.idleDelayMs);
    };

    window.addEventListener('scroll', scheduleSnap, { passive: true });
    window.addEventListener('wheel', cancelSnap, { passive: true });
    window.addEventListener('touchstart', cancelSnap, { passive: true });
    window.addEventListener('pointerdown', cancelSnap, { passive: true });
    window.addEventListener('keydown', cancelSnap, { passive: true });

    return () => {
      if (timerId) window.clearTimeout(timerId);
      window.removeEventListener('scroll', scheduleSnap);
      window.removeEventListener('wheel', cancelSnap);
      window.removeEventListener('touchstart', cancelSnap);
      window.removeEventListener('pointerdown', cancelSnap);
      window.removeEventListener('keydown', cancelSnap);
    };
  }, [scrollYProgress]);

  const pinCssVars = {
    '--hero-pin-desktop-vh': HERO_SEQUENCE_CONFIG.desktopPinVh,
    '--hero-pin-mobile-vh': HERO_SEQUENCE_CONFIG.mobilePinVh,
  } as CSSProperties;

  return (
    <section aria-label="SOLACE Movement Studio introduction">
      <div ref={pinRef} className="solace-hero-pin" style={pinCssVars}>
        <div
          className="solace-hero-stage editorial-grain relative flex flex-col items-center justify-between border-b px-5 pt-[86px] pb-5 sm:px-8 sm:pt-[94px] sm:pb-6"
          style={{ borderColor: 'var(--hairline)' }}
        >
          {/* Ambient radial terracotta spotlight behind hero centerpiece (z-[1], non-interactive) */}
          <div
            aria-hidden="true"
            className="hero-blob-drift pointer-events-none absolute top-1/2 left-1/2 z-[1] h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-55 blur-3xl sm:h-[560px] sm:w-[560px]"
            style={{
              background:
                'radial-gradient(circle, rgba(224, 123, 90, 0.2) 0%, transparent 68%)',
            }}
          />

          {/* Top bar sits below the 71px navbar clearance so header never collides with eyebrow/logo */}
          <div className="pointer-events-none relative z-[5] flex h-8 w-full items-center justify-center">
            <motion.div
              style={{ opacity: inlineBrandOpacity }}
              className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5"
            >
              <BrandLogo size="sm" className="opacity-95" />
              <span
                className="hidden h-4 w-px sm:inline-block"
                style={{ backgroundColor: 'var(--hairline)' }}
                aria-hidden="true"
              />
              <span
                className="text-[10px] font-medium uppercase tracking-[0.18em] sm:text-xs"
                style={{ color: 'var(--accent-ink)' }}
              >
                Movement Studio · City of Mati
              </span>
            </motion.div>
            <motion.span
              aria-hidden="true"
              style={{ opacity: centeredEyebrowOpacity, color: 'var(--accent-ink)' }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center text-[10px] font-medium uppercase tracking-[0.18em] sm:text-xs"
            >
              Movement Studio · City of Mati
            </motion.span>
          </div>

          {/* Center Pinned Sequence Container */}
          <div className="relative z-10 mx-auto my-auto flex w-full max-w-[1120px] flex-col items-center text-center">
            {/* State 1 -> State 2 Animated Headline + Topmost 3D Kettlebell Layer (z-30) */}
            <motion.div
              style={{ scale: headlineScale, y: headlineY }}
              className="relative z-30 origin-center will-change-transform"
            >
              <h1
                className="solace-hero-headline font-editorial font-normal"
                aria-label="Move at your own pace."
              >
                <span className="block">Move at</span>
                <span className="mt-4 inline-flex items-baseline justify-center gap-[0.22em] whitespace-nowrap sm:mt-5">
                  <span>your</span>

                  {/* Pre-reserved slot width (no horizontal jump; zero overflow clipping on 3D canvas) */}
                  <span
                    className="relative inline-flex h-[1em] w-[2.3em] items-center justify-center align-baseline"
                  >
                    {/* Accessible / SEO word always intact inside h1 */}
                    <span className="sr-only">own</span>

                    {/* Crossfading "own": opacity 1->0 & blur 0->6px in exact same center slot */}
                    <motion.span
                      aria-hidden="true"
                      style={{
                        opacity: ownOpacity,
                        filter: ownFilter,
                      }}
                      className="relative z-10 inline-block select-none will-change-[opacity,filter]"
                    >
                      own
                    </motion.span>

                    {/* Topmost overhanging 3D Kettlebell (z-40 above headline text, paragraph, CTAs & overlays) */}
                    <motion.span
                      aria-hidden="true"
                      style={{
                        opacity: modelOpacity,
                        scale: modelWrapScale,
                      }}
                      className="pointer-events-none absolute top-1/2 left-1/2 z-40 h-[2.05em] w-[2.05em] -translate-x-1/2 -translate-y-[32%] will-change-[opacity,transform]"
                    >
                      <HeroKettlebell3D
                        progress={smoothProgress}
                        reducedMotion={false}
                        className="h-full w-full"
                      />
                    </motion.span>
                  </span>

                  <span>pace.</span>
                </span>
              </h1>
            </motion.div>

            {/* State 2 Revealed Paragraph (strictly z-10 below kettlebell z-40, enters after modelLanded) */}
            <motion.p
              aria-hidden={!ctasRevealed}
              style={{
                opacity: paraOpacity,
                y: paraY,
                color: 'var(--muted)',
                pointerEvents: ctasRevealed ? 'auto' : 'none',
              }}
              className="relative z-10 mt-[clamp(2.8rem,6.5vw,5.6rem)] max-w-[58ch] text-sm leading-relaxed sm:text-base lg:text-lg"
            >
              Quiet rooms, small class sizes, and disciplined coaching across
              Muscle Building, Yoga, Calisthenics, Pilates, and Mobility — built
              to turn effort into lasting strength.
            </motion.p>

            {/* Equal-width CTAs */}
            <div
              aria-hidden={!ctasRevealed}
              style={{ pointerEvents: ctasRevealed ? 'auto' : 'none' }}
              className="mt-6 grid w-full max-w-[440px] grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:mt-7"
            >
              <motion.div style={{ opacity: ctaPrimaryOpacity, y: ctaPrimaryY }}>
                <Link
                  to={primaryHref}
                  tabIndex={ctasRevealed ? 0 : -1}
                  onClick={onPrimaryClick}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-medium transition-transform hover:scale-[1.02] active:scale-[0.98]"
                  style={{
                    backgroundColor: 'var(--accent-strong)',
                    color: 'var(--accent-on-strong)',
                  }}
                >
                  {primaryLabel}
                  <ArrowRight size={16} strokeWidth={1.5} />
                </Link>
              </motion.div>

              <motion.div style={{ opacity: ctaGhostOpacity, y: ctaGhostY }}>
                <a
                  href="#timetable"
                  tabIndex={ctasRevealed ? 0 : -1}
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border px-6 text-sm font-medium transition-colors hover:border-[var(--accent)]"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--hairline)',
                    color: 'var(--ink)',
                  }}
                >
                  See the timetable
                </a>
              </motion.div>
            </div>

            {/* Quiet Secondary Row: Coach social-proof pill + Track jump chips */}
            <motion.div
              aria-hidden={!secondaryRevealed}
              style={{
                opacity: secondaryOpacity,
                y: secondaryY,
                pointerEvents: secondaryRevealed ? 'auto' : 'none',
              }}
              className="mt-5 flex flex-col items-center gap-3 sm:mt-6"
            >
              <div
                className="inline-flex flex-wrap items-center justify-center gap-2.5 rounded-full border px-3.5 py-1.5"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--hairline)',
                }}
              >
                <div className="flex -space-x-2" aria-hidden="true">
                  {COACH_AVATAR_INITIALS.map((init) => (
                    <span
                      key={init}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full border text-[10px] font-semibold"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        borderColor: 'var(--bg)',
                        color: 'var(--accent-ink)',
                      }}
                    >
                      {init}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-0.5" aria-hidden="true">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={11}
                      fill="#e07b5a"
                      strokeWidth={0}
                      style={{ color: '#e07b5a' }}
                    />
                  ))}
                </div>
                <span className="text-xs font-medium" style={{ color: 'var(--ink)' }}>
                  5+ expert coaches
                </span>
              </div>

              <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2" aria-label="Jump to training track">
                {TRAINING_TRACKS.map((track) => (
                  <button
                    key={track.id}
                    type="button"
                    tabIndex={secondaryRevealed ? 0 : -1}
                    onClick={() => onTrackChipClick(track.id)}
                    className="inline-flex min-h-[34px] items-center rounded-full border px-3 text-[11px] font-medium transition-colors hover:border-[#e07b5a] hover:text-[#e07b5a] sm:min-h-[36px] sm:text-xs"
                    style={{
                      backgroundColor: 'transparent',
                      borderColor: 'var(--hairline)',
                      color: 'var(--muted)',
                    }}
                  >
                    {track.category}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Bottom Scroll Cue (visible in State 1, fades as scroll starts) */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: cueOpacity, y: cueY }}
            className="pointer-events-none relative z-10 flex flex-col items-center gap-1"
          >
            <span
              className="text-[10px] font-medium uppercase tracking-[0.26em]"
              style={{ color: 'var(--muted)' }}
            >
              Scroll
            </span>
            <motion.span
              animate={{ y: [0, 4, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              style={{ color: '#e07b5a' }}
            >
              <ChevronDown size={15} strokeWidth={1.6} />
            </motion.span>
          </motion.div>
        </div>
      </div>

      {/* Stats Strip + Studio Photo flow naturally once the pin releases */}
      <HeroStatsAndPhotoSection />
    </section>
  );
}

export function HeroSection() {
  const { user, isAdmin } = useAuth();
  const reduced = useReducedMotion();

  const primaryHref = user
    ? isAdmin
      ? '/admin'
      : '/app'
    : '/signup?redirect=%2Fapp%2Ftimetable';
  const primaryLabel = user ? 'Go to my dashboard' : 'Reserve a class';

  const handlePrimaryClick = () => {
    if (!user) setRedirectAfterLogin('/app/timetable');
  };

  const handleTrackChipClick = (trackId: string) => {
    window.dispatchEvent(new CustomEvent('solace:select-track', { detail: { trackId } }));
    const target = document.getElementById('classes');
    target?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  if (reduced) {
    return (
      <HeroStaticReduced
        primaryHref={primaryHref}
        primaryLabel={primaryLabel}
        onPrimaryClick={handlePrimaryClick}
        onTrackChipClick={handleTrackChipClick}
      />
    );
  }

  return (
    <HeroScrubbedPinned
      primaryHref={primaryHref}
      primaryLabel={primaryLabel}
      onPrimaryClick={handlePrimaryClick}
      onTrackChipClick={handleTrackChipClick}
    />
  );
}
