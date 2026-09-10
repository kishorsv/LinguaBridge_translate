/**
 * Shared language code helpers (client- and server-safe, zero dependencies).
 */

const BCP47_MAP: Record<string, string> = {
  kn: "kn-IN",
  en: "en-US",
  hi: "hi-IN",
  ta: "ta-IN",
  te: "te-IN",
  ml: "ml-IN",
  mr: "mr-IN",
  bn: "bn-IN",
  gu: "gu-IN",
  pa: "pa-IN",
  ur: "ur-IN",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
  ja: "ja-JP",
  ko: "ko-KR",
  ar: "ar-SA",
  zh: "zh-CN",
};

/** "kn" -> "kn-IN"; already-tagged codes pass through untouched. */
export function toBcp47(code: string): string {
  if (!code) return "en-US";
  const normalized = code.trim();
  if (normalized.includes("-")) return normalized;
  return BCP47_MAP[normalized.toLowerCase()] ?? normalized;
}

/** Minimal HTML entity decoder for APIs that return escaped text (Google v2). */
export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)));
}

export function escapeXml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
