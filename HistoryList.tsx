import { Download, Film, Play, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { VideoJob } from '../types/video.ts';

type HistoryFilter = 'all' | 'ta' | 'en' | 'Failed';

interface HistoryListProps {
  history: VideoJob[];
  filter: HistoryFilter;
  isLoading: boolean;
  onChangeFilter: (filter: HistoryFilter) => void;
  onOpen: (job: VideoJob) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onDownload: (job: VideoJob) => void;
  onGoToStudio: () => void;
}

const FILTER_TABS: Array<{ value: HistoryFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'ta', label: 'தமிழ்' },
  { value: 'en', label: 'English' },
  { value: 'Failed', label: 'Failed' },
];

function statusTextClass(status: VideoJob['status']): string {
  switch (status) {
    case 'Completed':
      return 'text-emerald-300';
    case 'Processing':
      return 'text-blue-300';
    case 'Waiting':
      return 'text-amber-300';
    case 'Failed':
      return 'text-rose-300';
  }
}

/**
 * My Videos history page with language/status filtering, thumbnails,
 * unboxed typographic metadata, preview launch, MP4 download, and deletion.
 */
export function HistoryList({
  history,
  filter,
  isLoading,
  onChangeFilter,
  onOpen,
  onDelete,
  onClearAll,
  onDownload,
  onGoToStudio,
}: HistoryListProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  const filteredHistory = history.filter((item) => {
    if (filter === 'all') return true;
    if (filter === 'Failed') return item.status === 'Failed';
    return item.language === filter;
  });

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">
            My Videos
          </h1>
          <p className="mt-1 text-sm text-slate-400 tabular-nums">
            {history.length} saved demo {history.length === 1 ? 'preview' : 'previews'}
          </p>
        </div>

        {history.length > 0 && (
          <div className="flex items-center gap-2">
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-200 transition-colors duration-150 hover:bg-rose-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear History
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-rose-200">Delete all?</span>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmClear(false);
                    onClearAll();
                  }}
                  className="min-h-[38px] rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
                >
                  Yes, delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[38px] rounded-lg border border-slate-400/20 bg-[#171c30] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-[#1e2642]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Interactive segmented filter bar */}
      <div
        role="tablist"
        aria-label="Filter video history"
        className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-400/15 bg-[#101423] p-1"
      >
        {FILTER_TABS.map((tab) => {
          const active = filter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeFilter(tab.value)}
              className={`min-h-[36px] whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-500 ${
                active
                  ? 'bg-[#1e2642] text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((skeleton) => (
            <div
              key={skeleton}
              className="h-64 animate-pulse rounded-2xl border border-slate-400/10 bg-[#101423]"
            />
          ))}
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-400/15 bg-[#101423] px-6 py-16 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#171c30] text-slate-400">
            <Film className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="text-base font-semibold text-slate-100">
            {history.length === 0
              ? 'No videos in your history yet'
              : 'No videos match this filter'}
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-slate-400">
            {history.length === 0
              ? 'Create a demo preview using an English or தமிழ் prompt from the Studio.'
              : 'Try switching filters or create a new demo video preview.'}
          </p>
          <button
            type="button"
            onClick={history.length === 0 ? onGoToStudio : () => onChangeFilter('all')}
            className="studio-gradient-btn mt-6 inline-flex min-h-[44px] items-center rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-transform active:scale-[0.99]"
          >
            {history.length === 0 ? 'Open Studio' : 'Show All Videos'}
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredHistory.map((item) => (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-400/15 bg-[#101423]"
            >
              {/* Preview Poster Frame */}
              <button
                type="button"
                onClick={() => onOpen(item)}
                className="group relative aspect-video w-full overflow-hidden bg-[#080a12] text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-500"
              >
                {item.posterUrl ? (
                  <img
                    src={item.posterUrl}
                    alt={item.prompt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-950/60 to-violet-950/60">
                    <Film className="h-8 w-8 text-slate-500" aria-hidden="true" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between text-xs text-slate-100">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    Preview
                  </span>
                  <span className="font-mono tabular-nums text-slate-200">
                    {item.aspectRatio} · {item.duration}s
                  </span>
                </div>
              </button>

              {/* Card Body with clean unboxed metadata */}
              <div className="flex flex-1 flex-col p-4">
                <p className="text-xs text-slate-400">
                  <span className={`font-semibold ${statusTextClass(item.status)}`}>
                    {item.status}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>{item.language === 'ta' ? 'தமிழ்' : 'English'}</span>
                  <span aria-hidden="true"> · </span>
                  <span>Demo Sample</span>
                </p>

                <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-100">
                  {item.prompt}
                </p>

                <p className="mt-2 text-xs text-slate-500 tabular-nums">
                  {new Date(item.createdAt).toLocaleString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>

                <div className="mt-4 flex items-center gap-2 border-t border-slate-400/12 pt-3">
                  <button
                    type="button"
                    onClick={() => onOpen(item)}
                    className="min-h-[40px] flex-1 whitespace-nowrap rounded-lg border border-slate-400/20 bg-[#171c30] px-3 py-2 text-xs font-semibold text-slate-100 transition-colors duration-150 hover:bg-[#1e2642] focus-visible:outline-2 focus-visible:outline-blue-500"
                  >
                    Open
                  </button>

                  {item.status === 'Completed' && item.videoUrl && (
                    <button
                      type="button"
                      onClick={() => onDownload(item)}
                      aria-label="Download MP4"
                      className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-blue-400/35 bg-blue-500/15 text-blue-200 transition-colors duration-150 hover:bg-blue-500/25 focus-visible:outline-2 focus-visible:outline-blue-400"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    aria-label="Delete video from history"
                    className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-rose-500/25 bg-rose-500/10 text-rose-300 transition-colors duration-150 hover:bg-rose-500/20 focus-visible:outline-2 focus-visible:outline-rose-400"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
