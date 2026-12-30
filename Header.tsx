import { Plus } from 'lucide-react';
import type { AppTab } from '../types/video.ts';

interface HeaderProps {
  activeTab: AppTab;
  historyCount: number;
  onChangeTab: (tab: AppTab) => void;
  onNewPrompt: () => void;
}

/**
 * Clean 3-zone top navigation bar.
 * Zone 1: Single-line brand wordmark.
 * Zone 2: Clean typographic links (desktop).
 * Zone 3: Single contextual action button.
 */
export function Header({
  activeTab,
  historyCount,
  onChangeTab,
  onNewPrompt,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-14 border-b border-slate-400/15 bg-[#080a12]/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-4 md:px-6">
        <button
          type="button"
          onClick={() => onChangeTab('studio')}
          className="whitespace-nowrap shrink-0 text-left text-base font-bold tracking-tight text-slate-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 md:text-lg"
        >
          My AI Video Studio
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 md:flex"
        >
          <button
            type="button"
            onClick={() => onChangeTab('studio')}
            className={`relative whitespace-nowrap shrink-0 py-1 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 ${
              activeTab === 'studio'
                ? 'text-slate-50'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            Studio
            {activeTab === 'studio' && (
              <span className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-gradient-to-r from-blue-500 to-violet-500" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onChangeTab('history')}
            className={`relative whitespace-nowrap shrink-0 py-1 text-sm font-medium tabular-nums transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 ${
              activeTab === 'history'
                ? 'text-slate-50'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            My Videos ({historyCount})
            {activeTab === 'history' && (
              <span className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-gradient-to-r from-blue-500 to-violet-500" />
            )}
          </button>
        </nav>

        <button
          type="button"
          onClick={onNewPrompt}
          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-400/20 bg-[#171c30] px-3.5 py-2 text-xs font-semibold text-slate-100 transition-colors duration-150 hover:border-blue-400/50 hover:bg-[#1e2540] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          New Prompt
        </button>
      </div>
    </header>
  );
}
