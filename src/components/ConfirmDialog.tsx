import React, { useEffect } from 'react';
import { MaterialIcon } from './MaterialIcon';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  infoOnly?: boolean;
  onConfirm?: () => void;
  onClose: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  infoOnly = false,
  onConfirm,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-surface-card rounded-lg border border-outline shadow-xl p-5 flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="dialog-title" className="font-headline text-headline-sm text-on-surface">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex items-center justify-center w-9 h-9 -mr-1 -mt-1 rounded-md text-on-surface-muted hover:bg-surface-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <MaterialIcon name="close" className="text-[20px]" />
          </button>
        </div>

        <p className="font-body text-body-md text-on-surface-muted whitespace-pre-line leading-relaxed">
          {description}
        </p>

        <div className="flex items-center justify-end gap-2 pt-1">
          {!infoOnly && (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-md font-label text-label-lg text-on-surface-muted hover:bg-surface-muted transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {cancelLabel}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (onConfirm) onConfirm();
              onClose();
            }}
            className={`px-4 py-2.5 rounded-md font-label text-label-lg transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              danger
                ? 'bg-danger text-on-danger'
                : 'bg-primary text-on-primary'
            }`}
          >
            {infoOnly ? 'Close' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
