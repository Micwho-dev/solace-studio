import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, Loader2 } from 'lucide-react';

interface BookingActionButtonProps {
  isBooked: boolean;
  isFull: boolean;
  isPast: boolean;
  isCancelledSchedule: boolean;
  outsideHoursReason?: string | null;
  cancelCutoffLabel?: string;
  inCancelCutoff: boolean;
  planDisabledReason: string | null;
  pending: boolean;
  justReserved: boolean;
  onBook: () => void;
  onCancel: () => void;
}

export function BookingActionButton({
  isBooked,
  isFull,
  isPast,
  isCancelledSchedule,
  outsideHoursReason = null,
  cancelCutoffLabel = '2 hours before class',
  inCancelCutoff,
  planDisabledReason,
  pending,
  justReserved,
  onBook,
  onCancel,
}: BookingActionButtonProps) {
  const reduced = useReducedMotion();

  if (isBooked) {
    const cancelDisabled = pending || isPast || inCancelCutoff;
    const cancelTitle = inCancelCutoff
      ? 'Cancellations close 2 hours before class'
      : isPast
        ? 'Class has already started'
        : 'Cancel this reservation';

    return (
      <div className="flex flex-col items-start gap-1 sm:items-end">
        <div className="flex items-center gap-2">
          <motion.span
            layout={!reduced}
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--success-soft)',
              color: 'var(--success)',
            }}
          >
            <motion.span
              initial={justReserved && !reduced ? { scale: 0 } : false}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 360, damping: 22 }}
            >
              <Check size={14} strokeWidth={2} />
            </motion.span>
            Reserved
          </motion.span>

          <button
            type="button"
            onClick={onCancel}
            disabled={cancelDisabled}
            title={cancelTitle}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors hover:border-[var(--danger)] hover:text-[var(--danger)] disabled:cursor-not-allowed disabled:opacity-50"
            style={{ borderColor: 'var(--hairline)', color: 'var(--muted)' }}
          >
            {pending && <Loader2 size={14} className="animate-spin" />}
            Cancel
          </button>
        </div>
        {inCancelCutoff && !isPast && (
          <span className="text-[11px]" style={{ color: 'var(--warning)' }}>
            Cancellation cutoff passed ({cancelCutoffLabel})
          </span>
        )}
      </div>
    );
  }

  const bookDisabledReason = isCancelledSchedule
    ? outsideHoursReason || 'Session cancelled'
    : isPast
      ? 'Session has passed'
      : isFull
        ? 'Class is full'
        : planDisabledReason;

  const isDisabled = pending || Boolean(bookDisabledReason);

  return (
    <div className="flex flex-col items-start gap-1 sm:items-end">
      <button
        type="button"
        onClick={onBook}
        disabled={isDisabled}
        title={bookDisabledReason ?? 'Reserve your spot'}
        className="inline-flex min-h-[44px] min-w-[104px] items-center justify-center gap-2 rounded-full px-5 text-xs font-medium transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:scale-100"
        style={{
          backgroundColor: isDisabled
            ? 'var(--surface-elevated)'
            : 'var(--accent-strong)',
          color: isDisabled ? 'var(--muted)' : 'var(--accent-on-strong)',
          border: isDisabled ? '1px solid var(--hairline)' : 'none',
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          {pending ? (
            <motion.span
              key="spinner"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="inline-flex items-center gap-1.5"
            >
              <Loader2 size={14} className="animate-spin" />
              Booking…
            </motion.span>
          ) : (
            <motion.span
              key="label"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {isFull ? 'Full' : 'Book'}
            </motion.span>
          )}
        </AnimatePresence>
      </button>
      {bookDisabledReason && !isFull && (
        <span
          className="max-w-[240px] text-left text-[11px] leading-tight sm:text-right"
          style={{ color: 'var(--muted)' }}
        >
          {bookDisabledReason}
        </span>
      )}
    </div>
  );
}
