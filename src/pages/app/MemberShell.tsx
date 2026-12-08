import { Link, useNavigate } from 'react-router-dom';
import { LogOut, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { BrandLogo } from '../../components/ui/BrandLogo';
import { ThemeToggle } from '../../components/ui/ThemeToggle';

export function MemberShellPage() {
  const { profile, user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate('/', { replace: true });
  }

  return (
    <div className="min-h-screen px-5 py-6 sm:px-8">
      <header
        className="mx-auto flex max-w-5xl items-center justify-between border-b pb-4"
        style={{ borderColor: 'var(--hairline)' }}
      >
        <Link to="/" aria-label="SOLACE home">
          <BrandLogo size="sm" />
        </Link>
        <div className="flex items-center gap-3">
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex min-h-[40px] items-center rounded-full border px-4 text-xs font-medium"
              style={{ borderColor: 'var(--hairline)' }}
            >
              Admin console
            </Link>
          )}
          <ThemeToggle />
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 text-xs font-medium"
            style={{ borderColor: 'var(--hairline)' }}
          >
            <LogOut size={14} strokeWidth={1.5} />
            Log out
          </button>
        </div>
      </header>

      <main className="mx-auto mt-10 max-w-3xl">
        <div
          className="theme-surface rounded-[var(--radius-card)] border p-8"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <p
            className="text-xs font-medium uppercase tracking-[0.18em]"
            style={{ color: 'var(--accent-ink)' }}
          >
            Member Area · Phase B Guard Ready
          </p>
          <h1 className="font-editorial mt-2 text-3xl font-normal">
            Welcome, {profile?.full_name ?? user?.email}
          </h1>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
            Signed in as <span className="font-medium">{profile?.role ?? 'user'}</span>.
            Your full member dashboard, weekly timetable, booking/cancellation
            flows, plan chooser, and profile editor are built next in Phase C.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border px-5 text-sm font-medium"
              style={{ borderColor: 'var(--hairline)' }}
            >
              <ArrowLeft size={15} strokeWidth={1.5} />
              Return to landing page
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
