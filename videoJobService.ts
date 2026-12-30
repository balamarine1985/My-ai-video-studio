import crypto from 'node:crypto';
import type { VideoProvider } from '../providers/VideoProvider.ts';
import { DEMO_SAMPLE_CLIPS, DemoVideoProvider } from '../providers/DemoVideoProvider.ts';
import { GeminiOmniVideoProvider } from '../providers/GeminiOmniVideoProvider.ts';
import type { GenerateVideoRequest, VideoJob } from '../types/video.types.ts';

/**
 * Manages video generation jobs and lifecycle transitions:
 * Waiting -> Processing -> Completed (or Failed).
 *
 * Replace the in-memory Map with persistent storage when connecting a real
 * production Text-to-Video provider.
 */
class VideoJobService {
  private jobs = new Map<string, VideoJob>();
  private provider: VideoProvider;
  private maxStoredJobs = 100;

  constructor(provider: VideoProvider) {
    this.provider = provider;
    this.seedInitialDemoJobs();
  }

  private seedInitialDemoJobs(): void {
    const now = Date.now();
    const samples: Array<{
      id: string;
      prompt: string;
      language: 'ta' | 'en';
      aspectRatio: '16:9' | '9:16' | '1:1';
      duration: 5 | 10 | 15;
      clipIndex: number;
      offsetMs: number;
    }> = [
      {
        id: 'demo-marina-chennai',
        prompt: 'மழை பெய்யும் சென்னை மெரினா கடற்கரையில் பொன்மயமான சூரிய அஸ்தமனம், சினிமா காட்சி',
        language: 'ta',
        aspectRatio: '16:9',
        duration: 10,
        clipIndex: 0,
        offsetMs: 1000 * 60 * 18,
      },
      {
        id: 'demo-rain-skyline',
        prompt: 'Futuristic city avenue in light evening rain, cobalt blue and violet reflections on wet asphalt',
        language: 'en',
        aspectRatio: '9:16',
        duration: 5,
        clipIndex: 1,
        offsetMs: 1000 * 60 * 45,
      },
      {
        id: 'demo-nilgiri-morning',
        prompt: 'மூடுபனி சூழ்ந்த நீலகிரி மலைகளில் காலை சூரிய ஒளி, அமைதியான இயற்கை காட்சி',
        language: 'ta',
        aspectRatio: '1:1',
        duration: 15,
        clipIndex: 2,
        offsetMs: 1000 * 60 * 120,
      },
    ];

    for (const s of samples) {
      const clip = DEMO_SAMPLE_CLIPS[s.clipIndex];
      const ts = new Date(now - s.offsetMs).toISOString();
      this.jobs.set(s.id, {
        id: s.id,
        prompt: s.prompt,
        language: s.language,
        duration: s.duration,
        aspectRatio: s.aspectRatio,
        status: 'Completed',
        progress: 100,
        isDemo: true,
        providerName: this.provider.name,
        videoUrl: clip.videoUrl,
        posterUrl: clip.posterUrl,
        sampleLabel: clip.label,
        errorMessage: null,
        createdAt: ts,
        updatedAt: ts,
      });
    }
  }

  createJob(request: GenerateVideoRequest): VideoJob {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();

    const job: VideoJob = {
      id,
      prompt: request.prompt.trim(),
      language: request.language,
      duration: request.duration,
      aspectRatio: request.aspectRatio,
      status: 'Waiting',
      progress: 14,
      isDemo: this.provider.isDemo,
      providerName: this.provider.name,
      videoUrl: null,
      posterUrl: null,
      sampleLabel: null,
      errorMessage: null,
      createdAt: now,
      updatedAt: now,
    };

    // Keep memory bounded for long-running preview sessions
    if (this.jobs.size >= this.maxStoredJobs) {
      const oldestKey = this.jobs.keys().next().value;
      if (oldestKey) {
        this.jobs.delete(oldestKey);
      }
    }

    this.jobs.set(id, job);
    this.runJobLifecycle(id, request);
    return job;
  }

  getJob(id: string): VideoJob | undefined {
    return this.jobs.get(id);
  }

  getAllJobs(): VideoJob[] {
    return Array.from(this.jobs.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  deleteJob(id: string): boolean {
    return this.jobs.delete(id);
  }

  clearAllJobs(): void {
    this.jobs.clear();
  }

  private runJobLifecycle(id: string, request: GenerateVideoRequest): void {
    // Stage 1: Waiting -> Processing
    setTimeout(() => {
      const current = this.jobs.get(id);
      if (!current) return;

      this.jobs.set(id, {
        ...current,
        status: 'Processing',
        progress: 58,
        updatedAt: new Date().toISOString(),
      });
    }, 950);

    // Stage 2: Mid-processing progress update
    setTimeout(() => {
      const current = this.jobs.get(id);
      if (!current || current.status !== 'Processing') return;

      this.jobs.set(id, {
        ...current,
        progress: 84,
        updatedAt: new Date().toISOString(),
      });
    }, 1850);

    // Stage 3: Execute provider and settle Completed or Failed
    setTimeout(async () => {
      const current = this.jobs.get(id);
      if (!current) return;

      try {
        const result = await this.provider.generateVideo(request, id);
        if (!this.jobs.has(id)) return;
        this.jobs.set(id, {
          ...current,
          status: 'Completed',
          progress: 100,
          isDemo: result.isDemo,
          providerName: result.providerName,
          videoUrl: result.videoUrl,
          posterUrl: result.posterUrl,
          sampleLabel: result.sampleLabel,
          errorMessage: null,
          updatedAt: new Date().toISOString(),
        });
      } catch (err) {
        if (!this.jobs.has(id)) return;
        const message =
          err instanceof Error
            ? err.message
            : 'Unexpected error while preparing demo preview.';
        this.jobs.set(id, {
          ...current,
          status: 'Failed',
          progress: 0,
          errorMessage: message,
          updatedAt: new Date().toISOString(),
        });
      }
    }, 2800);
  }
}

const activeProvider = process.env.VIDEO_PROVIDER === 'gemini'
  ? new GeminiOmniVideoProvider()
  : new DemoVideoProvider();

export const videoJobService = new VideoJobService(activeProvider);
