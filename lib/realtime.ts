/**
 * Lightweight in-memory realtime event bus backing the SSE channel
 * (GET/POST /api/speech/stream). Suitable for single-node deployments;
 * swap for Redis pub/sub when scaling horizontally.
 *
 * Event protocol:
 *   connected | speech_started | speech_stopped |
 *   interim_transcript | final_transcript | error | ping
 */

export type RealtimeEventType =
  | "connected"
  | "speech_started"
  | "speech_stopped"
  | "interim_transcript"
  | "final_transcript"
  | "error"
  | "ping";

export interface RealtimeEvent {
  type: RealtimeEventType;
  streamId: string;
  data?: Record<string, unknown>;
  ts: string;
}

type Subscriber = (event: RealtimeEvent) => void;

const GLOBAL_KEY = "__linguabridge_realtime_bus__";

interface BusState {
  subscribers: Map<string, Set<Subscriber>>;
  history: Map<string, RealtimeEvent[]>;
}

const g = globalThis as typeof globalThis & { [GLOBAL_KEY]?: BusState };

const bus: BusState =
  g[GLOBAL_KEY] ||
  (g[GLOBAL_KEY] = {
    subscribers: new Map(),
    history: new Map(),
  });

export function publishRealtimeEvent(streamId: string, type: RealtimeEventType, data?: Record<string, unknown>): RealtimeEvent {
  const event: RealtimeEvent = {
    type,
    streamId,
    data: data ? { ...data } : undefined,
    ts: new Date().toISOString(),
  };

  const subs = bus.subscribers.get(streamId);
  if (subs) {
    subs.forEach((sub) => {
      try {
        sub(event);
      } catch {
        // A broken subscriber must never break the publisher.
      }
    });
  }

  const history = bus.history.get(streamId) ?? [];
  history.push(event);
  if (history.length > 50) history.shift();
  bus.history.set(streamId, history);

  return event;
}

export function subscribeToStream(streamId: string, subscriber: Subscriber): () => void {
  const subs = bus.subscribers.get(streamId) ?? new Set<Subscriber>();
  subs.add(subscriber);
  bus.subscribers.set(streamId, subs);

  return () => {
    subs.delete(subscriber);
    if (subs.size === 0) {
      bus.subscribers.delete(streamId);
      // Allow short grace period consumers to still read history.
      setTimeout(() => bus.history.delete(streamId), 60_000).unref?.();
    }
  };
}

export function getRecentEvents(streamId: string): RealtimeEvent[] {
  return [...(bus.history.get(streamId) ?? [])];
}

export function activeStreamCount(): number {
  return bus.subscribers.size;
}

/**
 * REAL self-test of the realtime channel: publishes a ping on a scratch
 * stream and awaits delivery through an actual subscription.
 * Returns latency in ms, or null when the roundtrip failed.
 */
export async function verifyRealtimeChannel(timeoutMs = 2000): Promise<number | null> {
  const probeId = `health_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  const started = Date.now();

  return new Promise<number | null>((resolve) => {
    let settled = false;
    const unsubscribe = subscribeToStream(probeId, (event) => {
      if (!settled && event.type === "ping") {
        settled = true;
        clearTimeout(timer);
        unsubscribe();
        resolve(Date.now() - started);
      }
    });

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        unsubscribe();
        resolve(null);
      }
    }, timeoutMs);

    publishRealtimeEvent(probeId, "ping", { probe: true });
  });
}
