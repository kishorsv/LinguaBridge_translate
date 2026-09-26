/**
 * Reconnect Manager for LinguaBridge AI.
 * Handles exponential backoff, retry sequencing, and session restoration.
 */

export interface ReconnectConfig {
  maxAttempts?: number;
  initialDelayMs?: number;
  maxDelayMs?: number;
  backoffFactor?: number;
}

export class ReconnectManager {
  private attempts = 0;
  private maxAttempts: number;
  private initialDelayMs: number;
  private maxDelayMs: number;
  private backoffFactor: number;
  private timer: NodeJS.Timeout | null = null;
  private isReconnecting = false;

  constructor(config: ReconnectConfig = {}) {
    this.maxAttempts = config.maxAttempts ?? 5;
    this.initialDelayMs = config.initialDelayMs ?? 1000;
    this.maxDelayMs = config.maxDelayMs ?? 15000;
    this.backoffFactor = config.backoffFactor ?? 1.5;
  }

  public getAttemptCount(): number {
    return this.attempts;
  }

  public getIsReconnecting(): boolean {
    return this.isReconnecting;
  }

  /**
   * Schedules a reconnection attempt with exponential backoff.
   */
  public scheduleReconnect(
    reconnectAction: (attempt: number) => Promise<boolean>,
    onProgress?: (attempt: number, delayMs: number) => void,
    onMaxAttemptsReached?: () => void
  ): void {
    if (this.isReconnecting) return;

    this.attempts++;
    if (this.attempts > this.maxAttempts) {
      this.isReconnecting = false;
      onMaxAttemptsReached?.();
      return;
    }

    this.isReconnecting = true;
    const delay = Math.min(
      this.maxDelayMs,
      this.initialDelayMs * Math.pow(this.backoffFactor, this.attempts - 1)
    );

    onProgress?.(this.attempts, delay);

    this.timer = setTimeout(async () => {
      try {
        const success = await reconnectAction(this.attempts);
        if (success) {
          this.reset();
        } else {
          this.isReconnecting = false;
          this.scheduleReconnect(reconnectAction, onProgress, onMaxAttemptsReached);
        }
      } catch {
        this.isReconnecting = false;
        this.scheduleReconnect(reconnectAction, onProgress, onMaxAttemptsReached);
      }
    }, delay);
  }

  public reset(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.attempts = 0;
    this.isReconnecting = false;
  }
}
