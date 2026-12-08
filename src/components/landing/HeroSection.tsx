import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { STUDIO_IMAGES } from '../../lib/images';
import { EditorialImage } from '../ui/EditorialImage';
import { BrandLogo } from '../ui/BrandLogo';

const HERO_LINES = ['Move at', 'your own pace.'];

export function HeroSection() {
  const { user, isAdmin } = useAuth();
  const reduced = useReducedMotion();
  const containerRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [0, 36]);

  const primaryHref = user ? (isAdmin ? '/admin' : '/app') : '/signup';
  const primaryLabel = user ? 'Go to my dashboard' : 'Reserve a class';

  return (
    <section
      ref={containerRef}
      className="editorial-grain relative overflow-hidden border-b py-14 sm:py-20 lg:py-24"
      style={{ borderColor: 'var(--hairline)' }}
    >
      {/* Slow-drifting organic warm gradient blob (disabled under reduced motion) */}
      <div
        aria-hidden="true"
        className="hero-blob-drift pointer-events-none absolute -top-28 right-[-8%] h-[420px] w-[420px] rounded-full opacity-60 blur-3xl sm:h-[540px] sm:w-[540px]"
        style={{
          background:
            'radial-gradient(circle, var(--accent-soft) 0%, transparent 70%)',
        }}
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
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
              Movement Studio · Manila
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

          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <Link
              to={primaryHref}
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

          {/* Inspo-inspired studio stats strip */}
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t pt-6"
            style={{ borderColor: 'var(--hairline)' }}
          >
            <div>
              <p className="font-editorial tabular-nums text-2xl font-normal">5+</p>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                Expert coaches
              </p>
            </div>
            <div>
              <p className="font-editorial tabular-nums text-2xl font-normal">6</p>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                Exercise tracks
              </p>
            </div>
            <div>
              <p className="font-editorial tabular-nums text-2xl font-normal">8–16</p>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                Small studio caps
              </p>
            </div>
          </motion.div>
        </div>

        <motion.div style={{ y: imageY }} className="lg:col-span-5">
          <EditorialImage
            image={STUDIO_IMAGES.hero}
            priority
            aspectClassName="aspect-[4/4.6]"
            fallbackLabel="Move at your own pace."
          />
        </motion.div>
      </div>
    </section>
  );
}
