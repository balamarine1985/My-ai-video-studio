import type { GenerateVideoPayload, VideoJob } from '../types/video.ts';

interface FallbackClip {
  label: string;
  videoUrl: string;
  posterUrl: string;
  keywords: string[];
}

const FALLBACK_CLIPS: FallbackClip[] = [
  {
    label: 'Coastal Sunset Sample',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    posterUrl: '/src/assets/images/poster_coastal_sunset_1798639595566.jpg',
    keywords: ['beach', 'sea', 'sunset', 'rain', 'chennai', 'marina', 'கடற்கரை', 'மழை', 'சூரிய'],
  },
  {
    label: 'City Night Sample',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    posterUrl: '/src/assets/images/poster_neon_skyline_1798639595663.jpg',
    keywords: ['city', 'neon', 'night', 'future', 'avenue', 'நகரம்', 'இரவு', 'விளக்கு'],
  },
  {
    label: 'Nature Valley Sample',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    posterUrl: '/src/assets/images/poster_nilgiri_hills_1798639594175.jpg',
    keywords: ['mountain', 'hill', 'nature', 'mist', 'morning', 'மலை', 'நீலகிரி', 'இயற்கை'],
  },
];

const localJobs = new Map<string, VideoJob>();

/**
 * Local in-browser Demo Provider fallback used only if the Node.js backend
 * is temporarily unreachable (e.g., static preview hosting).
 */
export function createLocalDemoJob(payload: GenerateVideoPayload): VideoJob {
  const id = `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const now = new Date().toISOString();

  const job: VideoJob = {
    id,
    prompt: payload.prompt.trim(),
    language: payload.language,
    duration: payload.duration,
    aspectRatio: payload.aspectRatio,
    status: 'Waiting',
    progress: 14,
    isDemo: true,
    providerName: 'Browser Demo Fallback',
    videoUrl: null,
    posterUrl: null,
    sampleLabel: null,
    errorMessage: null,
    createdAt: now,
    updatedAt: now,
  };

  localJobs.set(id, job);

  setTimeout(() => {
    const current = localJobs.get(id);
    if (!current) return;
    localJobs.set(id, {
      ...current,
      status: 'Processing',
      progress: 60,
      updatedAt: new Date().toISOString(),
    });
  }, 900);

  setTimeout(() => {
    const current = localJobs.get(id);
    if (!current) return;

    const normalized = payload.prompt.trim().toLowerCase();
    if (payload.simulateError || normalized.includes('[error]')) {
      localJobs.set(id, {
        ...current,
        status: 'Failed',
        progress: 0,
        errorMessage:
          payload.language === 'ta'
            ? 'மாதிரி பிழை: வீடியோ உருவாக்கத்தைத் தொடர முடியவில்லை. மீண்டும் முயற்சிக்கவும்.'
            : 'Simulated provider failure: Unable to complete the demo job. Please try again.',
        updatedAt: new Date().toISOString(),
      });
      return;
    }

    const matched = FALLBACK_CLIPS.find((c) => c.keywords.some((k) => normalized.includes(k)));
    const clip = matched ?? FALLBACK_CLIPS[payload.prompt.trim().length % FALLBACK_CLIPS.length];

    localJobs.set(id, {
      ...current,
      status: 'Completed',
      progress: 100,
      videoUrl: clip.videoUrl,
      posterUrl: clip.posterUrl,
      sampleLabel: clip.label,
      errorMessage: null,
      updatedAt: new Date().toISOString(),
    });
  }, 2600);

  return job;
}

export function getLocalDemoJob(id: string): VideoJob | undefined {
  return localJobs.get(id);
}
