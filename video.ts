/**
 * Frontend domain types for My AI Video Studio.
 * Synchronized with /server/types/video.types.ts.
 */

export type VideoStatus = 'Waiting' | 'Processing' | 'Completed' | 'Failed';

export type AspectRatio = '16:9' | '9:16' | '1:1';

export type VideoDuration = 5 | 10 | 15;

export type PromptLanguage = 'en' | 'ta' | 'auto';

export type AppTab = 'studio' | 'history';

export interface VideoJob {
  id: string;
  prompt: string;
  language: PromptLanguage;
  duration: VideoDuration;
  aspectRatio: AspectRatio;
  status: VideoStatus;
  progress: number;
  isDemo: boolean;
  providerName: string;
  videoUrl: string | null;
  posterUrl: string | null;
  sampleLabel: string | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GenerateVideoPayload {
  prompt: string;
  language: PromptLanguage;
  duration: VideoDuration;
  aspectRatio: AspectRatio;
  simulateError?: boolean;
}
