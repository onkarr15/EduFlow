interface Bucket {
  count: number;
  resetAt: number;
}

const MAX_BUCKETS = 5_000;
const PRUNE_THRESHOLD = 500;
const buckets = new Map<string, Bucket>();

function pruneExpiredBuckets(now: number): void {
  for (const [key, bucket] of buckets) {
    if (now >= bucket.resetAt) {
      buckets.delete(key);
    }
  }
  // Hard cap to prevent unbounded memory growth under key-flooding abuse
  while (buckets.size >= MAX_BUCKETS) {
    const oldestKey = buckets.keys().next().value;
    if (oldestKey === undefined) break;
    buckets.delete(oldestKey);
  }
}

/**
 * Bounded in-memory rate limiter for single-instance/local use.
 * Automatically prunes expired windows and enforces a hard entry cap.
 * For multi-instance serverless deployments, replace with Redis/Upstash or Postgres.
 */
export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  if (buckets.size >= PRUNE_THRESHOLD) {
    pruneExpiredBuckets(now);
  }

  const current = buckets.get(key);

  if (!current || now >= current.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (current.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export function getRateLimitBucketCount(): number {
  return buckets.size;
}

export function resetRateLimitBuckets(): void {
  buckets.clear();
}
