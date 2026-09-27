import { NextRequest, NextResponse } from "next/server";

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

const store: RateLimitStore = {};

export interface RateLimitConfig {
  limit: number; // max requests per window
  windowMs: number; // window size in milliseconds
}

export function checkRateLimit(
  req: NextRequest,
  config: RateLimitConfig = { limit: 60, windowMs: 60000 }
): { allowed: boolean; remaining: number; reset: number } {
  return checkRateLimitWithIdentifier(clientIdentifier(req), config);
}

/** Best-effort client identifier from proxy headers. */
export function clientIdentifier(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "anonymous_client"
  );
}

/** Rate limiting keyed by an explicit identifier (userId or client IP). */
export function checkRateLimitWithIdentifier(
  identifier: string,
  config: RateLimitConfig = { limit: 60, windowMs: 60000 }
): { allowed: boolean; remaining: number; reset: number } {
  const now = Date.now();
  const entry = store[identifier];

  if (!entry || now > entry.resetTime) {
    store[identifier] = {
      count: 1,
      resetTime: now + config.windowMs,
    };
    return {
      allowed: true,
      remaining: config.limit - 1,
      reset: Math.ceil((now + config.windowMs - now) / 1000),
    };
  }

  if (entry.count >= config.limit) {
    return {
      allowed: false,
      remaining: 0,
      reset: Math.ceil((entry.resetTime - now) / 1000),
    };
  }

  entry.count += 1;
  return {
    allowed: true,
    remaining: config.limit - entry.count,
    reset: Math.ceil((entry.resetTime - now) / 1000),
  };
}

export function rateLimitResponse(resetSec: number): NextResponse {
  return NextResponse.json(
    {
      error: "Too Many Requests",
      message: `Rate limit exceeded. Please retry in ${resetSec} seconds.`,
      code: "RATE_LIMITED",
    },
    {
      status: 429,
      headers: {
        "Retry-After": resetSec.toString(),
      },
    }
  );
}

