import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  BarChart3,
  CalendarClock,
  CheckSquare,
  ClipboardList,
  CreditCard,
  Eye,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Receipt,
  Settings,
  Users,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { BrandLogo } from '../ui/BrandLogo';
import { AdminNotificationsBell } from './AdminNotificationsBell';
import { ThemeToggle } from '../ui/ThemeToggle';
import { setAdminMemberPreview } from '../auth/ProtectedRoute';

interface AdminNavItem {
  to: string;
  label: string;
  end?: boolean;
  icon: typeof LayoutDashboard;
}

export const ADMIN_SIDEBAR_ITEMS: AdminNavItem[] = [
  { to: '/admin', label: 'Dashboard', end: true, icon: LayoutDashboard },
  { to: '/admin/members', label: 'Members', icon: Users },
  { to: '/admin/memberships', label: 'Memberships', icon: CreditCard },
  { to: '/admin/schedules', label: 'Schedule', icon: CalendarClock },
  { to: '/admin/bookings', label: 'Bookings', icon: ClipboardList },
  { to: '/admin/checkin', label: 'Check-in', icon: CheckSquare },
  { to: '/admin/coaches', label: 'Coaches', icon: UserCheck },
  { to: '/admin/payments', label: 'Payments', icon: Receipt },
  { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

interface AdminLayoutProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function AdminLayout({
  title,
  subtitle,
  actions,
  children,
}: AdminLayoutProps) {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [topHovered, setTopHovered] = useState(false);
  const [headerFocused, setHeaderFocused] = useState(false);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    lastScrollYRef.current = Math.max(window.scrollY, 0);
    let rafId = 0;

    const handleScroll = () => {
      rafId = 0;
      const y = Math.max(window.scrollY, 0);
      const prev = lastScrollYRef.current;

      if (y <= 24) {
        setHeaderHidden(false);
      } else if (y > prev + 4) {
        setHeaderHidden(true);
        setTopHovered(false);
      } else if (y < prev - 6) {
        setHeaderHidden(false);
      }

      lastScrollYRef.current = y;
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(handleScroll);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (e.clientY <= 24) {
        setTopHovered(true);
      } else if (e.clientY > 88) {
        setTopHovered(false);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  const isHeaderVisible = !headerHidden || topHovered || headerFocused || drawerOpen;

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  async function handleSignOut() {
    setAdminMemberPreview(false);
    navigate('/', { replace: true });
    await signOut();
  }

  function handleViewAsMember() {
    setAdminMemberPreview(true);
    navigate('/app?preview=member');
  }

  return (
    <div className="solace-ambient-mesh editorial-grain min-h-screen pb-12">
      {/* Top Admin Header (auto-hides on scroll down, reveals on scroll up or top hover) */}
      <header
        onMouseEnter={() => setTopHovered(true)}
        onMouseLeave={() => setTopHovered(false)}
        onFocusCapture={() => setHeaderFocused(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setHeaderFocused(false);
          }
        }}
        className={`sticky top-0 z-40 border-b backdrop-blur-md transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none ${
          isHeaderVisible
            ? 'translate-y-0 opacity-100 pointer-events-auto'
            : '-translate-y-full opacity-0 pointer-events-none'
        }`}
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg) 90%, transparent)',
          borderColor: 'var(--hairline)',
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open admin navigation drawer"
              aria-expanded={drawerOpen}
              aria-controls="admin-mobile-drawer"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border sm:h-10 sm:w-10 lg:hidden"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--hairline)',
                color: 'var(--ink)',
              }}
            >
              <Menu size={17} strokeWidth={1.6} />
            </button>

            <Link to="/admin" className="shrink-0" aria-label="SOLACE Admin Console home">
              <BrandLogo size="sm" className="h-5 sm:h-8" />
            </Link>

            <span
              className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.06em] sm:px-2.5 sm:text-[11px] sm:tracking-[0.14em]"
              style={{
                backgroundColor: 'rgba(224, 123, 90, 0.14)',
                borderColor: 'rgba(224, 123, 90, 0.4)',
                color: '#e07b5a',
              }}
            >
              <span className="sm:hidden">ADMIN</span>
              <span className="hidden sm:inline">ADMIN CONSOLE</span>
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            {/* Live Notification Button */}
            <AdminNotificationsBell showLabel />

            <button
              type="button"
              onClick={handleViewAsMember}
              aria-label="View as member"
              title="View as member"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1.5 rounded-full border text-xs font-medium transition-colors hover:border-[#e07b5a] sm:h-10 sm:w-auto sm:px-3.5"
              style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            >
              <Eye size={15} strokeWidth={1.6} />
              <span className="hidden sm:inline">View as member</span>
            </button>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => void handleSignOut()}
              aria-label="Log out"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1.5 rounded-full border text-xs font-medium transition-colors hover:border-[#e07b5a] sm:h-10 sm:w-auto sm:px-3.5"
              style={{ borderColor: 'var(--hairline)', color: 'var(--muted)' }}
            >
              <LogOut size={15} strokeWidth={1.5} />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:grid lg:grid-cols-12 lg:gap-7 lg:px-8 lg:pt-7">
        {/* Desktop Admin Sidebar (zero member-only cards or profile links) */}
        <aside className="hidden lg:col-span-3 xl:col-span-2 lg:block">
          <nav
            aria-label="Admin navigation"
            className={`sticky space-y-1 rounded-[var(--radius-card)] border p-2.5 transition-[top] duration-300 ease-out motion-reduce:transition-none ${
              isHeaderVisible ? 'top-20' : 'top-5'
            }`}
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--hairline)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            {ADMIN_SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className="flex min-h-[40px] items-center gap-2.5 rounded-xl px-3 text-sm font-medium transition-colors"
                  style={({ isActive }) => ({
                    backgroundColor: isActive ? 'rgba(224, 123, 90, 0.14)' : 'transparent',
                    color: isActive ? '#e07b5a' : 'var(--ink)',
                  })}
                >
                  <Icon size={16} strokeWidth={1.6} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </aside>

        {/* Mobile/Tablet Sidebar Drawer */}
        <AnimatePresence>
          {drawerOpen && (
            <div
              id="admin-mobile-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Admin navigation menu"
              className="fixed inset-0 z-50 flex lg:hidden"
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0.05 : 0.18 }}
                onClick={() => setDrawerOpen(false)}
                className="fixed inset-0 bg-black/75 backdrop-blur-sm"
                aria-hidden="true"
              />
              <motion.div
                initial={reduced ? { opacity: 0 } : { x: '-100%' }}
                animate={reduced ? { opacity: 1 } : { x: 0 }}
                exit={reduced ? { opacity: 0 } : { x: '-100%' }}
                transition={{ duration: reduced ? 0.05 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto border-r p-4"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--hairline)',
                }}
              >
                <div className="mb-4 flex items-center justify-between">
                  <span
                    className="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em]"
                    style={{
                      backgroundColor: 'rgba(224, 123, 90, 0.14)',
                      borderColor: 'rgba(224, 123, 90, 0.4)',
                      color: '#e07b5a',
                    }}
                  >
                    ADMIN CONSOLE
                  </span>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close admin drawer"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border"
                    style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                  >
                    <X size={16} />
                  </button>
                </div>

                <nav aria-label="Admin mobile navigation" className="space-y-1">
                  {ADMIN_SIDEBAR_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        onClick={() => setDrawerOpen(false)}
                        className="flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 text-sm font-medium"
                        style={({ isActive }) => ({
                          backgroundColor: isActive
                            ? 'rgba(224, 123, 90, 0.14)'
                            : 'transparent',
                          color: isActive ? '#e07b5a' : 'var(--ink)',
                        })}
                      >
                        <Icon size={17} strokeWidth={1.6} />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
                </nav>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Main Workspace */}
        <main className="min-w-0 lg:col-span-9 xl:col-span-10">
          <div
            className="mb-6 flex flex-col justify-between gap-4 border-b pb-5 sm:flex-row sm:items-end"
            style={{ borderColor: 'var(--hairline)' }}
          >
            <div>
              <h1
                className="font-editorial font-normal"
                style={{ fontSize: 'var(--text-h2)' }}
              >
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>
                  {subtitle}
                </p>
              )}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
