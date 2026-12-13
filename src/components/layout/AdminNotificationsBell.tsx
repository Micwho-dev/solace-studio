import { useAuth } from '../../lib/auth';
import { useAdminStore } from '../../lib/adminStoreContext';
import { NotificationBell } from '../ui/NotificationBell';

interface AdminNotificationsBellProps {
  showLabel?: boolean;
}

/**
 * Shared live activity notification button/popover for studio administrators.
 */
export function AdminNotificationsBell({ showLabel = false }: AdminNotificationsBellProps) {
  const { user, isAdmin } = useAuth();
  const {
    notifications,
    unreadCount,
    syncing,
    syncNow,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAdminStore();

  if (!user || !isAdmin) return null;

  return (
    <NotificationBell
      items={notifications}
      unreadCount={unreadCount}
      syncing={syncing}
      headerTitle="Live Activity"
      ariaLabel="Admin notifications"
      buttonLabel={showLabel ? 'Notifications' : undefined}
      emptyMessage="No recent live member bookings or sign-ups yet. New member bookings will appear here automatically."
      onSync={() => void syncNow()}
      onMarkRead={markNotificationRead}
      onMarkAllRead={markAllNotificationsRead}
    />
  );
}
