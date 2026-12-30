import type { GenerateVideoPayload, VideoJob } from '../types/video.ts';
import { createLocalDemoJob, getLocalDemoJob } from './demoFallback.ts';

const API_BASE = '/api/videos';

export interface GenerationStartResult {
  job: VideoJob;
  usingFallback: boolean;
}

function isNetworkFailure(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return (
    msg.includes('failed to fetch') ||
    msg.includes('networkerror') ||
    msg.includes('load failed')
  );
}

/**
 * Fetches server video history so newly started sessions display seeded samples.
 */
export async function fetchServerHistory(): Promise<VideoJob[] | null> {
  try {
    const response = await fetch(`${API_BASE}/history`);
    if (!response.ok) return null;
    const data = (await response.json()) as { videos?: VideoJob[] };
    return Array.isArray(data.videos) ? data.videos : null;
  } catch {
    return null;
  }
}

/**
 * Requests a new demo video job from the Node.js backend.
 * Zero API keys or provider secrets are stored or sent from the browser.
 */
export async function requestVideoGeneration(
  payload: GenerateVideoPayload
): Promise<GenerationStartResult> {
  try {
    const response = await fetch(`${API_BASE}/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errData = (await response.json().catch(() => ({}))) as { error?: string };
      throw new Error(errData.error || `Server responded with status ${response.status}`);
    }

    const data = (await response.json()) as { job: VideoJob };
    return { job: data.job, usingFallback: false };
  } catch (err) {
    if (!isNetworkFailure(err)) {
      throw err;
    }
    return { job: createLocalDemoJob(payload), usingFallback: true };
  }
}

/**
 * Polls job status until Completed or Failed.
 */
export async function pollVideoJobStatus(
  id: string,
  usingFallback: boolean
): Promise<VideoJob> {
  if (usingFallback || id.startsWith('local-')) {
    const localJob = getLocalDemoJob(id);
    if (!localJob) {
      throw new Error('Local demo session expired. Please generate again.');
    }
    return localJob;
  }

  const response = await fetch(`${API_BASE}/${encodeURIComponent(id)}/status`);
  if (!response.ok) {
    const errData = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(errData.error || 'Could not retrieve video status.');
  }

  const data = (await response.json()) as { job: VideoJob };
  return data.job;
}

/**
 * Deletes a single history item on the backend.
 */
export async function deleteServerHistoryItem(id: string): Promise<void> {
  if (id.startsWith('local-')) return;
  await fetch(`${API_BASE}/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => undefined);
}

/**
 * Clears all history items on the backend.
 */
export async function clearServerHistory(): Promise<void> {
  await fetch(`${API_BASE}/history`, { method: 'DELETE' }).catch(() => undefined);
}

/**
 * Resolves the safe download URL. Backend jobs stream through /api/videos/:id/download
 * with Content-Disposition: attachment for seamless Android downloads.
 */
export function resolveVideoDownloadUrl(job: VideoJob, usingFallback: boolean): string {
  if (!usingFallback && !job.id.startsWith('local-')) {
    return `${API_BASE}/${encodeURIComponent(job.id)}/download`;
  }
  return job.videoUrl ?? '';
}
