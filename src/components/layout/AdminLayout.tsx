import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  BarChart3,
  Bell,
  CalendarClock,
  CheckCheck,
  CheckSquare,
  ClipboardList,
  CreditCard,
  Eye,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Receipt,
  RefreshCw,
  Settings,
  Users,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { useAdminStore, type AdminNotification } from '../../lib/adminStoreContext';
import { BrandLogo } from '../ui/BrandLogo';
import { ThemeToggle } from '../ui/ThemeToggle';
import { setAdminMemberPreview } from '../auth/ProtectedRoute';

function formatRelativeTime(iso: string): string {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return 'Just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'Just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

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
  const {
    notifications,
    unreadCount,
    syncing,
    syncNow,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAdminStore();
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  useEffect(() => {
    if (!notifOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [notifOpen]);

  function handleOpenNotification(n: AdminNotification) {
    markNotificationRead(n.id);
    setNotifOpen(false);
    navigate(n.linkTo);
  }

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
      {/* Top Admin Header */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg) 90%, transparent)',
          borderColor: 'var(--hairline)',
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3.5 py-3 sm:gap-3 sm:px-6 lg:px-8">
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
              <BrandLogo size="sm" className="h-6 sm:h-8" />
            </Link>

            <span
              className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] sm:px-2.5 sm:text-[11px] sm:tracking-[0.14em]"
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
            {/* Live Notification Bell */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                }}
                aria-label={
                  unreadCount > 0
                    ? `Admin notifications (${unreadCount} unread)`
                    : 'Admin notifications'
                }
                aria-expanded={notifOpen}
                className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors hover:border-[#e07b5a] sm:h-10 sm:w-10"
                style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              >
                <Bell size={16} strokeWidth={1.6} />
                {unreadCount > 0 && (
                  <span
                    className="tabular-nums absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold"
                    style={{
                      backgroundColor: '#e07b5a',
                      color: '#141311',
                    }}
                  >
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
                    transition={{ duration: 0.16 }}
                    role="region"
                    aria-label="Live member activity notifications"
                    className="fixed top-16 right-3 left-3 z-50 overflow-hidden rounded-[var(--radius-card)] border sm:absolute sm:top-12 sm:right-0 sm:left-auto sm:w-96"
                    style={{
                      backgroundColor: 'var(--bg)',
                      borderColor: 'var(--hairline)',
                      boxShadow: 'var(--shadow-soft)',
                    }}
                  >
                    <div
                      className="flex items-center justify-between border-b px-4 py-3"
                      style={{ borderColor: 'var(--hairline)' }}
                    >
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.12em]">
                          Live Activity
                        </p>
                        <p className="text-[11px]" style={{ color: 'var(--muted)' }}>
                          {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void syncNow()}
                          disabled={syncing}
                          title="Sync now with live database"
                          className="inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium hover:border-[#e07b5a] disabled:opacity-60"
                          style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                        >
                          <RefreshCw size={11} className={syncing ? 'animate-spin' : ''} />
                          Sync
                        </button>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={markAllNotificationsRead}
                            className="inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium hover:border-[#e07b5a]"
                            style={{ borderColor: 'var(--hairline)', color: '#e07b5a' }}
                          >
                            <CheckCheck size={12} /> Mark read
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y" style={{ borderColor: 'var(--hairline)' }}>
                      {notifications.length === 0 ? (
                        <div className="px-4 py-8 text-center text-xs" style={{ color: 'var(--muted)' }}>
                          No recent live member bookings or sign-ups yet. New member bookings will appear here automatically.
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => handleOpenNotification(n)}
                            className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                            style={{
                              backgroundColor: n.read
                                ? 'transparent'
                                : 'rgba(224, 123, 90, 0.08)',
                            }}
                          >
                            <span
                              className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                              style={{
                                backgroundColor: n.read ? 'var(--hairline)' : '#e07b5a',
                              }}
                              aria-hidden="true"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <p className="truncate text-xs font-semibold">{n.title}</p>
                                <span
                                  className="shrink-0 text-[10px]"
                                  style={{ color: 'var(--muted)' }}
                                >
                                  {formatRelativeTime(n.createdAt)}
                                </span>
                              </div>
                              <p
                                className="mt-0.5 text-xs leading-relaxed"
                                style={{ color: 'var(--muted)' }}
                              >
                                {n.message}
                              </p>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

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
            className="sticky top-20 space-y-1 rounded-[var(--radius-card)] border p-2.5"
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
