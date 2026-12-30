import { Trash2 } from 'lucide-react';
import { SAMPLE_PROMPTS, type SamplePromptPreset } from '../data/samplePrompts.ts';
import type { PromptLanguage } from '../types/video.ts';

interface PromptInputProps {
  prompt: string;
  language: PromptLanguage;
  disabled: boolean;
  onChangePrompt: (value: string) => void;
  onChangeLanguage: (language: PromptLanguage) => void;
  onApplyPreset: (preset: SamplePromptPreset) => void;
}

const MAX_PROMPT_LENGTH = 500;

const LANGUAGE_OPTIONS: Array<{ value: PromptLanguage; label: string }> = [
  { value: 'auto', label: 'Auto' },
  { value: 'en', label: 'English' },
  { value: 'ta', label: 'தமிழ்' },
];

/**
 * Large bilingual prompt composer supporting English and Tamil (தமிழ்) Unicode
 * inputs alongside one-tap sample prompts with cinema poster previews.
 */
export function PromptInput({
  prompt,
  language,
  disabled,
  onChangePrompt,
  onChangeLanguage,
  onApplyPreset,
}: PromptInputProps) {
  const placeholderText =
    language === 'ta'
      ? 'உங்கள் வீடியோ காட்சியைத் தமிழில் அல்லது ஆங்கிலத்தில் விவரிக்கவும் (எ.கா: மழை பெய்யும் சென்னை மெரினா கடற்கரையில் சூரிய அஸ்தமனம்)'
      : 'Describe your video scene in English or தமிழ் (e.g., Sunset over Marina Beach in Chennai after evening rain)';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label
          htmlFor="video-prompt-input"
          className="text-sm font-semibold text-slate-100"
        >
          Text Prompt
        </label>

        <div
          role="group"
          aria-label="Prompt language selector"
          className="inline-flex items-center rounded-lg border border-slate-400/15 bg-[#080a12] p-1"
        >
          {LANGUAGE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              disabled={disabled}
              onClick={() => onChangeLanguage(option.value)}
              className={`min-h-[34px] whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-500 disabled:opacity-50 ${
                language === option.value
                  ? 'bg-[#1e2642] text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <textarea
        id="video-prompt-input"
        rows={5}
        maxLength={MAX_PROMPT_LENGTH}
        disabled={disabled}
        value={prompt}
        onChange={(e) => onChangePrompt(e.target.value)}
        placeholder={placeholderText}
        lang={language === 'ta' ? 'ta' : undefined}
        className="min-h-[136px] w-full resize-y rounded-xl border border-slate-400/20 bg-[#080a12] px-4 py-3.5 text-[15px] leading-relaxed text-slate-50 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 disabled:opacity-60"
      />

      <div className="flex items-center justify-between text-xs text-slate-400">
        <span className="font-mono tabular-nums">
          {prompt.length} / {MAX_PROMPT_LENGTH}
        </span>

        {prompt.length > 0 && !disabled && (
          <button
            type="button"
            onClick={() => onChangePrompt('')}
            className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-md px-2 text-xs font-medium text-slate-300 transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-blue-500"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear text
          </button>
        )}
      </div>

      {/* Quick bilingual presets separated by hairline divider rather than nested cards */}
      <div className="border-t border-slate-400/12 pt-4">
        <p className="mb-2.5 text-xs font-medium text-slate-400">
          Sample prompts
        </p>
        <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
          {SAMPLE_PROMPTS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              disabled={disabled}
              onClick={() => onApplyPreset(preset)}
              className="flex min-h-[48px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl border border-slate-400/15 bg-[#171c30] pr-3.5 pl-1.5 py-1.5 text-left transition-colors duration-150 hover:border-blue-400/45 hover:bg-[#1c233d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:opacity-50"
            >
              <img
                src={preset.posterUrl}
                alt={preset.title}
                referrerPolicy="no-referrer"
                className="h-9 w-12 shrink-0 rounded-lg object-cover bg-[#080a12]"
              />
              <span className="flex flex-col">
                <span className="text-xs font-medium text-slate-100">
                  {preset.title}
                </span>
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {preset.aspectRatio} · {preset.duration}s
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
