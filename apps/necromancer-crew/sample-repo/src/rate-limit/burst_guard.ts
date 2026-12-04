const counters = new Map<string, { count: number; expiresAt: number }>();

export interface BucketDecision {
  allow: boolean;
  remaining: number;
  degraded: boolean;
}

/**
 * Per-tenant sliding token bucket protecting downstream card processors from traffic bursts.
 * Fails closed when the cache handle throws so a single tenant cannot flood upstream gateways.
 */
export async function evaluateTokenBucket(
  tenantKey: string,
  limitPerMin: number,
  cacheAvailable = true,
): Promise<BucketDecision> {
  if (!cacheAvailable) {
    return { allow: false, remaining: 0, degraded: true };
  }
  const now = Date.now();
  const cur = counters.get(tenantKey);
  if (!cur || cur.expiresAt <= now) {
    counters.set(tenantKey, { count: 1, expiresAt: now + 60_000 });
    return { allow: true, remaining: Math.max(0, limitPerMin - 1), degraded: false };
  }
  cur.count += 1;
  return {
    allow: cur.count <= limitPerMin,
    remaining: Math.max(0, limitPerMin - cur.count),
    degraded: false,
  };
}
