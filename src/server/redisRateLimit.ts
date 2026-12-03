import type { RateLimitResult, RateLimiter } from './rateLimit';

// PUBLIC-HOOK: rate-limit — Placeholder distributed Redis rate limiter stub for multi-instance public deployments.
export class RedisRateLimiter implements RateLimiter {
  constructor(_options?: { url?: string; limitPerMin?: number; keyPrefix?: string }) {
    throw new Error('Redis limiter not configured');
  }

  async consume(_key: string): Promise<RateLimitResult> {
    throw new Error('Redis limiter not configured');
  }
}
