import { AlertCircle, RotateCcw, X } from 'lucide-react';

interface ErrorBannerProps {
  message: string | null;
  onDismiss: () => void;
  onRetry?: () => void;
}

/**
 * Accessible error alert displaying clear messages with optional retry action.
 */
export function ErrorBanner({ message, onDismiss, onRetry }: ErrorBannerProps) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle
          className="mt-0.5 h-5 w-5 shrink-0 text-rose-400"
          aria-hidden="true"
        />
        <p className="text-sm leading-relaxed text-rose-100">{message}</p>
      </div>

      <div className="flex shrink-0 items-center gap-2 self-end sm:self-auto">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-rose-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error message"
          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-rose-400/25 bg-rose-500/10 text-rose-200 transition-colors duration-150 hover:bg-rose-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
