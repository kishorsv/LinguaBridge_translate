/**
 * Server-side audio payload helpers. These operate on raw bytes/base64 only —
 * audio content is never logged, persisted, or forwarded anywhere except the
 * configured provider API.
 */

/** Normalizes a base64 or data-URI audio payload into pure base64 ("" if empty). */
export function toBase64Audio(audioData: string | Buffer): string {
  if (Buffer.isBuffer(audioData)) return audioData.toString("base64");
  const cleaned = (audioData ?? "").trim();
  if (!cleaned) return "";
  const dataUri = cleaned.match(/^data:[^;]+;base64,([\s\S]*)$/);
  return dataUri ? dataUri[1] : cleaned;
}

/**
 * Rough duration estimate for a base64 audio blob (WebM/Opus ~24 kbps).
 * Used for usage metering only — never presented as an exact measurement.
 */
export function estimateAudioSecondsFromBase64(base64: string): number {
  if (!base64) return 0;
  const bytes = Math.floor((base64.length * 3) / 4);
  const seconds = (bytes * 8) / 24_000;
  return Math.max(0.5, Math.round(seconds * 10) / 10);
}
