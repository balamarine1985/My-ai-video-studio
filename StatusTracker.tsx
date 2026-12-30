import { CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react';
import type { VideoStatus } from '../types/video.ts';

interface StatusTrackerProps {
  status: VideoStatus;
  progress: number;
}

const ORDERED_STEPS: VideoStatus[] = ['Waiting', 'Processing', 'Completed'];

function getStatusMeta(status: VideoStatus) {
  switch (status) {
    case 'Waiting':
      return {
        label: 'Waiting',
        colorClass: 'text-amber-300',
        Icon: Clock,
      };
    case 'Processing':
      return {
        label: 'Processing',
        colorClass: 'text-blue-300',
        Icon: Loader2,
      };
    case 'Completed':
      return {
        label: 'Completed',
        colorClass: 'text-emerald-300',
        Icon: CheckCircle2,
      };
    case 'Failed':
      return {
        label: 'Failed',
        colorClass: 'text-rose-300',
        Icon: XCircle,
      };
  }
}

/**
 * Displays the current job lifecycle (Waiting, Processing, Completed, Failed)
 * with both icons and explicit text labels for color-blind accessibility.
 */
export function StatusTracker({ status, progress }: StatusTrackerProps) {
  const { label, colorClass, Icon } = getStatusMeta(status);

  const getStepState = (step: VideoStatus, idx: number): 'done' | 'current' | 'idle' => {
    if (status === 'Failed') {
      return idx === 0 ? 'done' : 'idle';
    }
    const activeIndex = ORDERED_STEPS.indexOf(status);
    if (idx < activeIndex || status === 'Completed') return 'done';
    if (idx === activeIndex) return 'current';
    return 'idle';
  };

  return (
    <div className="space-y-3 border-b border-slate-400/12 pb-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-slate-100">Status</span>

        <span
          className={`inline-flex items-center gap-1.5 text-sm font-semibold ${colorClass}`}
          aria-live="polite"
        >
          <Icon
            className={`h-4 w-4 ${status === 'Processing' ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          {label}
          {(status === 'Waiting' || status === 'Processing') && (
            <span className="ml-1 font-mono text-xs font-normal text-slate-400 tabular-nums">
              {progress}%
            </span>
          )}
        </span>
      </div>

      <ol className="grid grid-cols-3 gap-2">
        {ORDERED_STEPS.map((step, idx) => {
          const state = getStepState(step, idx);
          return (
            <li key={step} className="space-y-1.5">
              <div
                className={`h-1 w-full rounded-full transition-colors duration-200 ${
                  state === 'done'
                    ? 'bg-emerald-400'
                    : state === 'current'
                      ? 'bg-blue-500'
                      : 'bg-slate-700/70'
                }`}
              />
              <span
                className={`block text-xs ${
                  state === 'idle'
                    ? 'text-slate-500'
                    : 'font-medium text-slate-200'
                }`}
              >
                {step}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
