import { Film, Clapperboard } from 'lucide-react';
import type { AppTab } from '../types/video.ts';

interface BottomNavProps {
  activeTab: AppTab;
  historyCount: number;
  onChangeTab: (tab: AppTab) => void;
}

/**
 * Thumb-reachable bottom navigation bar for Android mobile screens.
 * Hidden on desktop (md+) where top navigation links are displayed.
 */
export function BottomNav({ activeTab, historyCount, onChangeTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="safe-bottom-pad fixed inset-x-0 bottom-0 z-30 border-t border-slate-400/15 bg-[#0d111e]/95 backdrop-blur-md md:hidden"
    >
      <div className="grid h-14 grid-cols-2 items-center">
        <button
          type="button"
          onClick={() => onChangeTab('studio')}
          aria-current={activeTab === 'studio' ? 'page' : undefined}
          className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-500 ${
            activeTab === 'studio' ? 'text-blue-400' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Clapperboard className="h-5 w-5" aria-hidden="true" />
          <span>Studio</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeTab('history')}
          aria-current={activeTab === 'history' ? 'page' : undefined}
          className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium tabular-nums transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-500 ${
            activeTab === 'history' ? 'text-blue-400' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Film className="h-5 w-5" aria-hidden="true" />
          <span>My Videos ({historyCount})</span>
        </button>
      </div>
    </nav>
  );
}
