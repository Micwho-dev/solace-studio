import type { ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  BookmarkCheck,
  CalendarDays,
  CreditCard,
  Dumbbell,
  LayoutDashboard,
  LogOut,
  Shield,
  User,
  Users,
  Clock,
  ClipboardList,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { BrandLogo } from '../ui/BrandLogo';
import { ThemeToggle } from '../ui/ThemeToggle';

interface NavItem {
  to: string;
  label: string;
  end?: boolean;
  icon: typeof LayoutDashboard;
}

const MEMBER_NAV: NavItem[] = [
  { to: '/app', label: 'Overview', end: true, icon: LayoutDashboard },
  { to: '/app/timetable', label: 'Timetable', icon: CalendarDays },
  { to: '/app/bookings', label: 'Bookings', icon: BookmarkCheck },
  { to: '/app/plans', label: 'Plans', icon: CreditCard },
  { to: '/app/profile', label: 'Profile', icon: User },
];

const ADMIN_NAV: NavItem[] = [
  { to: '/admin', label: 'Overview', end: true, icon: LayoutDashboard },
  { to: '/admin/schedules', label: 'Schedules', icon: Clock },
  { to: '/admin/classes', label: 'Classes', icon: Dumbbell },
  { to: '/admin/trainers', label: 'Trainers', icon: Users },
  { to: '/admin/plans', label: 'Plans', icon: CreditCard },
  { to: '/admin/bookings', label: 'Bookings', icon: ClipboardList },
  { to: '/admin/members', label: 'Members', icon: Shield },
];

interface AppLayoutProps {
  mode: 'member' | 'admin';
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function AppLayout({
  mode,
  title,
  subtitle,
  actions,
  children,
}: AppLayoutProps) {
  const { profile, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const navItems = mode === 'admin' ? ADMIN_NAV : MEMBER_NAV;

  async function handleSignOut() {
    navigate('/', { replace: true });
    await signOut();
  }

  return (
    <div className="solace-ambient-mesh editorial-grain min-h-screen pb-24 md:pb-10">
      {/* Top Bar */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg) 88%, transparent)',
          borderColor: 'var(--hairline)',
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-4">
            <Link to="/" aria-label="SOLACE landing page">
              <BrandLogo size="sm" />
            </Link>
            <span
              className="hidden rounded-full border px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-[0.12em] sm:inline-flex"
              style={{
                borderColor: 'var(--hairline)',
                color: 'var(--accent-ink)',
              }}
            >
              {mode === 'admin' ? 'Staff Console' : 'Member Studio'}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {isAdmin && (
              <Link
                to={mode === 'admin' ? '/app' : '/admin'}
                className="inline-flex min-h-[40px] items-center rounded-full border px-3.5 text-xs font-medium transition-colors hover:border-[var(--accent)]"
                style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              >
                {mode === 'admin' ? 'Member view' : 'Admin console'}
              </Link>
            )}
            <ThemeToggle />
            <button
              type="button"
              onClick={() => void handleSignOut()}
              aria-label="Log out"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors hover:border-[var(--accent)]"
              style={{ borderColor: 'var(--hairline)', color: 'var(--muted)' }}
            >
              <LogOut size={15} strokeWidth={1.5} />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-8 lg:grid lg:grid-cols-12 lg:gap-8 lg:pt-8">
        {/* Desktop Slim Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 space-y-6">
            <div
              className="theme-surface rounded-[var(--radius-card)] border p-4"
              style={{ boxShadow: 'var(--shadow-card)' }}
            >
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                Signed in as
              </p>
              <p className="font-editorial mt-0.5 truncate text-lg">
                {profile?.full_name ?? 'Member'}
              </p>
              <p className="truncate text-xs" style={{ color: 'var(--muted)' }}>
                {profile?.email}
              </p>
            </div>

            <nav aria-label={`${mode} navigation`} className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className="relative flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                    style={({ isActive }) => ({
                      color: isActive ? 'var(--accent-ink)' : 'var(--ink)',
                    })}
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <motion.span
                            layoutId={`${mode}-sidebar-pill`}
                            transition={
                              reduced
                                ? { duration: 0.15 }
                                : { type: 'spring', stiffness: 380, damping: 34 }
                            }
                            aria-hidden="true"
                            className="absolute inset-0 -z-0 rounded-xl"
                            style={{ backgroundColor: 'var(--accent-soft)' }}
                          />
                        )}
                        <Icon size={17} strokeWidth={1.5} className="relative z-10" />
                        <span className="relative z-10">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Tablet horizontal nav (md only, before desktop sidebar kicks in) */}
        <div className="mb-6 hidden md:flex lg:hidden">
          <nav
            aria-label={`${mode} tablet navigation`}
            className="flex w-full gap-2 overflow-x-auto pb-1"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border px-4 text-xs font-medium transition-colors"
                  style={({ isActive }) =>
                    isActive
                      ? {
                          backgroundColor: 'var(--accent-soft)',
                          borderColor: 'var(--accent)',
                          color: 'var(--accent-ink)',
                        }
                      : {
                          backgroundColor: 'var(--surface)',
                          borderColor: 'var(--hairline)',
                          color: 'var(--ink)',
                        }
                  }
                >
                  <Icon size={15} strokeWidth={1.5} />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Main Content */}
        <main className="min-w-0 lg:col-span-9">
          <div className="mb-6 flex flex-col justify-between gap-4 border-b pb-5 sm:flex-row sm:items-end" style={{ borderColor: 'var(--hairline)' }}>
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

      {/* Mobile Bottom Tab Bar (< 768px) */}
      <nav
        aria-label={`${mode} mobile navigation`}
        className="fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur-md md:hidden"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--surface) 92%, transparent)',
          borderColor: 'var(--hairline)',
        }}
      >
        <div className="flex items-stretch justify-around overflow-x-auto px-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className="flex min-h-[56px] min-w-[56px] flex-1 flex-col items-center justify-center gap-1 px-1.5 py-1.5 text-[10px] font-medium"
                style={({ isActive }) => ({
                  color: isActive ? 'var(--accent-ink)' : 'var(--muted)',
                })}
              >
                <Icon size={18} strokeWidth={1.5} />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
