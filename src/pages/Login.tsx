import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useToast } from '../lib/toast';
import { getRedirectAfterLogin, setRedirectAfterLogin } from '../lib/bodyTypeMatching';
import { STUDIO_IMAGES } from '../lib/images';
import { BrandLogo } from '../components/ui/BrandLogo';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import {
  AuthDivider,
  GoogleAuthButton,
} from '../components/auth/GoogleAuthButton';

export function LoginPage() {
  const { signIn, signInWithGoogle, isLoggedIn, profile, loading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const redirectQuery = searchParams.get('redirect');
  const from =
    (redirectQuery && redirectQuery.startsWith('/') ? redirectQuery : null) ??
    (location.state as { from?: string } | null)?.from ??
    getRedirectAfterLogin();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const oauthErr =
      searchParams.get('error_description') ||
      searchParams.get('error') ||
      hashParams.get('error_description') ||
      hashParams.get('error');
    if (oauthErr) {
      setError(oauthErr.replace(/\+/g, ' '));
    }
  }, [searchParams]);

  useEffect(() => {
    if (redirectQuery && redirectQuery.startsWith('/')) {
      setRedirectAfterLogin(redirectQuery);
    }
  }, [redirectQuery]);

  useEffect(() => {
    if (!loading && isLoggedIn && profile) {
      if (from && from !== '/login' && from !== '/signup') {
        navigate(from, { replace: true });
      } else {
        navigate(profile.role === 'admin' ? '/admin' : '/app', { replace: true });
      }
    }
  }, [loading, isLoggedIn, profile, from, navigate]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please enter your email address and password.');
      return;
    }

    setSubmitting(true);
    const result = await signIn(email, password);
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      showToast(result.error, 'error');
      return;
    }

    showToast('Welcome back to SOLACE.', 'success');
    if (from && from !== '/login' && from !== '/signup') {
      navigate(from, { replace: true });
    } else {
      navigate(result.role === 'admin' ? '/admin' : '/app', { replace: true });
    }
  }

  function fillDemo(demoEmail: string, demoPassword: string) {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
  }

  async function handleGoogleSignIn() {
    setError(null);
    if (from && from !== '/login' && from !== '/signup') {
      setRedirectAfterLogin(from);
    }
    setGoogleLoading(true);
    const result = await signInWithGoogle();
    if (result.error) {
      setGoogleLoading(false);
      setError(result.error);
      showToast(result.error, 'error');
    }
  }

  return (
    <motion.main
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="solace-ambient-mesh editorial-grain flex min-h-screen flex-col justify-between px-5 py-6 sm:px-8"
    >
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium transition-opacity hover:opacity-80"
          style={{ color: 'var(--muted)' }}
        >
          <ArrowLeft size={16} strokeWidth={1.5} />
          Back to studio
        </Link>
        <ThemeToggle />
      </div>

      <section className="mx-auto my-8 grid w-full max-w-5xl overflow-hidden rounded-[var(--radius-card)] border lg:grid-cols-12" style={{ borderColor: 'var(--hairline)', boxShadow: 'var(--shadow-soft)' }}>
        {/* Left Gradient Editorial Visual Panel (desktop) */}
        <div
          className="relative hidden flex-col justify-between overflow-hidden p-9 lg:col-span-5 lg:flex"
          style={{
            background:
              'linear-gradient(155deg, rgba(196, 98, 63, 0.9) 0%, #1D1B18 78%)',
            color: '#F2EEE7',
          }}
        >
          <img
            src={STUDIO_IMAGES.hero.src}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-luminosity"
          />
          <div className="relative z-10">
            <span className="inline-block rounded-full border border-white/25 px-3 py-1 text-[11px] uppercase tracking-[0.16em]">
              SOLACE Studio
            </span>
            <h2 className="font-editorial mt-5 text-3xl font-normal leading-tight">
              Turn your pain into strength.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              Muscle Building, Yoga, and Calisthenics sessions capped for real
              coach attention.
            </p>
          </div>
          <div className="relative z-10 space-y-2 border-t border-white/20 pt-5 text-xs text-white/80">
            <p>· Live 14-day studio timetable</p>
            <p>· Instant booking &amp; fair 2-hour cutoff</p>
            <p>· Pick your exercise track inside Plans</p>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div
          className="theme-surface p-7 sm:p-9 lg:col-span-7"
        >
          <div className="mb-6 flex flex-col items-start gap-4">
            <Link to="/" aria-label="SOLACE home">
              <BrandLogo size="md" />
            </Link>
            <div>
              <h1 className="font-editorial text-3xl font-normal tracking-tight">
                Sign in
              </h1>
              <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>
                Access your weekly timetable, bookings, and studio plan.
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border px-4 py-3 text-sm"
              style={{
                backgroundColor: 'var(--danger-soft)',
                borderColor: 'var(--danger)',
                color: 'var(--danger)',
              }}
            >
              {error}
            </div>
          )}

          <GoogleAuthButton
            label="Continue with Google"
            loading={googleLoading}
            disabled={submitting}
            onClick={handleGoogleSignIn}
          />

          <AuthDivider />

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em]"
                style={{ color: 'var(--muted)' }}
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="member@solace.studio"
                className="min-h-[44px] w-full rounded-xl border px-3.5 text-sm transition-colors"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--hairline)',
                  color: 'var(--ink)',
                }}
                required
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em]"
                style={{ color: 'var(--muted)' }}
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="min-h-[44px] w-full rounded-xl border px-3.5 text-sm transition-colors"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--hairline)',
                  color: 'var(--ink)',
                }}
                required
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-medium transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60"
              style={{
                backgroundColor: 'var(--accent-strong)',
                color: 'var(--accent-on-strong)',
              }}
            >
              {submitting && <Loader2 size={16} className="animate-spin" />}
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          {/* Mock Demo Accounts Quick Fill */}
          <div
            className="mt-6 rounded-xl border p-3.5 text-xs"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--hairline)',
              color: 'var(--muted)',
            }}
          >
            <p className="font-medium" style={{ color: 'var(--ink)' }}>
              Demo accounts (mock data)
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  fillDemo('member@solace.studio', 'SolaceMember2026!')
                }
                className="min-h-[36px] rounded-full border px-3 py-1 text-xs font-medium transition-colors hover:border-[var(--accent)]"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--hairline)',
                  color: 'var(--ink)',
                }}
              >
                Fill Member
              </button>
              <button
                type="button"
                onClick={() =>
                  fillDemo('admin@solace.studio', 'SolaceAdmin2026!')
                }
                className="min-h-[36px] rounded-full border px-3 py-1 text-xs font-medium transition-colors hover:border-[var(--accent)]"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--hairline)',
                  color: 'var(--ink)',
                }}
              >
                Fill Admin
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-sm" style={{ color: 'var(--muted)' }}>
            New to the studio?{' '}
            <Link
              to={from ? `/signup?redirect=${encodeURIComponent(from)}` : '/signup'}
              className="editorial-link font-medium"
              style={{ color: 'var(--accent-ink)' }}
            >
              Create an account
            </Link>
          </p>
        </div>
      </section>

      <footer className="text-center text-xs" style={{ color: 'var(--muted)' }}>
        SOLACE Movement Studio · Turn Your Pain Into Strength
      </footer>
    </motion.main>
  );
}
