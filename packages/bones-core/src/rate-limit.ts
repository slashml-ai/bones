import type http from "node:http";

export interface RateLimitCheckResult {
  allowed: boolean;
  remaining: number;
  limit: number;
  resetInSec: number;
}

/**
 * Lightweight in-memory sliding-window IP rate limiter shared by all Bones
 * servers and the unified public gateway so live sandbox keys cannot be abused.
 */
export class SlidingWindowRateLimiter {
  private readonly hits = new Map<string, number[]>();
  private readonly maxHits: number;
  private readonly windowMs: number;

  public constructor(options: { maxHits: number; windowMs: number }) {
    this.maxHits = Math.max(1, options.maxHits);
    this.windowMs = Math.max(1_000, options.windowMs);
  }

  public check(key: string, now = Date.now()): RateLimitCheckResult {
    const cutoff = now - this.windowMs;
    const prev = (this.hits.get(key) ?? []).filter((ts) => ts > cutoff);
    if (prev.length >= this.maxHits) {
      const oldest = prev[0] ?? now;
      const resetInSec = Math.max(1, Math.ceil((oldest + this.windowMs - now) / 1000));
      this.hits.set(key, prev);
      return {
        allowed: false,
        remaining: 0,
        limit: this.maxHits,
        resetInSec,
      };
    }
    prev.push(now);
    this.hits.set(key, prev);

    // Bounded cleanup so long-lived public instances do not leak memory
    if (this.hits.size > 2048) {
      for (const [k, stamps] of this.hits.entries()) {
        const fresh = stamps.filter((ts) => ts > cutoff);
        if (fresh.length === 0) this.hits.delete(k);
        else this.hits.set(k, fresh);
      }
    }

    return {
      allowed: true,
      remaining: Math.max(0, this.maxHits - prev.length),
      limit: this.maxHits,
      resetInSec: Math.ceil(this.windowMs / 1000),
    };
  }
}

export function extractClientIp(req: http.IncomingMessage): string {
  const xff = req.headers["x-forwarded-for"];
  if (typeof xff === "string" && xff.trim()) {
    return xff.split(",")[0].trim();
  }
  const cf = req.headers["cf-connecting-ip"];
  if (typeof cf === "string" && cf.trim()) {
    return cf.trim();
  }
  return req.socket.remoteAddress ?? "127.0.0.1";
}
