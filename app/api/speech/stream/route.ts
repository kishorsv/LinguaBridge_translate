import { NextRequest, NextResponse } from "next/server";
import { subscribeToStream, publishRealtimeEvent, type RealtimeEventType } from "@/lib/realtime";
import { getSessionUser } from "@/lib/auth";
import { checkRateLimitWithIdentifier, rateLimitResponse, clientIdentifier } from "@/lib/rateLimit";
import { createRequestContext, logRequest, safeErrorCode } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Realtime speech channel (SSE).
 *
 *   GET  /api/speech/stream?streamId=<id>  -> Server-Sent Events stream emitting:
 *        connected | speech_started | speech_stopped |
 *        interim_transcript | final_transcript | error | ping
 *
 *   POST /api/speech/stream  { streamId, type, data? }  -> publishes an event
 *        onto the stream (used by the capture pipeline to relay lifecycle and
 *        transcript events to all subscribed UIs).
 *
 * Transcript content is relayed in-process but NEVER logged or persisted here.
 */

const ALLOWED_EVENT_TYPES: RealtimeEventType[] = [
  "speech_started",
  "speech_stopped",
  "interim_transcript",
  "final_transcript",
  "error",
];

export async function GET(req: NextRequest) {
  const streamId = req.nextUrl.searchParams.get("streamId") ?? "";
  if (!streamId || streamId.length > 128 || !/^[A-Za-z0-9_:-]+$/.test(streamId)) {
    return NextResponse.json({ error: "A valid streamId is required.", code: "VALIDATION_ERROR" }, { status: 400 });
  }

  const encoder = new TextEncoder();
  let cleanup: () => void = () => {};

  const stream = new ReadableStream({
    start(controller) {
      const send = (event: unknown) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      send({ type: "connected", streamId, transport: "sse", ts: new Date().toISOString() });

      const unsubscribe = subscribeToStream(streamId, (event) => {
        try {
          send(event);
        } catch {
          cleanup();
        }
      });

      const heartbeat = setInterval(() => {
        try {
          send({ type: "ping", streamId, ts: new Date().toISOString() });
        } catch {
          cleanup();
        }
      }, 15_000);

      cleanup = () => {
        clearInterval(heartbeat);
        unsubscribe();
        try {
          controller.close();
        } catch {
          // already closed
        }
      };

      req.signal.addEventListener("abort", cleanup);
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}

export async function POST(req: NextRequest) {
  const ctx = createRequestContext();

  try {
    const user = await getSessionUser(req);
    const identifier = user?.id ?? clientIdentifier(req);
    const rateLimit = checkRateLimitWithIdentifier(identifier, { limit: 240, windowMs: 60_000 });
    if (!rateLimit.allowed) {
      return rateLimitResponse(rateLimit.reset);
    }

    const body = (await req.json().catch(() => null)) as {
      streamId?: string;
      type?: string;
      data?: Record<string, unknown>;
    } | null;

    if (!body?.streamId || !body.type || !ALLOWED_EVENT_TYPES.includes(body.type as RealtimeEventType)) {
      return NextResponse.json({ error: "Invalid stream event.", code: "VALIDATION_ERROR" }, { status: 400 });
    }

    publishRealtimeEvent(body.streamId, body.type as RealtimeEventType, body.data);
    logRequest({
      requestId: ctx.requestId,
      userId: user?.id,
      service: "REALTIME",
      status: "SUCCESS",
      detail: `event:${body.type}`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    logRequest({ requestId: ctx.requestId, service: "REALTIME", status: "ERROR", errorCode: safeErrorCode(err) });
    return NextResponse.json({ error: "Could not publish stream event.", code: "REALTIME_ERROR" }, { status: 500 });
  }
}
