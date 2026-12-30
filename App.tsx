import { Loader2, Sparkles } from 'lucide-react';
import { BottomNav } from './components/BottomNav.tsx';
import { ErrorBanner } from './components/ErrorBanner.tsx';
import { Header } from './components/Header.tsx';
import { HistoryList } from './components/HistoryList.tsx';
import { PromptInput } from './components/PromptInput.tsx';
import { VideoOptions } from './components/VideoOptions.tsx';
import { VideoPreviewPlayer } from './components/VideoPreviewPlayer.tsx';
import type { SamplePromptPreset } from './data/samplePrompts.ts';
import { useVideoStudio } from './hooks/useVideoStudio.ts';

export function App() {
  const studio = useVideoStudio();

  const handleApplyPreset = (preset: SamplePromptPreset) => {
    studio.setPrompt(preset.prompt);
    studio.setLanguage(preset.language);
    studio.setAspectRatio(preset.aspectRatio);
    studio.setDuration(preset.duration);
    studio.setErrorMessage(null);
  };

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <Header
        activeTab={studio.activeTab}
        historyCount={studio.history.length}
        onChangeTab={studio.setActiveTab}
        onNewPrompt={studio.startNewPrompt}
      />

      <main className="main-bottom-pad mx-auto w-full max-w-6xl flex-1 px-4 pt-6 md:px-6 md:pt-8">
        <div className="space-y-6">
          <ErrorBanner
            message={studio.errorMessage}
            onDismiss={() => studio.setErrorMessage(null)}
            onRetry={
              studio.currentJob?.status === 'Failed'
                ? studio.retryFailedJob
                : undefined
            }
          />

          {studio.activeTab === 'studio' ? (
            <div className="space-y-6">
              {/* Concise Studio Intro */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h1 className="text-balance text-2xl font-bold tracking-tight text-slate-50 md:text-3xl">
                    Create a video preview from text
                  </h1>
                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-400">
                    Write a prompt in English or தமிழ், select your duration and
                    aspect ratio, and preview sample MP4 output.
                  </p>
                </div>
                <p className="shrink-0 text-xs font-medium text-slate-400">
                   {studio.currentJob
                    ? studio.currentJob.isDemo
                      ? 'Demo Mode · Sample clips'
                      : 'AI Provider · Generated video'
                    : 'Ready · Tamil / English'}
                </p>
              </div>

              {/* Mobile stacks vertically; Desktop expands into balanced 2-column studio */}
              <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
                {/* Left Column: Composer & Controls */}
                <section
                  aria-label="Prompt and generation settings"
                  className="space-y-6 rounded-2xl border border-slate-400/15 bg-[#101423] p-5 sm:p-6 lg:col-span-6"
                >
                  <PromptInput
                    prompt={studio.prompt}
                    language={studio.language}
                    disabled={studio.isGenerating}
                    onChangePrompt={studio.setPrompt}
                    onChangeLanguage={studio.setLanguage}
                    onApplyPreset={handleApplyPreset}
                  />

                  <VideoOptions
                    duration={studio.duration}
                    aspectRatio={studio.aspectRatio}
                    simulateError={studio.simulateError}
                    disabled={studio.isGenerating}
                    onChangeDuration={studio.setDuration}
                    onChangeAspectRatio={studio.setAspectRatio}
                    onToggleSimulateError={studio.setSimulateError}
                  />

                  <button
                    type="button"
                    disabled={studio.isGenerating}
                    onClick={() => void studio.generateVideo()}
                    className="studio-gradient-btn inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-base font-semibold text-white transition-transform duration-150 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 disabled:cursor-not-allowed disabled:opacity-65"
                  >
                    {studio.isGenerating ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                        Generating Video Preview...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-5 w-5" aria-hidden="true" />
                        Generate Video
                      </>
                    )}
                  </button>
                </section>

                {/* Right Column: Live Status, Loading & Adaptive Video Player */}
                <section
                  aria-label="Video preview and status"
                  className="rounded-2xl border border-slate-400/15 bg-[#101423] p-5 sm:p-6 lg:col-span-6"
                >
                  <VideoPreviewPlayer
                    job={studio.currentJob}
                    onDownload={studio.downloadMp4}
                    onRetry={studio.retryFailedJob}
                    downloadNotice={studio.downloadNotice}
                  />
                </section>
              </div>
            </div>
          ) : (
            <HistoryList
              history={studio.history}
              filter={studio.historyFilter}
              isLoading={studio.isLoadingHistory}
              onChangeFilter={studio.setHistoryFilter}
              onOpen={studio.openFromHistory}
              onDelete={(id) => void studio.deleteHistoryItem(id)}
              onClearAll={() => void studio.clearAllHistory()}
              onDownload={studio.downloadMp4}
              onGoToStudio={() => studio.setActiveTab('studio')}
            />
          )}
        </div>
      </main>

      <BottomNav
        activeTab={studio.activeTab}
        historyCount={studio.history.length}
        onChangeTab={studio.setActiveTab}
      />
    </div>
  );
}

export default App;
