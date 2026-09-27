/**
 * Typed provider errors. These NEVER carry secrets, keys, tokens, or raw
 * provider responses — only safe, user-displayable error codes.
 */

export class ProviderNotConfiguredError extends Error {
  readonly code = "PROVIDER_NOT_CONFIGURED";
  readonly service: string;
  readonly missingEnv: string[];

  constructor(service: string, missingEnv: string[] = []) {
    super(`Live ${service} provider is not configured.`);
    this.name = "ProviderNotConfiguredError";
    this.service = service;
    this.missingEnv = missingEnv;
  }
}

export class ProviderCallError extends Error {
  readonly code = "PROVIDER_CALL_FAILED";
  readonly service: string;
  readonly provider: string;
  readonly httpStatus?: number;

  /**
   * @param safeMessage MUST NOT contain API keys, tokens, credentials,
   * stack traces, or raw provider response bodies.
   */
  constructor(service: string, provider: string, safeMessage: string, httpStatus?: number) {
    super(safeMessage);
    this.name = "ProviderCallError";
    this.service = service;
    this.provider = provider;
    this.httpStatus = httpStatus;
  }
}

/** Returns true when an error is one of our typed provider errors. */
export function isProviderError(err: unknown): err is ProviderCallError | ProviderNotConfiguredError {
  return (
    err instanceof ProviderCallError ||
    err instanceof ProviderNotConfiguredError ||
    (typeof err === "object" && err !== null && "code" in err &&
      ((err as { code?: string }).code === "PROVIDER_NOT_CONFIGURED" ||
        (err as { code?: string }).code === "PROVIDER_CALL_FAILED"))
  );
}
