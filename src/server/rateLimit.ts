// PUBLIC-HOOK: rate-limit — Sliding-window rate limiter interface and single-instance in-memory implementation.
export interface RateLimitResult {
  allowed: boolean;
  retryAfterSec: number;
}

export interface RateLimiter {
  consume(key: string): Promise<RateLimitResult>;
}

export class InMemoryRateLimiter implements RateLimiter {
  private readonly limitPerMin: number;
  private readonly windowMs: number;
  private readonly nowFn: () => number;
  private readonly buckets = new Map<string, number[]>();

  constructor(options: { limitPerMin: number; windowMs?: number; nowFn?: () => number }) {
    this.limitPerMin = Math.max(1, options.limitPerMin);
    this.windowMs = options.windowMs ?? 60_000;
    this.nowFn = options.nowFn ?? (() => Date.now());
  }

  async consume(key: string): Promise<RateLimitResult> {
    const now = this.nowFn();
    const cutoff = now - this.windowMs;
    const existing = this.buckets.get(key) ?? [];
    const active = existing.filter((ts) => ts > cutoff);

    if (active.length >= this.limitPerMin) {
      this.buckets.set(key, active);
      const oldest = active[0];
      const retryAfterMs = Math.max(1000, oldest + this.windowMs - now);
      return {
        allowed: false,
        retryAfterSec: Math.ceil(retryAfterMs / 1000),
      };
    }

    active.push(now);
    this.buckets.set(key, active);

    // Opportunistic sweep to keep memory bounded on long-running servers
    if (this.buckets.size > 2000) {
      for (const [bucketKey, timestamps] of this.buckets.entries()) {
        if (timestamps.length === 0 || timestamps[timestamps.length - 1] <= cutoff) {
          this.buckets.delete(bucketKey);
        }
      }
    }

    return { allowed: true, retryAfterSec: 0 };
  }
}

export { RedisRateLimiter } from './redisRateLimit';
