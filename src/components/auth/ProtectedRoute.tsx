import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../lib/auth';

const PREVIEW_KEY = 'solace.admin_member_preview';

export function isAdminMemberPreviewActive(search: string): boolean {
  const params = new URLSearchParams(search);
  if (params.get('preview') === 'member') return true;
  try {
    return window.sessionStorage.getItem(PREVIEW_KEY) === '1';
  } catch {
    return false;
  }
}

export function setAdminMemberPreview(active: boolean): void {
  try {
    if (active) window.sessionStorage.setItem(PREVIEW_KEY, '1');
    else window.sessionStorage.removeItem(PREVIEW_KEY);
  } catch {
    // ignore storage errors cleanly
  }
}

export function ProtectedRoute() {
  const { user, profile, loading, isAdmin } = useAuth();
  const location = useLocation();
  const isPreview = isAdmin && isAdminMemberPreviewActive(location.search);

  useEffect(() => {
    if (isAdmin && new URLSearchParams(location.search).get('preview') === 'member') {
      setAdminMemberPreview(true);
    }
  }, [isAdmin, location.search]);

  if (loading || (user && !profile)) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <div className="w-full max-w-md space-y-4">
          <div className="skeleton-shimmer h-8 w-40 rounded-full" />
          <div className="skeleton-shimmer h-32 w-full rounded-[var(--radius-card)]" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // Strictly block admin accounts from member routes unless in read-only "View as member" preview
  if (isAdmin && !isPreview) {
    return <Navigate to="/admin" replace />;
  }

  return <Outlet />;
}
