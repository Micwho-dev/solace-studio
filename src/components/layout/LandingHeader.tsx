import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useAuth } from '../../lib/auth';
import { setRedirectAfterLogin } from '../../lib/bodyTypeMatching';
import { BrandLogo } from '../ui/BrandLogo';
import { ThemeToggle } from '../ui/ThemeToggle';
import { AdminNotificationsBell } from './AdminNotificationsBell';
import { MemberNotificationsBell } from './MemberNotificationsBell';
import './LandingHeader.css';

const NAV_ITEMS = [
  { id: 'classes', label: 'Classes', href: '#classes' },
  { id: 'trainers', label: 'Trainers', href: '#trainers' },
  { id: 'plans', label: 'Plans', href: '#plans' },
] as const;

type NavSectionId = (typeof NAV_ITEMS)[number]['id'];

export function LandingHeader() {
  const { user, isAdmin, loading, signOut } = useAuth();
  const reduced = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [topHovered, setTopHovered] = useState(false);
  const [headerFocused, setHeaderFocused] = useState(false);
  const [activeSection, setActiveSection] = useState<NavSectionId | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const lastScrollYRef = useRef(0);

  // Ensure <main> exposes #main-content for the skip-to-content link
  useEffect(() => {
    const main = document.querySelector('main');
    if (main) {
      if (!main.id) main.id = 'main-content';
      if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
    }
  }, []);

  // Toggle `.is-scrolled` cleanly via IntersectionObserver on the 20px top sentinel
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    setScrolled(window.scrollY >= 20);
    const observer = new IntersectionObserver(
      ([entry]) => {
        setScrolled(!entry.isIntersecting);
      },
      { threshold: 0 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  // Hide at scrollY=0 (State 1) and whenever scrolling down; reveal on scroll up or top hover
  useEffect(() => {
    lastScrollYRef.current = Math.max(window.scrollY, 0);
    let rafId = 0;

    const handleFrame = () => {
      rafId = 0;
      const y = Math.max(window.scrollY, 0);
      const prev = lastScrollYRef.current;
      setRevealed(y >= 40);

      if (y < 40) {
        setHeaderHidden(false);
      } else if (y > prev + 4) {
        setHeaderHidden(true);
        setTopHovered(false);
      } else if (y < prev - 6) {
        setHeaderHidden(false);
      }

      lastScrollYRef.current = y;

      const doc = document.documentElement;
      const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
      const ratio = Math.min(Math.max(y / maxScroll, 0), 1);
      progressRef.current?.style.setProperty('--scroll-progress', ratio.toFixed(4));

      if (y < 240) {
        setActiveSection(null);
      }
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(handleFrame);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (e.clientY <= 24) setTopHovered(true);
      else if (e.clientY > 88) setTopHovered(false);
    };

    handleFrame();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  // IntersectionObserver scroll-spy across landing sections
  useEffect(() => {
    const ids = ['timetable', 'classes', 'trainers', 'plans'] as const;
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const visibleIds = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visibleIds.add(entry.target.id);
          else visibleIds.delete(entry.target.id);
        }

        const matchedNav = [...NAV_ITEMS]
          .reverse()
          .find((item) => visibleIds.has(item.id));
        if (matchedNav) {
          setActiveSection(matchedNav.id);
        } else if (visibleIds.has('timetable')) {
          setActiveSection(null);
        }
      },
      { rootMargin: '-22% 0px -60% 0px', threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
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

  const handleSkipToContent = () => {
    const main = document.querySelector('main');
    if (main) {
      main.focus({ preventScroll: false });
    }
  };

  const isVisible = Boolean(
    reduced || (revealed && !headerHidden) || topHovered || headerFocused || menuOpen
  );

  const headerClasses = [
    'solace-header',
    scrolled || revealed || topHovered || headerFocused ? 'is-scrolled' : '',
    !isVisible ? 'is-hidden' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="solace-header-flow">
      <div ref={sentinelRef} className="solace-header-sentinel" aria-hidden="true" />
      <a
        href="#main-content"
        onClick={handleSkipToContent}
        className="solace-skip-link"
      >
        Skip to content
      </a>
      {reduced && <div className="solace-header-spacer" aria-hidden="true" />}

      <header
        className={headerClasses}
        aria-hidden={!isVisible}
        onMouseEnter={() => setTopHovered(true)}
        onMouseLeave={() => setTopHovered(false)}
        onFocusCapture={() => setHeaderFocused(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setHeaderFocused(false);
          }
        }}
      >
        <div className="solace-header-inner">
          <Link
            to="/"
            aria-label="SOLACE home"
            className="solace-header-logo rounded-full focus-visible:outline-2"
          >
            <BrandLogo size="sm" className="h-7 sm:h-9" />
          </Link>

          {/* Desktop navigation */}
          <nav aria-label="Primary" className="hidden items-center gap-2 md:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? 'location' : undefined}
                  className={`solace-nav-link${isActive ? ' is-active' : ''}`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Desktop right actions */}
          <div className="hidden items-center gap-2.5 md:flex">
            {!loading && user && (isAdmin ? <AdminNotificationsBell /> : <MemberNotificationsBell />)}
            <ThemeToggle />
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="min-h-[40px] rounded-full px-3.5 text-sm font-medium transition-opacity hover:opacity-80"
                  style={{ color: 'var(--muted)' }}
                >
                  Log out
                </button>
                <Link
                  to={dashboardHref}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-full px-5 text-sm font-medium transition-transform hover:scale-[1.02] active:scale-[0.98]"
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
                  className="inline-flex min-h-[40px] items-center rounded-full px-3.5 text-sm font-medium transition-opacity hover:opacity-75"
                  style={{ color: 'var(--ink)' }}
                >
                  Log in
                </Link>
                <Link
                  to="/signup?redirect=%2Fapp%2Ftimetable"
                  onClick={() => setRedirectAfterLogin('/app/timetable')}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-full px-5 text-sm font-medium transition-transform hover:scale-[1.02] active:scale-[0.98]"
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
          <div className="flex shrink-0 items-center gap-1.5 md:hidden">
            <Link
              to={user ? dashboardHref : '/signup?redirect=%2Fapp%2Ftimetable'}
              onClick={() => {
                if (!user) setRedirectAfterLogin('/app/timetable');
              }}
              className="inline-flex min-h-[38px] items-center justify-center rounded-full px-3.5 text-xs font-medium whitespace-nowrap transition-transform active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--accent-strong)',
                color: 'var(--accent-on-strong)',
              }}
            >
              {user ? 'Dashboard' : 'Reserve a class'}
            </Link>
            {!loading && user && (isAdmin ? <AdminNotificationsBell /> : <MemberNotificationsBell />)}
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-primary-nav"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors"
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

        <div
          ref={progressRef}
          aria-hidden="true"
          className="solace-header-progress"
        />

        {/* Mobile drawer */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              id="mobile-primary-nav"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="solace-mobile-drawer md:hidden"
            >
              <nav aria-label="Primary mobile" className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      aria-current={isActive ? 'location' : undefined}
                      className={`flex min-h-[44px] items-center justify-between rounded-xl px-3 text-base font-medium transition-colors ${
                        isActive ? 'bg-[rgba(224,123,90,0.14)] text-[#e07b5a]' : ''
                      }`}
                      style={isActive ? undefined : { color: 'var(--ink)' }}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-[#e07b5a]"
                        />
                      )}
                    </a>
                  );
                })}
              </nav>
              <div
                className="mt-3 flex flex-col gap-2 border-t pt-3"
                style={{ borderColor: 'var(--hairline)' }}
              >
                {user ? (
                  <>
                    <Link
                      to={dashboardHref}
                      onClick={() => setMenuOpen(false)}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full px-5 text-sm font-medium"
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
                      style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                    >
                      Log out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/signup?redirect=%2Fapp%2Ftimetable"
                      onClick={() => {
                        setMenuOpen(false);
                        setRedirectAfterLogin('/app/timetable');
                      }}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full px-5 text-sm font-medium"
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
                      style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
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
    </div>
  );
}
