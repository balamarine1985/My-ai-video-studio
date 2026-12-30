import { Download, Film, Info, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { VideoJob } from '../types/video.ts';
import { LoadingAnimation } from './LoadingAnimation.tsx';
import { StatusTracker } from './StatusTracker.tsx';

interface VideoPreviewPlayerProps {
  job: VideoJob | null;
  onDownload: (job: VideoJob) => void;
  onRetry: () => void;
  downloadNotice: string | null;
}

function getRatioContainerClass(ratio: VideoJob['aspectRatio']): string {
  switch (ratio) {
    case '9:16':
      return 'aspect-[9/16] max-w-[290px] mx-auto';
    case '1:1':
      return 'aspect-square max-w-[360px] mx-auto';
    case '16:9':
    default:
      return 'aspect-video w-full';
  }
}

/**
 * Adaptive preview workspace displaying live status, loading animation,
 * HTML5 video player (16:9, 9:16, or 1:1), clear Demo Mode notice, and Download MP4 button.
 */
export function VideoPreviewPlayer({
  job,
  onDownload,
  onRetry,
  downloadNotice,
}: VideoPreviewPlayerProps) {
  const [videoLoadError, setVideoLoadError] = useState(false);

  useEffect(() => {
    setVideoLoadError(false);
  }, [job?.id, job?.videoUrl]);

  if (!job) {
    return (
      <div className="flex min-h-[340px] flex-col items-center justify-center text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#171c30] text-slate-400">
          <Film className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="text-base font-semibold text-slate-100">
          Preview window is ready
        </h3>
        <p className="mt-1.5 max-w-xs text-sm text-slate-400">
          Enter a prompt in English or தமிழ், pick your aspect ratio and duration,
          then tap Generate Video to load a sample MP4 preview.
        </p>
      </div>
    );
  }

  const isGenerating = job.status === 'Waiting' || job.status === 'Processing';

  return (
    <div className="space-y-5">
      <StatusTracker status={job.status} progress={job.progress} />

      {isGenerating && (
        <LoadingAnimation status={job.status} progress={job.progress} />
      )}

      {job.status === 'Failed' && (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <h3 className="text-base font-semibold text-rose-200">
            Generation failed
          </h3>
          <p className="mt-1.5 max-w-sm text-sm text-slate-400">
            {job.errorMessage || 'Unable to prepare the video preview.'}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-rose-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try Again
          </button>
        </div>
      )}

      {job.status === 'Completed' && job.videoUrl && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span className="font-medium text-slate-200">
              {job.sampleLabel || 'Sample Preview'}
            </span>
            <span className="tabular-nums">
              {job.language === 'ta' ? 'தமிழ்' : 'English'} · {job.aspectRatio} ·{' '}
              {job.duration}s
            </span>
          </div>

          <div
            className={`relative overflow-hidden rounded-xl border border-slate-400/15 bg-black ${getRatioContainerClass(
              job.aspectRatio
            )}`}
          >
            {!videoLoadError ? (
              <video
                key={`${job.id}-${job.videoUrl}`}
                src={job.isDemo ? job.videoUrl : `/api/videos/${encodeURIComponent(job.id)}/media`}
                poster={job.posterUrl || undefined}
                controls
                playsInline
                preload="metadata"
                onError={() => setVideoLoadError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="relative flex h-full w-full flex-col items-center justify-center p-6 text-center">
                {job.posterUrl && (
                  <img
                    src={job.posterUrl}
                    alt={job.prompt}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 h-full w-full object-cover opacity-35"
                  />
                )}
                <div className="relative z-10 space-y-2">
                  <p className="text-sm font-semibold text-white">
                    Stream preview unavailable
                  </p>
                  <p className="text-xs text-slate-300">
                    Tap Download MP4 below to save the video directly.
                  </p>
                </div>
              </div>
            )}
          </div>

          <p className="text-sm leading-relaxed text-slate-200">
            {job.prompt}
          </p>

          <div className="flex items-start gap-2.5 border-t border-slate-400/12 pt-3.5 text-xs leading-relaxed text-slate-400">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-blue-400"
              aria-hidden="true"
            />
            <p>
              {job.isDemo
                ? 'Demo Mode preview: this is a sample stock MP4 clip, not a real AI-generated video.'
                : 'AI-generated video. Your prompt was processed by the configured video provider.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onDownload(job)}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-blue-400/40 bg-blue-500/15 px-5 py-3 text-sm font-semibold text-blue-100 transition-colors duration-150 hover:bg-blue-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download MP4
          </button>

          {downloadNotice && (
            <p
              role="status"
              className="text-center text-xs font-medium text-emerald-300"
            >
              {downloadNotice}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
