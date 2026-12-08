import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { useAuth } from '../../lib/auth';
import { BrandLogo } from '../ui/BrandLogo';
import { ThemeToggle } from '../ui/ThemeToggle';

export function LandingHeader() {
  const { user, isAdmin, signOut } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const dashboardHref = isAdmin ? '/admin' : '/app';

  return (
    <header
      className="sticky top-0 z-40 transition-all duration-300"
      style={{
        backgroundColor: scrolled
          ? 'color-mix(in srgb, var(--bg) 86%, transparent)'
          : 'transparent',
        backdropFilter: scrolled ? 'blur(14px)' : 'none',
        borderBottom: scrolled
          ? '1px solid var(--hairline)'
          : '1px solid transparent',
      }}
    >
      {!reduced && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX, backgroundColor: 'var(--accent)' }}
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left"
        />
      )}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <Link
          to="/"
          aria-label="SOLACE home"
          className="inline-flex shrink-0 items-center"
        >
          <BrandLogo size="sm" className="sm:h-9" />
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          <a
            href="#classes"
            className="editorial-link py-2 text-sm font-medium"
            style={{ color: 'var(--ink)' }}
          >
            Classes
          </a>
          <a
            href="#trainers"
            className="editorial-link py-2 text-sm font-medium"
            style={{ color: 'var(--ink)' }}
          >
            Trainers
          </a>
          <a
            href="#plans"
            className="editorial-link py-2 text-sm font-medium"
            style={{ color: 'var(--ink)' }}
          >
            Plans
          </a>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          {user ? (
            <>
              <button
                type="button"
                onClick={() => void signOut()}
                className="min-h-[44px] rounded-full px-4 text-sm font-medium transition-colors hover:opacity-80"
                style={{ color: 'var(--muted)' }}
              >
                Log out
              </button>
              <Link
                to={dashboardHref}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full px-5 text-sm font-medium transition-transform hover:scale-[1.02] active:scale-[0.98]"
                style={{
                  backgroundColor: 'var(--accent-strong)',
                  color: 'var(--accent-on-strong)',
                }}
              >
                Go to my dashboard
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex min-h-[44px] items-center px-4 text-sm font-medium transition-opacity hover:opacity-75"
                style={{ color: 'var(--ink)' }}
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full px-5 text-sm font-medium transition-transform hover:scale-[1.02] active:scale-[0.98]"
                style={{
                  backgroundColor: 'var(--accent-strong)',
                  color: 'var(--accent-on-strong)',
                }}
              >
                Reserve a class
              </Link>
            </>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--hairline)',
              color: 'var(--ink)',
            }}
          >
            {menuOpen ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="border-b px-5 pb-6 pt-3 md:hidden"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--hairline)',
            }}
          >
            <nav className="flex flex-col gap-1">
              <a
                href="#classes"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center text-base font-medium"
              >
                Classes
              </a>
              <a
                href="#trainers"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center text-base font-medium"
              >
                Trainers
              </a>
              <a
                href="#plans"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center text-base font-medium"
              >
                Plans
              </a>
            </nav>
            <div
              className="mt-4 flex flex-col gap-2.5 border-t pt-4"
              style={{ borderColor: 'var(--hairline)' }}
            >
              {user ? (
                <>
                  <Link
                    to={dashboardHref}
                    onClick={() => setMenuOpen(false)}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-full px-5 text-sm font-medium"
                    style={{
                      backgroundColor: 'var(--accent-strong)',
                      color: 'var(--accent-on-strong)',
                    }}
                  >
                    Go to my dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      void signOut();
                    }}
                    className="min-h-[44px] rounded-full border text-sm font-medium"
                    style={{ borderColor: 'var(--hairline)' }}
                  >
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/signup"
                    onClick={() => setMenuOpen(false)}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-full px-5 text-sm font-medium"
                    style={{
                      backgroundColor: 'var(--accent-strong)',
                      color: 'var(--accent-on-strong)',
                    }}
                  >
                    Reserve a class
                  </Link>
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full border text-sm font-medium"
                    style={{ borderColor: 'var(--hairline)' }}
                  >
                    Log in
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
