import { PrismaClient } from "@prisma/client";

declare global {
  // eslint-disable-next-line no-var
  var __lbPrisma: PrismaClient | undefined;
}

const PRISMA_LOG_LEVELS: Array<"warn" | "error"> =
  process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"];

/**
 * Lazily creates (and caches) the shared PrismaClient singleton.
 *
 * BUILD-TIME SAFETY: the client is NEVER instantiated at module import.
 * `next build` imports route-handler modules while collecting page data — a
 * top-level `new PrismaClient()` would run during the build and throw
 * (`Environment variable not found: DATABASE_URL`, PrismaClientInitialization…)
 * whenever the build environment has no DATABASE_URL (e.g. the Vercel build
 * stage). Constructing here — on first use inside an actual request handler —
 * keeps every module import side-effect free while production API requests get
 * a normal, reused (warm) connection.
 */
export function getPrisma(): PrismaClient {
  const existing = globalThis.__lbPrisma;
  if (existing) return existing;
  const client = new PrismaClient({ log: PRISMA_LOG_LEVELS });
  globalThis.__lbPrisma = client;
  return client;
}

/**
 * Lazy accessor proxy so existing `import { prisma } from "@/lib/prisma"`
 * consumers keep working unchanged WITHOUT constructing the client at import
 * time. The underlying client is created on first property access, i.e. inside
 * a real API request, never during `next build`.
 */
export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, property) {
    const client = getPrisma();
    const value = Reflect.get(client, property, client);
    return typeof value === "function" ? (value as Function).bind(client) : value;
  },
});

