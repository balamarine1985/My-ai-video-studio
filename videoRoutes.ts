import { Router, type Request, type Response } from 'express';
import { Readable } from 'node:stream';
import path from 'node:path';
import { isAllowedMediaUrl } from '../providers/DemoVideoProvider.ts';
import { videoJobService } from '../services/videoJobService.ts';
import type { AspectRatio, PromptLanguage, VideoDuration } from '../types/video.types.ts';

export const videoRouter = Router();

const VALID_RATIOS: AspectRatio[] = ['16:9', '9:16', '1:1'];
const VALID_DURATIONS: VideoDuration[] = [5, 10, 15];
const VALID_LANGUAGES: PromptLanguage[] = ['en', 'ta', 'auto'];
const SAFE_JOB_ID_REGEX = /^[a-zA-Z0-9-]{4,64}$/;
const GOOGLE_MEDIA_HOST = 'generativelanguage.googleapis.com';

async function fetchVideoSource(url: string): Promise<globalThis.Response> {
  const parsed = new URL(url);
  if (parsed.protocol !== 'https:' || parsed.hostname !== GOOGLE_MEDIA_HOST) {
    if (!isAllowedMediaUrl(url)) throw new Error('Download source is not permitted.');
    return fetch(url, { redirect: 'error' });
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('Video provider credentials are not configured.');
  return fetch(url, { headers: { 'x-goog-api-key': apiKey }, redirect: 'error' });
}

function isSafeJobId(id: string): boolean {
  return SAFE_JOB_ID_REGEX.test(id);
}

/**
 * POST /api/videos/generate
 * Validates bilingual (Tamil/English) prompt parameters and queues a demo job.
 */
videoRouter.post('/generate', (req: Request, res: Response) => {
  const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
    string,
    unknown
  >;

  const rawPrompt = body.prompt;
  const rawLanguage = body.language ?? 'auto';
  const rawDuration = Number(body.duration ?? 5);
  const rawAspectRatio = body.aspectRatio ?? '9:16';
  const simulateError = Boolean(body.simulateError);

  if (typeof rawPrompt !== 'string' || rawPrompt.trim().length < 4) {
    res.status(400).json({
      error: 'Please enter a descriptive prompt (at least 4 characters) in English or தமிழ்.',
    });
    return;
  }

  if (rawPrompt.trim().length > 500) {
    res.status(400).json({
      error: 'Prompt is too long. Please keep it within 500 characters.',
    });
    return;
  }

  if (typeof rawAspectRatio !== 'string' || !VALID_RATIOS.includes(rawAspectRatio as AspectRatio)) {
    res.status(400).json({
      error: 'Invalid aspect ratio. Choose 16:9, 9:16, or 1:1.',
    });
    return;
  }

  if (!VALID_DURATIONS.includes(rawDuration as VideoDuration)) {
    res.status(400).json({
      error: 'Invalid duration. Choose 5, 10, or 15 seconds.',
    });
    return;
  }

  const safeLanguage: PromptLanguage =
    typeof rawLanguage === 'string' && VALID_LANGUAGES.includes(rawLanguage as PromptLanguage)
      ? (rawLanguage as PromptLanguage)
      : 'auto';

  const job = videoJobService.createJob({
    prompt: rawPrompt,
    language: safeLanguage,
    duration: rawDuration as VideoDuration,
    aspectRatio: rawAspectRatio as AspectRatio,
    simulateError,
  });

  res.status(202).json({ job });
});

/**
 * GET /api/videos/history
 * Returns all stored demo jobs sorted newest first.
 */
videoRouter.get('/history', (_req: Request, res: Response) => {
  res.json({ videos: videoJobService.getAllJobs() });
});

/**
 * GET /api/videos/:id/status
 * Polls generation status for a single job.
 */
videoRouter.get('/:id/status', (req: Request, res: Response) => {
  const id = String(req.params.id ?? '');
  if (!isSafeJobId(id)) {
    res.status(400).json({ error: 'Invalid video job identifier.' });
    return;
  }

  const job = videoJobService.getJob(id);
  if (!job) {
    res.status(404).json({ error: 'Video job not found.' });
    return;
  }

  res.json({ job });
});

/**
 * GET /api/videos/:id/media
 * Streams generated Google-hosted MP4 files through the server so API keys
 * never reach the browser.
 */
videoRouter.get('/:id/media', async (req: Request, res: Response) => {
  const id = String(req.params.id ?? '');
  if (!isSafeJobId(id)) {
    res.status(400).json({ error: 'Invalid video identifier.' });
    return;
  }
  const job = videoJobService.getJob(id);
  if (!job || !job.videoUrl || job.status !== 'Completed') {
    res.status(404).json({ error: 'Video file is not ready.' });
    return;
  }
  try {
    if (job.videoUrl.startsWith('/generated/')) {
      const fileName = path.basename(job.videoUrl);
      const filePath = path.resolve(process.env.GENERATED_VIDEO_DIR || 'generated', fileName);
      const file = await import('node:fs/promises');
      const data = await file.readFile(filePath);
      res.setHeader('Content-Type', 'video/mp4');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'private, max-age=3600');
      res.send(data);
      return;
    }
    const upstream = await fetchVideoSource(job.videoUrl);
    if (!upstream.ok || !upstream.body) {
      res.status(502).json({ error: 'Could not retrieve generated video.' });
      return;
    }
    const contentType = upstream.headers.get('content-type') || 'video/mp4';
    if (!contentType.startsWith('video/')) {
      res.status(502).json({ error: 'Unexpected video file type.' });
      return;
    }
    res.setHeader('Content-Type', contentType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const nodeStream = Readable.fromWeb(upstream.body as unknown as import('node:stream/web').ReadableStream);
    nodeStream.on('error', () => res.destroy());
    nodeStream.pipe(res);
  } catch (error) {
    res.status(502).json({ error: error instanceof Error ? error.message : 'Could not stream video.' });
  }
});

/**
 * GET /api/videos/:id/download
 * Streams an allowlisted sample MP4 with attachment headers so Android Chrome
 * downloads files cleanly without cross-origin errors.
 */
videoRouter.get('/:id/download', async (req: Request, res: Response) => {
  const id = String(req.params.id ?? '');
  if (!isSafeJobId(id)) {
    res.status(400).json({ error: 'Invalid video identifier.' });
    return;
  }

  const job = videoJobService.getJob(id);
  if (!job || !job.videoUrl || job.status !== 'Completed') {
    res.status(404).json({ error: 'Video file is not ready for download.' });
    return;
  }

  try {
    const safeFileSuffix = job.id.replace(/[^a-zA-Z0-9-]/g, '').slice(0, 12) || 'clip';
    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="my-ai-video-studio-${safeFileSuffix}.mp4"`
    );

    if (job.videoUrl.startsWith('/generated/')) {
      const fileName = path.basename(job.videoUrl);
      const filePath = path.resolve(process.env.GENERATED_VIDEO_DIR || 'generated', fileName);
      const file = await import('node:fs/promises');
      const data = await file.readFile(filePath);
      res.setHeader('Content-Length', String(data.byteLength));
      res.send(data);
      return;
    }

    const upstream = await fetchVideoSource(job.videoUrl);
    if (!upstream.ok || !upstream.body) {
      res.status(502).json({ error: 'Could not retrieve video file.' });
      return;
    }

    const contentType = upstream.headers.get('content-type') ?? '';
    if (!contentType.startsWith('video/')) {
      res.status(502).json({ error: 'Unexpected file type from video source.' });
      return;
    }

    const contentLength = upstream.headers.get('content-length');
    if (contentLength && /^\d+$/.test(contentLength)) {
      res.setHeader('Content-Length', contentLength);
    }

    const nodeStream = Readable.fromWeb(
      upstream.body as unknown as import('node:stream/web').ReadableStream
    );
    nodeStream.on('error', () => {
      if (!res.headersSent) res.status(502).end();
      else res.destroy();
    });
    nodeStream.pipe(res);
  } catch (error) {
    if (!res.headersSent) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to download MP4 file.',
      });
    } else {
      res.destroy();
    }
  }
});

/**
 * DELETE /api/videos/history
 * Clears all video jobs stored on the server.
 */
videoRouter.delete('/history', (_req: Request, res: Response) => {
  videoJobService.clearAllJobs();
  res.json({ success: true });
});

/**
 * DELETE /api/videos/:id
 * Removes a single video job from history.
 */
videoRouter.delete('/:id', (req: Request, res: Response) => {
  const id = String(req.params.id ?? '');
  if (!isSafeJobId(id)) {
    res.status(400).json({ error: 'Invalid video identifier.' });
    return;
  }

  const deleted = videoJobService.deleteJob(id);
  if (!deleted) {
    res.status(404).json({ error: 'Video not found in history.' });
    return;
  }
  res.json({ success: true });
});
