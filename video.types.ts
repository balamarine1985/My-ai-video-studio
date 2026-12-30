/**
 * Shared TypeScript types for My AI Video Studio backend API.
 * Mirrors the client contract so future Text-to-Video providers can be
 * swapped in without changing frontend components.
 */

export type VideoStatus = 'Waiting' | 'Processing' | 'Completed' | 'Failed';

export type AspectRatio = '16:9' | '9:16' | '1:1';

export type VideoDuration = 5 | 10 | 15;

export type PromptLanguage = 'en' | 'ta' | 'auto';

export interface GenerateVideoRequest {
  prompt: string;
  language: PromptLanguage;
  duration: VideoDuration;
  aspectRatio: AspectRatio;
  simulateError?: boolean;
}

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
