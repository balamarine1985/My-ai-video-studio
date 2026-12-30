import type { GenerateVideoRequest } from '../types/video.types.ts';

export interface ProviderGenerationResult {
  videoUrl: string;
  posterUrl: string;
  sampleLabel: string;
  isDemo: boolean;
  providerName: string;
}

/**
 * Abstract VideoProvider interface.
 * Isolates AI generation logic from HTTP routes and job orchestration.
 *
 * To integrate a real Text-to-Video AI model later:
 * 1. Create a new class implementing VideoProvider in /server/providers/
 * 2. Read API credentials strictly from process.env (never expose to client)
 * 3. Swap the provider instance inside /server/services/videoJobService.ts
 */
export interface VideoProvider {
  readonly name: string;
  readonly isDemo: boolean;
  generateVideo(request: GenerateVideoRequest, jobId?: string): Promise<ProviderGenerationResult>;
}
