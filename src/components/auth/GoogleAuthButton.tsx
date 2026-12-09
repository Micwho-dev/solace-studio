import { Loader2 } from 'lucide-react';

interface GoogleAuthButtonProps {
  label?: string;
  loading?: boolean;
  disabled?: boolean;
  onClick: () => void;
}

/**
 * Shared Google OAuth button used on Login and Signup screens.
 */
export function GoogleAuthButton({
  label = 'Continue with Google',
  loading = false,
  disabled = false,
  onClick,
}: GoogleAuthButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className="inline-flex min-h-[46px] w-full items-center justify-center gap-3 rounded-full border px-5 text-sm font-medium transition-colors hover:border-[var(--accent)] disabled:opacity-60"
      style={{
        backgroundColor: 'var(--bg)',
        borderColor: 'var(--hairline)',
        color: 'var(--ink)',
      }}
    >
      {loading ? (
        <Loader2 size={18} className="animate-spin" aria-hidden="true" />
      ) : (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3.02h3.88c2.27-2.09 3.54-5.17 3.54-8.89Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.88-3.02c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.26v3.11A12 12 0 0 0 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.27 14.26A7.22 7.22 0 0 1 4.89 12c0-.79.14-1.55.38-2.26V6.63H1.26A12 12 0 0 0 0 12c0 1.94.46 3.77 1.26 5.37l4.01-3.11Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.78c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.26 6.63l4.01 3.11C6.22 6.89 8.87 4.78 12 4.78Z"
          />
        </svg>
      )}
      <span>{loading ? 'Connecting to Google…' : label}</span>
    </button>
  );
}

/**
 * Shared hairline divider between OAuth and email/password forms.
 */
export function AuthDivider({ label = 'or with email' }: { label?: string }) {
  return (
    <div className="my-5 flex items-center gap-3" aria-hidden="true">
      <div className="h-px flex-1" style={{ backgroundColor: 'var(--hairline)' }} />
      <span
        className="text-[11px] font-medium uppercase tracking-[0.14em]"
        style={{ color: 'var(--muted)' }}
      >
        {label}
      </span>
      <div className="h-px flex-1" style={{ backgroundColor: 'var(--hairline)' }} />
    </div>
  );
}
