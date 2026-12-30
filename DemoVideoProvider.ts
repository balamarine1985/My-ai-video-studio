import type { GenerateVideoRequest } from '../types/video.types.ts';
import type { ProviderGenerationResult, VideoProvider } from './VideoProvider.ts';

export interface DemoSampleClip {
  id: string;
  label: string;
  videoUrl: string;
  posterUrl: string;
  keywords: string[];
}

/**
 * Explicit allowlist of public CC0 / sample MP4 hosts permitted for the
 * server-side download proxy. Prevents arbitrary URL fetching.
 */
export const ALLOWED_MEDIA_HOSTS = new Set<string>([
  'interactive-examples.mdn.mozilla.net',
  'commondatastorage.googleapis.com',
]);

/**
 * Public CC0 / sample MP4 previews paired with local cinematic poster frames.
 * Explicitly flagged as Demo Mode assets — never presented as AI-generated video.
 */
export const DEMO_SAMPLE_CLIPS: DemoSampleClip[] = [
  {
    id: 'coastal-sunset',
    label: 'Coastal Sunset Sample',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    posterUrl: '/src/assets/images/poster_coastal_sunset_1798639595566.jpg',
    keywords: ['beach', 'sea', 'sunset', 'rain', 'chennai', 'marina', 'ocean', 'கடற்கரை', 'மழை', 'சூரிய', 'அலை'],
  },
  {
    id: 'neon-skyline',
    label: 'City Night Sample',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    posterUrl: '/src/assets/images/poster_neon_skyline_1798639595663.jpg',
    keywords: ['city', 'neon', 'cyber', 'night', 'future', 'street', 'space', 'நகரம்', 'இரவு', 'விளக்கு', 'விண்வெளி'],
  },
  {
    id: 'nilgiri-hills',
    label: 'Nature Valley Sample',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    posterUrl: '/src/assets/images/poster_nilgiri_hills_1798639594175.jpg',
    keywords: ['mountain', 'hill', 'nature', 'forest', 'flower', 'mist', 'morning', 'மலை', 'நீலகிரி', 'இயற்கை', 'பூ', 'காலை'],
  },
];

/**
 * Validates that a media URL uses HTTPS and points to an allowlisted sample host.
 */
export function isAllowedMediaUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    return ALLOWED_MEDIA_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

export class DemoVideoProvider implements VideoProvider {
  readonly name = 'Demo Sample Library';
  readonly isDemo = true;

  async generateVideo(request: GenerateVideoRequest): Promise<ProviderGenerationResult> {
    const normalized = request.prompt.trim().toLowerCase();

    if (request.simulateError || normalized.includes('[error]')) {
      throw new Error(
        request.language === 'ta'
          ? 'மாதிரி பிழை: வீடியோ உருவாக்கத்தைத் தொடர முடியவில்லை. மீண்டும் முயற்சிக்கவும்.'
          : 'Simulated provider failure: Unable to complete the demo job. Please try again.'
      );
    }

    // Match the closest sample clip based on English or Tamil keywords
    const matched = DEMO_SAMPLE_CLIPS.find((clip) =>
      clip.keywords.some((kw) => normalized.includes(kw))
    );

    const selectedClip =
      matched ?? DEMO_SAMPLE_CLIPS[request.prompt.trim().length % DEMO_SAMPLE_CLIPS.length];

    return {
      videoUrl: selectedClip.videoUrl,
      posterUrl: selectedClip.posterUrl,
      sampleLabel: selectedClip.label,
      isDemo: true,
      providerName: this.name,
    };
  }
}
