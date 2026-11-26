/**
 * Client for the self-hosted conversion API (see /conversion-server) — used
 * for conversions that can't run in the browser: DOCX/PPTX/XLSX <-> PDF and
 * audio/video. Unlike file-engine.ts, files here DO leave the browser, sent
 * to a server you control (not a third party).
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_CONVERSION_API_URL;

export function isConversionApiConfigured(): boolean {
  return Boolean(API_BASE_URL);
}

export type JobStatus = "queued" | "processing" | "done" | "error";

export interface JobStatusResponse {
  job_id: string;
  status: JobStatus;
  error: string | null;
}

export class ConversionApiError extends Error {}

function requireBaseUrl(): string {
  if (!API_BASE_URL) {
    throw new ConversionApiError("Conversion service isn't configured yet.");
  }
  return API_BASE_URL;
}

export async function createConversionJob(file: File, targetFormat: string): Promise<string> {
  const baseUrl = requireBaseUrl();
  const formData = new FormData();
  formData.append("file", file);
  formData.append("target_format", targetFormat);

  let res: Response;
  try {
    res = await fetch(`${baseUrl}/jobs`, { method: "POST", body: formData });
  } catch {
    throw new ConversionApiError("Couldn't reach the conversion service. Please try again shortly.");
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ConversionApiError(body?.detail ?? `Upload failed (${res.status}).`);
  }
  const data = (await res.json()) as { job_id: string };
  return data.job_id;
}

export async function createUrlConversionJob(url: string, targetFormat: string): Promise<string> {
  const baseUrl = requireBaseUrl();

  let res: Response;
  try {
    res = await fetch(`${baseUrl}/url-jobs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, target_format: targetFormat }),
    });
  } catch {
    throw new ConversionApiError("Couldn't reach the conversion service. Please try again shortly.");
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ConversionApiError(body?.detail ?? `Request failed (${res.status}).`);
  }
  const data = (await res.json()) as { job_id: string };
  return data.job_id;
}

export async function getJobStatus(jobId: string): Promise<JobStatusResponse> {
  const baseUrl = requireBaseUrl();
  const res = await fetch(`${baseUrl}/jobs/${jobId}`).catch(() => {
    throw new ConversionApiError("Lost connection to the conversion service. Please try again.");
  });
  if (!res.ok) throw new ConversionApiError(`Couldn't check conversion status (${res.status}).`);
  return res.json();
}

export function getJobDownloadUrl(jobId: string): string {
  return `${requireBaseUrl()}/jobs/${jobId}/download`;
}

/** Polls job status until it's done or errored, or `timeoutMs` elapses. */
export async function pollJobUntilSettled(
  jobId: string,
  { intervalMs = 2000, timeoutMs = 15 * 60 * 1000 }: { intervalMs?: number; timeoutMs?: number } = {},
): Promise<JobStatusResponse> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const status = await getJobStatus(jobId);
    if (status.status === "done" || status.status === "error") return status;
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }
  throw new ConversionApiError("Conversion is taking longer than expected. Please try again.");
}
