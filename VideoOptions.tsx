import type { AspectRatio, VideoDuration } from '../types/video.ts';

interface VideoOptionsProps {
  duration: VideoDuration;
  aspectRatio: AspectRatio;
  simulateError: boolean;
  disabled: boolean;
  onChangeDuration: (duration: VideoDuration) => void;
  onChangeAspectRatio: (ratio: AspectRatio) => void;
  onToggleSimulateError: (value: boolean) => void;
}

const DURATION_OPTIONS: Array<{ value: VideoDuration; label: string; note: string }> = [
  { value: 5, label: '5s', note: 'Quick clip' },
  { value: 10, label: '10s', note: 'Standard' },
  { value: 15, label: '15s', note: 'Extended' },
];

const RATIO_OPTIONS: Array<{ value: AspectRatio; label: string; hint: string; boxClass: string }> = [
  { value: '9:16', label: '9:16', hint: 'Shorts & Reels', boxClass: 'h-5 w-3' },
  { value: '16:9', label: '16:9', hint: 'Widescreen', boxClass: 'h-3 w-5' },
  { value: '1:1', label: '1:1', hint: 'Square', boxClass: 'h-4 w-4' },
];

/**
 * Mobile-friendly Duration and Aspect Ratio selectors with 48px+ touch targets.
 */
export function VideoOptions({
  duration,
  aspectRatio,
  simulateError,
  disabled,
  onChangeDuration,
  onChangeAspectRatio,
  onToggleSimulateError,
}: VideoOptionsProps) {
  return (
    <div className="space-y-5 border-t border-slate-400/12 pt-5">
      <div className="space-y-2.5">
        <span className="block text-sm font-semibold text-slate-100">
          Duration
        </span>
        <div
          role="radiogroup"
          aria-label="Video duration"
          className="grid grid-cols-3 gap-2.5"
        >
          {DURATION_OPTIONS.map((item) => {
            const active = duration === item.value;
            return (
              <button
                key={item.value}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={disabled}
                onClick={() => onChangeDuration(item.value)}
                className={`flex min-h-[60px] flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:opacity-50 ${
                  active
                    ? 'border-blue-500 bg-blue-500/15 text-white'
                    : 'border-slate-400/15 bg-[#171c30] text-slate-300 hover:border-slate-400/35'
                }`}
              >
                <span className="text-sm font-semibold tabular-nums">
                  {item.label}
                </span>
                <span className="text-[11px] text-slate-400">{item.note}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5">
        <span className="block text-sm font-semibold text-slate-100">
          Aspect Ratio
        </span>
        <div
          role="radiogroup"
          aria-label="Video aspect ratio"
          className="grid grid-cols-3 gap-2.5"
        >
          {RATIO_OPTIONS.map((item) => {
            const active = aspectRatio === item.value;
            return (
              <button
                key={item.value}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={disabled}
                onClick={() => onChangeAspectRatio(item.value)}
                className={`flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:opacity-50 ${
                  active
                    ? 'border-violet-500 bg-violet-500/15 text-white'
                    : 'border-slate-400/15 bg-[#171c30] text-slate-300 hover:border-slate-400/35'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`rounded-[3px] border-[1.75px] ${item.boxClass} ${
                    active ? 'border-violet-300' : 'border-slate-400'
                  }`}
                />
                <span className="text-sm font-semibold tabular-nums">
                  {item.label}
                </span>
                <span className="text-[11px] text-slate-400 whitespace-nowrap">
                  {item.hint}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-xs text-slate-400 select-none">
        <input
          type="checkbox"
          disabled={disabled}
          checked={simulateError}
          onChange={(e) => onToggleSimulateError(e.target.checked)}
          className="h-4 w-4 rounded border-slate-500 bg-[#080a12] accent-violet-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
        />
        <span>Test error state (simulate a failed generation)</span>
      </label>
    </div>
  );
}
