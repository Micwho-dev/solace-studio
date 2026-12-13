import { motion, useReducedMotion } from 'motion/react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../lib/theme';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const reduced = useReducedMotion();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Light mode' : 'Dark mode'}
      className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors hover:border-[var(--accent)] sm:h-10 sm:w-10"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--hairline)',
        color: 'var(--ink)',
      }}
    >
      <motion.span
        key={theme}
        initial={reduced ? { opacity: 0 } : { opacity: 0, rotate: -35, scale: 0.75 }}
        animate={reduced ? { opacity: 1 } : { opacity: 1, rotate: 0, scale: 1 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="inline-flex items-center justify-center"
      >
        {isDark ? (
          <Sun size={18} strokeWidth={1.5} />
        ) : (
          <Moon size={18} strokeWidth={1.5} />
        )}
      </motion.span>
    </button>
  );
}
