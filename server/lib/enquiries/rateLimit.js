const buckets = new Map();

const WINDOW_MS = Number(process.env.ENQUIRY_RATE_WINDOW_MS || 10 * 60 * 1000);
const MAX_REQUESTS = Number(process.env.ENQUIRY_RATE_LIMIT || 5);

function pruneExpired(now) {
  if (buckets.size < 5000) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

/**
 * Lightweight in-memory IP throttle for a single Node/edge instance.
 * Swap for Redis/Upstash if the site scales horizontally.
 */
export function checkRateLimit(ip, { limit = MAX_REQUESTS, windowMs = WINDOW_MS } = {}) {
  const now = Date.now();
  const key = String(ip || 'unknown');
  const current = buckets.get(key);

  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    pruneExpired(now);
    return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
  }

  if (current.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  return { allowed: true, remaining: limit - current.count, retryAfterSeconds: 0 };
}
