import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  destructive = true,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const reduced = useReducedMotion();

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          aria-describedby="confirm-dialog-desc"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.05 : 0.16 }}
            onClick={onCancel}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            aria-hidden="true"
          />
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: reduced ? 0.05 : 0.18 }}
            className="theme-surface relative z-10 w-full max-w-md rounded-[var(--radius-card)] border p-6"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--hairline)',
              boxShadow: 'var(--shadow-soft)',
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: destructive
                      ? 'var(--danger-soft)'
                      : 'rgba(224, 123, 90, 0.16)',
                    color: destructive ? 'var(--danger)' : '#e07b5a',
                  }}
                >
                  <AlertTriangle size={18} strokeWidth={1.7} />
                </span>
                <div>
                  <h2 id="confirm-dialog-title" className="font-editorial text-xl font-normal">
                    {title}
                  </h2>
                  <p
                    id="confirm-dialog-desc"
                    className="mt-1.5 text-sm leading-relaxed"
                    style={{ color: 'var(--muted)' }}
                  >
                    {description}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCancel}
                aria-label="Close confirmation dialog"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border"
                style={{ borderColor: 'var(--hairline)', color: 'var(--muted)' }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={onCancel}
                className="inline-flex min-h-[42px] items-center rounded-full border px-4 text-xs font-medium"
                style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              >
                Keep as is
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="inline-flex min-h-[42px] items-center rounded-full px-5 text-xs font-medium"
                style={{
                  backgroundColor: destructive ? 'var(--danger)' : 'var(--accent-strong)',
                  color: '#ffffff',
                }}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
