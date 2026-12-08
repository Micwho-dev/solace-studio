import { useEffect, useRef } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../lib/auth';
import { useToast } from '../../lib/toast';

export function AdminRoute() {
  const { user, profile, loading, isAdmin } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const notifiedRef = useRef(false);

  useEffect(() => {
    if (!loading && user && profile && !isAdmin && !notifiedRef.current) {
      notifiedRef.current = true;
      showToast(
        'Studio staff access only — redirected to your member dashboard.',
        'info'
      );
    }
  }, [loading, user, profile, isAdmin, showToast]);

  if (loading || (user && !profile)) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <div className="w-full max-w-md space-y-4">
          <div className="skeleton-shimmer h-8 w-44 rounded-full" />
          <div className="skeleton-shimmer h-32 w-full rounded-[var(--radius-card)]" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (!isAdmin) {
    return <Navigate to="/app" replace />;
  }

  return <Outlet />;
}
