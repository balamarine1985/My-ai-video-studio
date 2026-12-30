import fs from 'node:fs/promises';
import path from 'node:path';
import type { GenerateVideoRequest } from '../types/video.types.ts';
import type { ProviderGenerationResult, VideoProvider } from './VideoProvider.ts';

const API_URL = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const MODEL = process.env.GEMINI_VIDEO_MODEL || 'gemini-omni-1.2-flash';
const OUTPUT_DIR = path.resolve(process.env.GENERATED_VIDEO_DIR || 'generated');

type VideoContent = {
  type?: string;
  mime_type?: string;
  data?: string;
  uri?: string;
};

function findVideoContent(payload: any): VideoContent | undefined {
  const steps = Array.isArray(payload?.steps) ? payload.steps : [];
  for (const step of steps) {
    if (step?.type !== 'model_output' || !Array.isArray(step?.content)) continue;
    const item = step.content.find((part: any) =>
      part?.type === 'video' || String(part?.mime_type || '').startsWith('video/')
    );
    if (item) return item as VideoContent;
  }
  return undefined;
}

function safeDuration(duration: number): string {
  // Preserve the UI's selected length; the API accepts duration strings.
  return `${duration}s`;
}

export class GeminiOmniVideoProvider implements VideoProvider {
  readonly name = `Google ${MODEL}`;
  readonly isDemo = false;

  async generateVideo(request: GenerateVideoRequest, jobId = `job-${Date.now()}`): Promise<ProviderGenerationResult> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('Gemini video API is not configured. Add GEMINI_API_KEY on the server, then restart the app.');
    }

    if (request.aspectRatio === '1:1') {
      throw new Error('Google video generation currently supports 16:9 and 9:16 in this app. Please select one of those formats.');
    }

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        model: MODEL,
        input: request.prompt,
        response_format: {
          type: 'video',
          duration: safeDuration(request.duration),
          resolution: process.env.GEMINI_VIDEO_RESOLUTION || '720p',
          aspect_ratio: request.aspectRatio,
          delivery: 'uri',
        },
        background: false,
        stream: false,
        store: true,
      }),
      signal: AbortSignal.timeout(12 * 60 * 1000),
    });

    const payload = await response.json().catch(() => ({} as any));
    if (!response.ok) {
      const detail = payload?.error?.message || payload?.message || `Google API returned HTTP ${response.status}.`;
      throw new Error(`AI video generation failed: ${String(detail).slice(0, 500)}`);
    }

    if (payload?.status === 'failed') {
      const detail = payload?.errors?.[0]?.message || 'The AI provider could not complete this video.';
      throw new Error(String(detail).slice(0, 500));
    }

    const video = findVideoContent(payload);
    if (!video) {
      throw new Error('The AI provider response did not contain a video file. Please try again later.');
    }

    let videoUrl = '';
    if (typeof video.data === 'string' && video.data.length > 0) {
      await fs.mkdir(OUTPUT_DIR, { recursive: true });
      const fileName = `${jobId.replace(/[^a-zA-Z0-9_-]/g, '')}.mp4`;
      await fs.writeFile(path.join(OUTPUT_DIR, fileName), Buffer.from(video.data, 'base64'));
      videoUrl = `/generated/${fileName}`;
    } else if (typeof video.uri === 'string' && video.uri.startsWith('https://generativelanguage.googleapis.com/')) {
      videoUrl = video.uri;
    } else {
      throw new Error('The AI provider returned an unsupported video format.');
    }

    return {
      videoUrl,
      posterUrl: '',
      sampleLabel: 'AI Generated Video',
      isDemo: false,
      providerName: this.name,
    };
  }
}
