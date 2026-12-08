import { Loader2 } from 'lucide-react';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} title={title} onClose={onCancel}>
      <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
        {message}
      </p>
      <div className="mt-6 flex flex-wrap justify-end gap-2.5">
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="min-h-[44px] rounded-full border px-5 text-sm font-medium transition-colors hover:border-[var(--accent)]"
          style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-sm font-medium text-white transition-opacity disabled:opacity-60"
          style={{ backgroundColor: 'var(--danger)' }}
        >
          {busy && <Loader2 size={15} className="animate-spin" />}
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
