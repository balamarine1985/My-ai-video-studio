import type { AspectRatio, PromptLanguage, VideoDuration } from '../types/video.ts';

export interface SamplePromptPreset {
  id: string;
  language: PromptLanguage;
  title: string;
  prompt: string;
  aspectRatio: AspectRatio;
  duration: VideoDuration;
  posterUrl: string;
}

/**
 * Bilingual Tamil (தமிழ்) and English prompt presets paired with local
 * poster stills for one-tap mobile testing.
 */
export const SAMPLE_PROMPTS: SamplePromptPreset[] = [
  {
    id: 'marina-sunset-ta',
    language: 'ta',
    title: 'தமிழ் · மெரினா கடற்கரை',
    prompt: 'மழை பெய்யும் சென்னை மெரினா கடற்கரையில் பொன்மயமான சூரிய அஸ்தமனம், சினிமா காட்சி',
    aspectRatio: '16:9',
    duration: 10,
    posterUrl: '/src/assets/images/poster_coastal_sunset_1798639595566.jpg',
  },
  {
    id: 'rain-city-en',
    language: 'en',
    title: 'EN · Rain City Avenue',
    prompt: 'Futuristic city avenue in light evening rain, cobalt blue and violet reflections on wet asphalt',
    aspectRatio: '9:16',
    duration: 5,
    posterUrl: '/src/assets/images/poster_neon_skyline_1798639595663.jpg',
  },
  {
    id: 'nilgiri-mist-ta',
    language: 'ta',
    title: 'தமிழ் · நீலகிரி மலை',
    prompt: 'மூடுபனி சூழ்ந்த நீலகிரி மலைகளில் காலை சூரிய ஒளி, அமைதியான இயற்கை காட்சி',
    aspectRatio: '1:1',
    duration: 15,
    posterUrl: '/src/assets/images/poster_nilgiri_hills_1798639594175.jpg',
  },
  {
    id: 'coastal-dawn-en',
    language: 'en',
    title: 'EN · Coastal Twilight',
    prompt: 'Wide cinematic shot of calm ocean waves reflecting twilight amber and deep blue monsoon clouds',
    aspectRatio: '16:9',
    duration: 10,
    posterUrl: '/src/assets/images/poster_coastal_sunset_1798639595566.jpg',
  },
];
