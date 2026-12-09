import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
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

export function SignupPage() {
  const { signUp, signInWithGoogle } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectQuery = searchParams.get('redirect');
  const redirectTarget =
    (redirectQuery && redirectQuery.startsWith('/') ? redirectQuery : null) ??
    getRedirectAfterLogin();

  useEffect(() => {
    if (redirectQuery && redirectQuery.startsWith('/')) {
      setRedirectAfterLogin(redirectQuery);
    }
  }, [redirectQuery]);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmMessage, setConfirmMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleGoogleSignIn() {
    setError(null);
    setConfirmMessage(null);
    if (redirectTarget && redirectTarget !== '/login' && redirectTarget !== '/signup') {
      setRedirectAfterLogin(redirectTarget);
    }
    setGoogleLoading(true);
    const result = await signInWithGoogle();
    if (result.error) {
      setGoogleLoading(false);
      setError(result.error);
      showToast(result.error, 'error');
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setConfirmMessage(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setSubmitting(true);
    const result = await signUp(fullName, email, password);
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      showToast(result.error, 'error');
      return;
    }

    if (result.requiresEmailConfirm) {
      setConfirmMessage(
        'Account created. Please check your inbox to confirm your email, then sign in.'
      );
      showToast('Account created — check your email to confirm.', 'info');
      return;
    }

    showToast('Welcome to SOLACE. Personalize your training or pick a plan.', 'success');
    navigate(redirectTarget ?? '/app/plans', { replace: true });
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

      <section
        className="mx-auto my-8 grid w-full max-w-5xl overflow-hidden rounded-[var(--radius-card)] border lg:grid-cols-12"
        style={{ borderColor: 'var(--hairline)', boxShadow: 'var(--shadow-soft)' }}
      >
        <div
          className="relative hidden flex-col justify-between overflow-hidden p-9 lg:col-span-5 lg:flex"
          style={{
            background:
              'linear-gradient(155deg, rgba(196, 98, 63, 0.92) 0%, #1D1B18 80%)',
            color: '#F2EEE7',
          }}
        >
          <img
            src={STUDIO_IMAGES.studio.src}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-luminosity"
          />
          <div className="relative z-10">
            <span className="inline-block rounded-full border border-white/25 px-3 py-1 text-[11px] uppercase tracking-[0.16em]">
              Membership
            </span>
            <h2 className="font-editorial mt-5 text-3xl font-normal leading-tight">
              Train with clarity.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              After signing up, select a membership plan and click your preferred
              exercise box — Muscle Building, Yoga, or Calisthenics.
            </p>
          </div>
          <div className="relative z-10 space-y-2 border-t border-white/20 pt-5 text-xs text-white/80">
            <p>01 · Pick your monthly cadence</p>
            <p>02 · Select your discipline track</p>
            <p>03 · Reserve sessions in one tap</p>
          </div>
        </div>

        <div className="theme-surface p-7 sm:p-9 lg:col-span-7">
          <div className="mb-6 flex flex-col items-start gap-4">
            <Link to="/" aria-label="SOLACE home">
              <BrandLogo size="md" />
            </Link>
            <div>
              <h1 className="font-editorial text-3xl font-normal tracking-tight">
                Begin your practice
              </h1>
              <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>
                Create a member profile to reserve classes and choose a studio plan.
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

          {confirmMessage && (
            <div
              role="status"
              className="mb-5 rounded-xl border px-4 py-3 text-sm"
              style={{
                backgroundColor: 'var(--success-soft)',
                borderColor: 'var(--success)',
                color: 'var(--success)',
              }}
            >
              {confirmMessage}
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
                htmlFor="signup-name"
                className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em]"
                style={{ color: 'var(--muted)' }}
              >
                Full name
              </label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Marco Reyes"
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
                htmlFor="signup-email"
                className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em]"
                style={{ color: 'var(--muted)' }}
              >
                Email
              </label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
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
                htmlFor="signup-password"
                className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em]"
                style={{ color: 'var(--muted)' }}
              >
                Password
              </label>
              <input
                id="signup-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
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
              {submitting ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm" style={{ color: 'var(--muted)' }}>
            Already a member?{' '}
            <Link
              to={
                redirectTarget
                  ? `/login?redirect=${encodeURIComponent(redirectTarget)}`
                  : '/login'
              }
              className="editorial-link font-medium"
              style={{ color: 'var(--accent-ink)' }}
            >
              Sign in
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
