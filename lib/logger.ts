/**
 * Structured, secret-safe request logging.
 *
 * LOGGED:    requestId, userId, provider, service, latency, status,
 *            errorCode, timestamp
 * NOT LOGGED (auto-redacted as defense-in-depth): API keys, access tokens,
 * passwords, raw credentials, cookies, audio payloads, transcript content.
 */

export interface RequestLogContext {
  requestId: string;
  userId?: string | null;
  provider?: string;
  service?: string;
  latency?: number;
  status?: string | number;
  errorCode?: string | null;
  [key: string]: unknown;
}

const REDACTED = "[REDACTED]";
const SENSITIVE_KEY_PATTERN =
  /(api[-_]?key|apikey|authorization|auth|token|secret|password|passwd|credential|cookie|session|audio|transcript|speech|bearer)/i;

/** Recursively redacts sensitive values from arbitrary data structures. */
export function redact(data: unknown, depth = 0): unknown {
  if (depth > 6) return REDACTED;
  if (data === null || data === undefined) return data;

  if (typeof data === "string") {
    // Long base64-ish blobs (audio/keys) are never logged verbatim.
    if (data.length > 256 && /^[A-Za-z0-9+/=\r\n-_]+$/.test(data.slice(0, 128))) {
      return `${data.slice(0, 8)}…[REDACTED ${data.length} chars]`;
    }
    return data;
  }

  if (typeof data === "number" || typeof data === "boolean") return data;

  if (Array.isArray(data)) {
    return data.slice(0, 50).map((item) => redact(item, depth + 1));
  }

  if (typeof data === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
      out[key] = SENSITIVE_KEY_PATTERN.test(key) ? REDACTED : redact(value, depth + 1);
    }
    return out;
  }

  return REDACTED;
}

export interface RequestContext {
  requestId: string;
  startedAt: number;
}

export function createRequestContext(): RequestContext {
  return {
    requestId: globalThis.crypto?.randomUUID?.() ?? `req_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    startedAt: Date.now(),
  };
}

/** Emit one structured log line. Never throws — logging must not break requests. */
export function logRequest(ctx: RequestLogContext): void {
  try {
    const startedAt = (ctx as Partial<RequestContext>).startedAt;
    const entry = redact({
      requestId: ctx.requestId,
      userId: ctx.userId ?? null,
      provider: ctx.provider ?? null,
      service: ctx.service ?? null,
      latency: ctx.latency ?? (typeof startedAt === "number" ? Date.now() - startedAt : 0),
      status: ctx.status ?? "OK",
      errorCode: ctx.errorCode ?? null,
      timestamp: new Date().toISOString(),
      ...Object.fromEntries(
        Object.entries(ctx).filter(([k]) => !["requestId", "userId", "provider", "service", "latency", "status", "errorCode", "startedAt"].includes(k))
      ),
    });
    console.log(JSON.stringify(entry));
  } catch {
    // Swallow logging failures.
  }
}

/** Safe error summary for logs — strips stack traces and message internals. */
export function safeErrorCode(err: unknown): string {
  if (typeof err === "object" && err !== null && "code" in err) {
    const code = (err as { code?: unknown }).code;
    if (typeof code === "string" && code.length <= 64) return code;
  }
  if (err instanceof Error) {
    return err.name === "Error" ? "INTERNAL_ERROR" : err.name.replace(/[^A-Za-z0-9_]/g, "_").slice(0, 64);
  }
  return "UNKNOWN_ERROR";
}
