import type { VideoStatus } from '../types/video.ts';

interface LoadingAnimationProps {
  status: VideoStatus;
  progress: number;
}

/**
 * Animated loading display shown while the demo job transitions through
 * Waiting and Processing stages.
 */
export function LoadingAnimation({ status, progress }: LoadingAnimationProps) {
  const heading =
    status === 'Waiting'
      ? 'Waiting in demo queue'
      : 'Preparing sample video preview';

  return (
    <div
      className="flex flex-col items-center justify-center py-12 text-center"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="relative mb-6 flex h-20 w-20 items-center justify-center">
        <div className="animate-studio-spin absolute inset-0 rounded-full border-2 border-transparent border-t-blue-500 border-r-violet-500" />
        <div className="animate-studio-pulse h-11 w-11 rounded-full bg-gradient-to-br from-blue-500/80 to-violet-600/80" />
      </div>

      <h3 className="text-base font-semibold text-slate-50">{heading}</h3>
      <p className="mt-1.5 max-w-xs text-sm text-slate-400">
        Loading a sample MP4 preview in Demo Mode. No paid AI model is called in
        this prototype.
      </p>

      <div className="mt-6 w-full max-w-xs">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="studio-progress-fill h-full transition-all duration-300 ease-out"
            style={{ width: `${Math.min(100, Math.max(8, progress))}%` }}
          />
        </div>
        <p className="mt-2 font-mono text-xs text-slate-400 tabular-nums">
          {progress}% complete
        </p>
      </div>
    </div>
  );
}
