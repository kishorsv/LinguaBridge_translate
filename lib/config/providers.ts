// ==============================================================================
// SERVER-ONLY provider configuration. Never import this module from a client
// component — it reads secret environment variables.
//
// Responsibilities:
//   1. Resolve the selected provider per service (DB override -> env -> demo).
//   2. Validate required credentials (PROVIDER_NOT_CONFIGURED when missing).
//   3. Instantiate providers with injected credentials (keys never leave here).
//   4. Expose public-safe status info (masked keys only) for admin/health APIs.
// ==============================================================================

import {
  DemoSpeechProvider,
  GoogleSpeechProvider,
  OpenAISpeechProvider,
  AzureSpeechProvider,
  type ISpeechProvider,
} from "../../services/speech/SpeechProvider.ts";
import {
  DemoTranslationProvider,
  GoogleTranslationProvider,
  OpenAITranslationProvider,
  AzureTranslationProvider,
  type ITranslationProvider,
} from "../../services/translation/TranslationProvider.ts";
import {
  DemoTTSProvider,
  GoogleTTSProvider,
  OpenAITTSProvider,
  AzureTTSProvider,
  type ITTSProvider,
} from "../../services/tts/TTSProvider.ts";
import { ProviderNotConfiguredError, ProviderCallError } from "../providerErrors.ts";
import { safeErrorCode } from "../logger.ts";

export type ProviderVendor = "GOOGLE" | "OPENAI" | "AZURE";
export type ServiceType = "SPEECH" | "TRANSLATION" | "TTS";
export type ProviderMode = "live" | "demo";

export interface ProviderStatus {
  service: ServiceType;
  /** Selected vendor, or "DEMO" when running without credentials. */
  provider: ProviderVendor | "DEMO";
  mode: ProviderMode;
  configured: boolean;
  missingEnv: string[];
  /** Masked key display (e.g. "sk-p••••••••49B2") — never the real value. */
  maskedKey: string | null;
  /** Where the selection came from: env default or admin DB override. */
  source: "env" | "db" | "default";
}

/** Required env vars per vendor+service. Empty values mean "not configured". */
const REQUIRED_ENV: Record<ServiceType, Record<ProviderVendor, string[]>> = {
  SPEECH: {
    GOOGLE: ["GOOGLE_TRANSLATE_API_KEY"],
    OPENAI: ["OPENAI_API_KEY"],
    AZURE: ["AZURE_SPEECH_KEY", "AZURE_SPEECH_REGION"],
  },
  TRANSLATION: {
    GOOGLE: ["GOOGLE_TRANSLATE_API_KEY"],
    OPENAI: ["OPENAI_API_KEY"],
    AZURE: ["AZURE_TRANSLATOR_KEY", "AZURE_TRANSLATOR_REGION"],
  },
  TTS: {
    GOOGLE: ["GOOGLE_TRANSLATE_API_KEY"],
    OPENAI: ["OPENAI_API_KEY"],
    AZURE: ["AZURE_SPEECH_KEY", "AZURE_SPEECH_REGION"],
  },
};

const SERVICE_ENV_KEY: Record<ServiceType, string> = {
  SPEECH: "SPEECH_PROVIDER",
  TRANSLATION: "TRANSLATION_PROVIDER",
  TTS: "TTS_PROVIDER",
};

/** Mask a secret for display. Never returns anything usable. */
export function maskSecret(value: string | undefined): string | null {
  if (!value || !value.trim()) return null;
  const v = value.trim();
  if (v.length <= 8) return "••••••••";
  return `${v.slice(0, 4)}••••••••${v.slice(-4)}`;
}

function normalizeVendor(raw: string | undefined): ProviderVendor | null {
  if (!raw) return null;
  switch (raw.trim().toLowerCase()) {
    case "google":
      return "GOOGLE";
    case "openai":
      return "OPENAI";
    case "azure":
      return "AZURE";
    default:
      return null;
  }
}

function missingEnvFor(service: ServiceType, vendor: ProviderVendor): string[] {
  return REQUIRED_ENV[service][vendor].filter((key) => {
    const value = process.env[key];
    return !value || !value.trim();
  });
}

// --- Admin DB overrides (runtime provider switching) -------------------------

interface RuntimeOverride {
  vendor: ProviderVendor;
  source: "db";
}

