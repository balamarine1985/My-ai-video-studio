import { useCallback, useEffect, useRef, useState } from 'react';
import {
  clearServerHistory,
  deleteServerHistoryItem,
  fetchServerHistory,
  pollVideoJobStatus,
  requestVideoGeneration,
  resolveVideoDownloadUrl,
} from '../services/videoApi.ts';
import type {
  AppTab,
  AspectRatio,
  PromptLanguage,
  VideoDuration,
  VideoJob,
} from '../types/video.ts';

const HISTORY_STORAGE_KEY = 'my_ai_video_studio_history_v2';

/**
 * Detects Tamil script characters (Unicode block U+0B80..U+0BFF).
 */
export function detectPromptLanguage(
  text: string,
  selected: PromptLanguage
): PromptLanguage {
  if (selected !== 'auto') return selected;
  return /[\u0B80-\u0BFF]/.test(text) ? 'ta' : 'en';
}

function loadSavedHistory(): VideoJob[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as VideoJob[]) : [];
  } catch {
    return [];
  }
}

export function useVideoStudio() {
  const [activeTab, setActiveTab] = useState<AppTab>('studio');
  const [prompt, setPrompt] = useState('');
  const [language, setLanguage] = useState<PromptLanguage>('auto');
  const [duration, setDuration] = useState<VideoDuration>(5);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');
  const [simulateError, setSimulateError] = useState(false);

  const [history, setHistory] = useState<VideoJob[]>(() => loadSavedHistory());
  const [currentJob, setCurrentJob] = useState<VideoJob | null>(null);
  const [isFallbackMode, setIsFallbackMode] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [historyFilter, setHistoryFilter] = useState<'all' | 'ta' | 'en' | 'Failed'>('all');
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  const pollTimerRef = useRef<number | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopPolling();
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, [stopPolling]);

  // Persist history in localStorage for offline durability on Android browsers
  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota exceptions
    }
  }, [history]);

  // Hydrate initial seeded samples from backend when local history is empty
  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      const saved = loadSavedHistory();
      if (saved.length > 0) {
        setCurrentJob((prev) => prev ?? saved[0]);
        return;
      }

      setIsLoadingHistory(true);
      const serverVideos = await fetchServerHistory();
      if (cancelled) return;
      setIsLoadingHistory(false);

      if (serverVideos && serverVideos.length > 0) {
        setHistory(serverVideos);
        setCurrentJob((prev) => prev ?? serverVideos[0]);
      }
    }
    void hydrate();
    return () => {
      cancelled = true;
    };
  }, []);

  const showTransientNotice = useCallback((text: string) => {
    setDownloadNotice(text);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setDownloadNotice(null);
    }, 3200);
  }, []);

  const upsertHistory = useCallback((job: VideoJob) => {
    setHistory((prev) => {
      const exists = prev.some((item) => item.id === job.id);
      if (exists) {
        return prev.map((item) => (item.id === job.id ? job : item));
      }
      return [job, ...prev];
    });
  }, []);

  const startNewPrompt = useCallback(() => {
    stopPolling();
    setPrompt('');
    setLanguage('auto');
    setSimulateError(false);
    setErrorMessage(null);
    setActiveTab('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [stopPolling]);

  const generateVideo = useCallback(
    async (overrideOptions?: { simulateError?: boolean }) => {
      const trimmed = prompt.trim();
      const shouldFail = overrideOptions?.simulateError ?? simulateError;

      if (trimmed.length < 4) {
        const isTamil = language === 'ta' || /[\u0B80-\u0BFF]/.test(trimmed);
        setErrorMessage(
          isTamil
            ? 'குறைந்தது 4 எழுத்துக்கள் கொண்ட வீடியோ விளக்கத்தை உள்ளிடவும். (Enter at least 4 characters.)'
            : 'Please enter a descriptive prompt of at least 4 characters in English or தமிழ்.'
        );
        return;
      }

      stopPolling();
      setErrorMessage(null);
      setActiveTab('studio');

      try {
        const resolvedLanguage = detectPromptLanguage(trimmed, language);
        const { job, usingFallback } = await requestVideoGeneration({
          prompt: trimmed,
          language: resolvedLanguage,
          duration,
          aspectRatio,
          simulateError: shouldFail,
        });

        setIsFallbackMode(usingFallback);
        setCurrentJob(job);
        upsertHistory(job);

        pollTimerRef.current = window.setInterval(async () => {
          try {
            const updated = await pollVideoJobStatus(job.id, usingFallback);
            setCurrentJob(updated);
            upsertHistory(updated);

            if (updated.status === 'Completed' || updated.status === 'Failed') {
              stopPolling();
              if (updated.status === 'Failed' && updated.errorMessage) {
                setErrorMessage(updated.errorMessage);
              }
            }
          } catch (pollErr) {
            stopPolling();
            setErrorMessage(
              pollErr instanceof Error
                ? pollErr.message
                : 'Connection lost while checking generation status.'
            );
          }
        }, 550);
      } catch (err) {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Could not start video generation. Please try again.'
        );
      }
    },
    [prompt, language, duration, aspectRatio, simulateError, stopPolling, upsertHistory]
  );

  const retryFailedJob = useCallback(() => {
    setSimulateError(false);
    setErrorMessage(null);
    void generateVideo({ simulateError: false });
  }, [generateVideo]);

  const deleteHistoryItem = useCallback(
    async (id: string) => {
      setHistory((prev) => {
        const next = prev.filter((item) => item.id !== id);
        setCurrentJob((curr) => (curr?.id === id ? next[0] ?? null : curr));
        return next;
      });
      await deleteServerHistoryItem(id);
    },
    []
  );

  const clearAllHistory = useCallback(async () => {
    setHistory([]);
    setCurrentJob(null);
    await clearServerHistory();
  }, []);

  const openFromHistory = useCallback((job: VideoJob) => {
    stopPolling();
    setCurrentJob(job);
    setPrompt(job.prompt);
    setLanguage(job.language);
    setDuration(job.duration);
    setAspectRatio(job.aspectRatio);
    setErrorMessage(job.status === 'Failed' ? job.errorMessage : null);
    setActiveTab('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [stopPolling]);

  const downloadMp4 = useCallback(
    (job: VideoJob) => {
      if (!job.videoUrl || job.status !== 'Completed') return;

      const downloadUrl = resolveVideoDownloadUrl(job, isFallbackMode);
      if (!downloadUrl) return;

      const safeId = job.id.replace(/[^a-zA-Z0-9-]/g, '').slice(0, 10) || 'sample';
      const anchor = document.createElement('a');
      anchor.href = downloadUrl;
      anchor.download = `my-ai-video-studio-${safeId}.mp4`;
      anchor.rel = 'noopener noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);

      showTransientNotice(job.isDemo ? 'Downloading sample MP4 preview...' : 'Downloading AI-generated MP4...');
    },
    [isFallbackMode, showTransientNotice]
  );

  const isGenerating =
    currentJob?.status === 'Waiting' || currentJob?.status === 'Processing';

  return {
    activeTab,
    setActiveTab,
    prompt,
    setPrompt,
    language,
    setLanguage,
    duration,
    setDuration,
    aspectRatio,
    setAspectRatio,
    simulateError,
    setSimulateError,
    history,
    historyFilter,
    setHistoryFilter,
    isLoadingHistory,
    currentJob,
    isGenerating,
    isFallbackMode,
    errorMessage,
    setErrorMessage,
    downloadNotice,
    generateVideo,
    retryFailedJob,
    startNewPrompt,
    deleteHistoryItem,
    clearAllHistory,
    openFromHistory,
    downloadMp4,
  };
}
