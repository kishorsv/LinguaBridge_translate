import { describe, it, expect, vi } from 'vitest';
import { ReconnectManager } from '../server/realtime/reconnect-manager';

describe('ReconnectManager', () => {
  it('manages retry attempts with exponential backoff', async () => {
    vi.useFakeTimers();
    const manager = new ReconnectManager({
      maxAttempts: 3,
      initialDelayMs: 100,
      maxDelayMs: 1000,
      backoffFactor: 2,
    });

    let attemptCount = 0;
    const progressFn = vi.fn();

    manager.scheduleReconnect(
      async (attempt) => {
        attemptCount = attempt;
        return attempt === 2; // Succeed on attempt 2
      },
      progressFn
    );

    // Initial scheduled attempt
    expect(progressFn).toHaveBeenCalledWith(1, 100);

    // Fast-forward timer for attempt 1
    await vi.advanceTimersByTimeAsync(110);
    expect(attemptCount).toBe(1);

    // Fast-forward for attempt 2 (delay: 100 * 2 = 200ms)
    await vi.advanceTimersByTimeAsync(210);
    expect(attemptCount).toBe(2);

    expect(manager.getIsReconnecting()).toBe(false);
    vi.useRealTimers();
  });
});