const OVERRIDE_CACHE_MS = 15_000;
const GLOBAL_KEY = "__linguabridge_provider_overrides__";
const g = globalThis as typeof globalThis & {
  [GLOBAL_KEY]?: { cache: Map<ServiceType, RuntimeOverride | null>; fetchedAt: number };
};
const overrideState =
  g[GLOBAL_KEY] || (g[GLOBAL_KEY] = { cache: new Map(), fetchedAt: 0 });

async function getRuntimeOverride(service: ServiceType): Promise<RuntimeOverride | null> {
  const now = Date.now();
  if (now - overrideState.fetchedAt < OVERRIDE_CACHE_MS && overrideState.cache.has(service)) {
    return overrideState.cache.get(service) ?? null;
  }
  overrideState.fetchedAt = now;
  overrideState.cache.clear();

  try {
    // Dynamic import keeps this module loadable outside Next.js (e.g. tests).
    const { prisma } = await import("../prisma.ts");
    const rows = await prisma.providerSetting.findMany();
    for (const row of rows) {
      const vendor = normalizeVendor(row.provider);
      if (!vendor) continue;
      if (row.service === "SPEECH" || row.service === "TRANSLATION" || row.service === "TTS") {
        overrideState.cache.set(row.service, { vendor, source: "db" });
      }
    }
  } catch {
    // DB unavailable -> fall back to env-only configuration. Never crash.
  }

  return overrideState.cache.get(service) ?? null;
}

export async function setRuntimeProvider(
  service: ServiceType,
  vendor: ProviderVendor,
  updatedBy?: string
): Promise<void> {
  const { prisma } = await import("../prisma.ts");
  await prisma.providerSetting.upsert({
    where: { service },
    create: { service, provider: vendor, updatedBy: updatedBy ?? null },
    update: { provider: vendor, updatedBy: updatedBy ?? null },
  });
  overrideState.cache.clear();
  overrideState.fetchedAt = 0;
}

export async function clearRuntimeProvider(service: ServiceType): Promise<void> {
  const { prisma } = await import("../prisma.ts");
  await prisma.providerSetting.deleteMany({ where: { service } });
  overrideState.cache.clear();
  overrideState.fetchedAt = 0;
}

// --- Resolution --------------------------------------------------------------

export async function resolveProviderSelection(
  service: ServiceType
): Promise<{ vendor: ProviderVendor | "DEMO"; source: "env" | "db" | "default" }> {
  const override = await getRuntimeOverride(service);
  if (override) return { vendor: override.vendor, source: "db" };

  const fromEnv = normalizeVendor(process.env[SERVICE_ENV_KEY[service]]);
  if (fromEnv) return { vendor: fromEnv, source: "env" };

  return { vendor: "DEMO", source: "default" };
}

export async function getProviderStatus(service: ServiceType): Promise<ProviderStatus> {
  const { vendor, source } = await resolveProviderSelection(service);

  if (vendor === "DEMO") {
    return {
      service,
      provider: "DEMO",
      mode: "demo",
      configured: false,
      missingEnv: [SERVICE_ENV_KEY[service]],
      maskedKey: null,
      source,
    };
  }

  const missing = missingEnvFor(service, vendor);
  const configured = missing.length === 0;

  // Masked display derived WITHOUT exposing the raw value.
  let maskedKey: string | null = null;
  if (configured) {
    const firstKey = REQUIRED_ENV[service][vendor][0];
    maskedKey = maskSecret(process.env[firstKey]?.trim());
  }

  return {
    service,
    provider: vendor,
    mode: configured ? "live" : "demo",
    configured,
    missingEnv: missing,
    maskedKey,
    source,
  };
}

export async function isServiceLive(service: ServiceType): Promise<boolean> {
  const status = await getProviderStatus(service);
  return status.mode === "live";
}

// --- Factories (never throw; fall back to Demo) ------------------------------

export async function getSpeechProvider(): Promise<ISpeechProvider> {
  const { vendor } = await resolveProviderSelection("SPEECH");
  const missing = vendor === "DEMO" ? [] : missingEnvFor("SPEECH", vendor);
  if (vendor === "DEMO" || missing.length > 0) return new DemoSpeechProvider();

  switch (vendor) {
    case "GOOGLE":
      return new GoogleSpeechProvider(process.env.GOOGLE_TRANSLATE_API_KEY!.trim());
    case "OPENAI":
      return new OpenAISpeechProvider(process.env.OPENAI_API_KEY!.trim());
    case "AZURE":
      return new AzureSpeechProvider(
        process.env.AZURE_SPEECH_KEY!.trim(),
        process.env.AZURE_SPEECH_REGION!.trim()
      );
  }
}

