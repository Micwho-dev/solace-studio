import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Bell, CheckCheck, RefreshCw } from 'lucide-react';

export interface NotificationBellItem {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  linkTo: string;
}

export function formatRelativeNotificationTime(iso: string): string {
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

interface NotificationBellProps {
  items: NotificationBellItem[];
  unreadCount: number;
  syncing?: boolean;
  emptyMessage: string;
  headerTitle?: string;
  ariaLabel?: string;
  buttonLabel?: string;
  onSync?: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
}

export function NotificationBell({
  items,
  unreadCount,
  syncing = false,
  emptyMessage,
  headerTitle = 'Notifications',
  ariaLabel = 'Notifications',
  buttonLabel,
  onSync,
  onMarkRead,
  onMarkAllRead,
}: NotificationBellProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  function handleSelectItem(item: NotificationBellItem) {
    onMarkRead(item.id);
    setOpen(false);
    navigate(item.linkTo);
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={unreadCount > 0 ? `${ariaLabel} (${unreadCount} unread)` : ariaLabel}
        aria-expanded={open}
        title={ariaLabel}
        className={`relative inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full border text-xs font-medium transition-all duration-200 hover:border-[#e5534b] sm:h-10 ${
          buttonLabel ? 'w-9 sm:w-auto sm:gap-2 sm:px-3.5' : 'w-9 sm:w-10'
        }`}
        style={{
          borderColor: unreadCount > 0 ? 'rgba(229, 83, 75, 0.58)' : 'var(--hairline)',
          boxShadow: unreadCount > 0 ? '0 0 18px rgba(229, 83, 75, 0.18)' : undefined,
          color: 'var(--ink)',
        }}
      >
        <span className="relative inline-flex shrink-0 items-center justify-center">
          <Bell size={16} strokeWidth={1.6} style={unreadCount > 0 ? { color: '#e07b5a' } : undefined} />
          {unreadCount > 0 && buttonLabel && (
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 hidden h-2 w-2 sm:flex"
            >
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#e5534b] opacity-80 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#e5534b] ring-1 ring-[var(--bg)]" />
            </span>
          )}
        </span>
        {buttonLabel && <span className="hidden sm:inline">{buttonLabel}</span>}
        {unreadCount > 0 && (
          <span
            className={`tabular-nums flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold ${
              buttonLabel
                ? 'absolute -top-1 -right-1 sm:relative sm:top-auto sm:right-auto sm:ml-0.5 sm:h-5 sm:min-w-[20px] sm:px-1.5 sm:text-[11px]'
                : 'absolute -top-1 -right-1'
            }`}
            style={{
              backgroundColor: '#e5534b',
              color: '#ffffff',
              boxShadow: '0 0 10px rgba(229, 83, 75, 0.5)',
            }}
          >
            <span
              aria-hidden="true"
              className={`absolute inset-0 animate-ping rounded-full bg-[#e5534b] opacity-65 motion-reduce:animate-none ${
                buttonLabel ? 'sm:hidden' : ''
              }`}
            />
            <span className="relative">{unreadCount > 9 ? '9+' : unreadCount}</span>
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
            transition={{ duration: 0.16 }}
            role="region"
            aria-label={headerTitle}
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
                  {headerTitle}
                </p>
                <p className="text-[11px]" style={{ color: 'var(--muted)' }}>
                  {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {onSync && (
                  <button
                    type="button"
                    onClick={onSync}
                    disabled={syncing}
                    title="Refresh notifications"
                    className="inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium hover:border-[#e07b5a] disabled:opacity-60"
                    style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                  >
                    <RefreshCw size={11} className={syncing ? 'animate-spin' : ''} />
                    Sync
                  </button>
                )}
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium hover:border-[#e07b5a]"
                    style={{ borderColor: 'var(--hairline)', color: '#e07b5a' }}
                  >
                    <CheckCheck size={12} /> Mark read
                  </button>
                )}
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto divide-y" style={{ borderColor: 'var(--hairline)' }}>
              {items.length === 0 ? (
                <div className="px-4 py-8 text-center text-xs" style={{ color: 'var(--muted)' }}>
                  {emptyMessage}
                </div>
              ) : (
                items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectItem(item)}
                    className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                    style={{
                      backgroundColor: item.read
                        ? 'transparent'
                        : 'rgba(224, 123, 90, 0.08)',
                    }}
                  >
                    <span
                      className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                      style={{
                        backgroundColor: item.read ? 'var(--hairline)' : '#e5534b',
                        boxShadow: item.read ? undefined : '0 0 8px rgba(229, 83, 75, 0.55)',
                      }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold">{item.title}</p>
                        <span className="shrink-0 text-[10px]" style={{ color: 'var(--muted)' }}>
                          {formatRelativeNotificationTime(item.createdAt)}
                        </span>
                      </div>
                      <p
                        className="mt-0.5 text-xs leading-relaxed"
                        style={{ color: 'var(--muted)' }}
                      >
                        {item.message}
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
  );
}
