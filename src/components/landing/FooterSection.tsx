import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { BrandLogo } from '../ui/BrandLogo';

export function FooterSection() {
  const { user, isAdmin } = useAuth();
  const primaryHref = user ? (isAdmin ? '/admin' : '/app') : '/signup';
  const primaryLabel = user ? 'Go to my dashboard' : 'Reserve a class';

  return (
    <footer className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Closing Editorial CTA */}
        <div
          className="theme-surface flex flex-col items-start justify-between gap-6 rounded-[var(--radius-card)] border p-8 sm:flex-row sm:items-center sm:p-12"
          style={{ boxShadow: 'var(--shadow-soft)' }}
        >
          <div className="max-w-lg">
            <p
              className="text-xs font-medium uppercase tracking-[0.18em]"
              style={{ color: 'var(--accent-ink)' }}
            >
              Begin Today
            </p>
            <h2
              className="font-editorial mt-2 font-normal"
              style={{ fontSize: 'var(--text-h2)' }}
            >
              Step onto the mat.
            </h2>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
              Reserve your first session in seconds, track your monthly class
              cadence, and move with intention.
            </p>
          </div>
          <Link
            to={primaryHref}
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-full px-7 text-sm font-medium transition-transform hover:scale-[1.02] active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--accent-strong)',
              color: 'var(--accent-on-strong)',
            }}
          >
            {primaryLabel}
            <ArrowRight size={16} strokeWidth={1.5} />
          </Link>
        </div>

        {/* Footer metadata */}
        <div
          className="mt-14 flex flex-col justify-between gap-6 border-t pt-8 text-xs sm:flex-row sm:items-center"
          style={{ borderColor: 'var(--hairline)', color: 'var(--muted)' }}
        >
          <div className="flex flex-wrap items-center gap-4">
            <BrandLogo size="sm" />
            <span>High Street South · Studio 4B, BGC</span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <span className="tabular-nums">Mon–Sun · 06:30 – 20:30</span>
            <span>© {new Date().getFullYear()} SOLACE Movement Studio</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