export async function getTranslationProvider(): Promise<ITranslationProvider> {
  const { vendor } = await resolveProviderSelection("TRANSLATION");
  const missing = vendor === "DEMO" ? [] : missingEnvFor("TRANSLATION", vendor);
  if (vendor === "DEMO" || missing.length > 0) return new DemoTranslationProvider();

  switch (vendor) {
    case "GOOGLE":
      return new GoogleTranslationProvider(process.env.GOOGLE_TRANSLATE_API_KEY!.trim());
    case "OPENAI":
      return new OpenAITranslationProvider(process.env.OPENAI_API_KEY!.trim());
    case "AZURE":
      return new AzureTranslationProvider(
        process.env.AZURE_TRANSLATOR_KEY!.trim(),
        process.env.AZURE_TRANSLATOR_REGION!.trim()
      );
  }
}

export async function getTTSProvider(): Promise<ITTSProvider> {
  const { vendor } = await resolveProviderSelection("TTS");
  const missing = vendor === "DEMO" ? [] : missingEnvFor("TTS", vendor);
  if (vendor === "DEMO" || missing.length > 0) return new DemoTTSProvider();

  switch (vendor) {
    case "GOOGLE":
      return new GoogleTTSProvider(process.env.GOOGLE_TRANSLATE_API_KEY!.trim());
    case "OPENAI":
      return new OpenAITTSProvider(process.env.OPENAI_API_KEY!.trim());
    case "AZURE":
      return new AzureTTSProvider(
        process.env.AZURE_SPEECH_KEY!.trim(),
        process.env.AZURE_SPEECH_REGION!.trim()
      );
  }
}

// --- Health checks (REAL server-side probes only) ----------------------------

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(
        () => reject(new ProviderCallError("HEALTH", "UNKNOWN", "Health check timed out.")),
        timeoutMs
      )
    ),
  ]);
}

export interface ServiceHealthResult {
  service: ServiceType;
  provider: ProviderVendor | "DEMO";
  mode: ProviderMode;
  status: "operational" | "demo_mode" | "unavailable";
  ok: boolean;
  latencyMs: number;
  errorCode: string | null;
}

export async function checkServiceHealth(service: ServiceType): Promise<ServiceHealthResult> {
  const selection = await resolveProviderSelection(service);
  const status = await getProviderStatus(service);

  if (selection.vendor === "DEMO" || !status.configured) {
    return {
      service,
      provider: selection.vendor,
      mode: "demo",
      status: "demo_mode",
      ok: true,
      latencyMs: 0,
      errorCode: status.configured ? null : "PROVIDER_NOT_CONFIGURED",
    };
  }

  const started = Date.now();
  try {
    const provider =
      service === "SPEECH"
        ? await getSpeechProvider()
        : service === "TRANSLATION"
        ? await getTranslationProvider()
        : await getTTSProvider();
    await withTimeout(provider.healthCheck(), 8_000);
    return {
      service,
      provider: selection.vendor,
      mode: "live",
      status: "operational",
      ok: true,
      latencyMs: Date.now() - started,
      errorCode: null,
    };
  } catch (err) {
    return {
      service,
      provider: selection.vendor,
      mode: "live",
      status: "unavailable",
      ok: false,
      latencyMs: Date.now() - started,
      errorCode: safeErrorCode(err),
    };
  }
}

/** Public-safe snapshot (no secrets) for the /api/config endpoint. */
export async function getPublicProviderConfig() {
  const [speech, translation, tts] = await Promise.all([
    getProviderStatus("SPEECH"),
    getProviderStatus("TRANSLATION"),
    getProviderStatus("TTS"),
  ]);
  const demoMode = [speech, translation, tts].some((s) => s.mode === "demo");
  return {
    demoMode,
    services: {
      SPEECH: { provider: speech.provider, mode: speech.mode, configured: speech.configured },
      TRANSLATION: { provider: translation.provider, mode: translation.mode, configured: translation.configured },
      TTS: { provider: tts.provider, mode: tts.mode, configured: tts.configured },
    },
    realtime: { transport: "sse" as const },
  };
}

export { ProviderNotConfiguredError };

