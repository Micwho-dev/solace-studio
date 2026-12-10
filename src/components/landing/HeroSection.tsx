import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Star } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { setRedirectAfterLogin } from '../../lib/bodyTypeMatching';
import { STUDIO_IMAGES } from '../../lib/images';
import { TRAINING_TRACKS } from '../../lib/trainingTracks';
import { EditorialImage } from '../ui/EditorialImage';
import { BrandLogo } from '../ui/BrandLogo';
import { CountUpNumber } from '../ui/CountUpNumber';

const HERO_LINES = ['Move at', 'your own pace.'];

const COACH_AVATAR_INITIALS = ['ST', 'EN', 'MV', 'CR', 'LC'];

export function HeroSection() {
  const { user, isAdmin } = useAuth();
  const reduced = useReducedMotion();
  const containerRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [0, 28]);

  const primaryHref = user ? (isAdmin ? '/admin' : '/app') : '/signup?redirect=%2Fapp%2Ftimetable';
  const primaryLabel = user ? 'Go to my dashboard' : 'Reserve a class';

  const handleTrackChipClick = (trackId: string) => {
    window.dispatchEvent(new CustomEvent('solace:select-track', { detail: { trackId } }));
    const target = document.getElementById('classes');
    target?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <section
      ref={containerRef}
      className="editorial-grain relative border-b py-16 sm:py-24 lg:py-28"
      style={{ borderColor: 'var(--hairline)' }}
    >
      {/* Subtle organic terracotta aura */}
      <div
        aria-hidden="true"
        className="hero-blob-drift pointer-events-none absolute -top-24 right-[2%] h-[420px] w-[420px] rounded-full opacity-60 blur-3xl sm:h-[540px] sm:w-[540px]"
        style={{
          background:
            'radial-gradient(circle, rgba(224, 123, 90, 0.22) 0%, transparent 68%)',
        }}
      />

      <div className="relative mx-auto grid max-w-[1200px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mb-6 flex flex-wrap items-center gap-4"
          >
            <BrandLogo size="lg" className="opacity-95" />
            <span
              className="hidden h-6 w-px sm:inline-block"
              style={{ backgroundColor: 'var(--hairline)' }}
              aria-hidden="true"
            />
            <span
              className="text-xs font-medium uppercase tracking-[0.18em]"
              style={{ color: 'var(--accent-ink)' }}
            >
              Movement Studio · City of Mati
            </span>
          </motion.div>

          {/* Line-by-line masked serif headline */}
          <h1
            className="font-editorial font-normal leading-[1.02]"
            style={{ fontSize: 'var(--text-hero)' }}
          >
            {HERO_LINES.map((line, index) => (
              <span key={line} className="block overflow-hidden pb-1">
                <motion.span
                  className="block"
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: '105%' }}
                  animate={reduced ? { opacity: 1 } : { opacity: 1, y: '0%' }}
                  transition={{
                    duration: 0.6,
                    delay: index * 0.11,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-xl text-base leading-relaxed sm:text-lg"
            style={{ color: 'var(--muted)' }}
          >
            Quiet rooms, small class sizes, and disciplined coaching across
            Muscle Building, Yoga, Calisthenics, Pilates, and Mobility — built
            to turn effort into lasting strength.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <Link
              to={primaryHref}
              onClick={() => {
                if (!user) setRedirectAfterLogin('/app/timetable');
              }}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-7 text-sm font-medium transition-transform hover:scale-[1.02] active:scale-[0.98]"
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
              className="inline-flex min-h-[48px] items-center justify-center rounded-full border px-6 text-sm font-medium transition-colors hover:border-[var(--accent)]"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--hairline)',
                color: 'var(--ink)',
              }}
            >
              See the timetable
            </a>
          </motion.div>

          {/* Social-proof pill + Track jump chips */}
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 space-y-4"
          >
            <div
              className="inline-flex flex-wrap items-center gap-3 rounded-full border px-3.5 py-1.5"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--hairline)',
              }}
            >
              <div className="flex -space-x-2" aria-hidden="true">
                {COACH_AVATAR_INITIALS.map((init) => (
                  <span
                    key={init}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border text-[10px] font-semibold"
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
                    size={12}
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

            <div className="flex flex-wrap gap-2" aria-label="Jump to training track">
              {TRAINING_TRACKS.map((track) => (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => handleTrackChipClick(track.id)}
                  className="inline-flex min-h-[38px] items-center rounded-full border px-3.5 text-xs font-medium transition-colors hover:border-[#e07b5a] hover:text-[#e07b5a]"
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

          {/* Clean horizontal stats strip with count-up animation */}
          <div
            className="mt-10 grid max-w-lg grid-cols-3 divide-x rounded-2xl border py-4"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--hairline)',
            }}
          >
            <div className="px-4 sm:px-5">
              <p className="font-editorial tabular-nums text-2xl font-normal sm:text-3xl">
                <CountUpNumber value={5} suffix="+" />
              </p>
              <p className="mt-0.5 text-[11px] uppercase tracking-[0.08em]" style={{ color: 'var(--muted)' }}>
                Expert coaches
              </p>
            </div>
            <div className="px-4 sm:px-5" style={{ borderColor: 'var(--hairline)' }}>
              <p className="font-editorial tabular-nums text-2xl font-normal sm:text-3xl">
                <CountUpNumber value={6} />
              </p>
              <p className="mt-0.5 text-[11px] uppercase tracking-[0.08em]" style={{ color: 'var(--muted)' }}>
                Exercise tracks
              </p>
            </div>
            <div className="px-4 sm:px-5" style={{ borderColor: 'var(--hairline)' }}>
              <p className="font-editorial tabular-nums text-2xl font-normal sm:text-3xl">
                <CountUpNumber value={8} />–<CountUpNumber value={16} />
              </p>
              <p className="mt-0.5 text-[11px] uppercase tracking-[0.08em]" style={{ color: 'var(--muted)' }}>
                Small studio caps
              </p>
            </div>
          </div>
        </div>

        {/* Hero photo with soft terracotta glow and subtle section-edge overlap */}
        <motion.div
          style={{ y: imageY }}
          className="relative z-10 lg:col-span-5 lg:translate-y-10"
        >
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
              aspectClassName="aspect-[4/3.6] sm:aspect-[16/10] lg:aspect-[4/4.6]"
              fallbackLabel="Move at your own pace."
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
