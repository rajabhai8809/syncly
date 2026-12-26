
const buckets = new Map();
const CLEANUP_INTERVAL_MS = 60_000;
let lastCleanupAt = 0;

function removeExpiredBuckets(now) {
  if (now - lastCleanupAt < CLEANUP_INTERVAL_MS) {
    return;
  }

  lastCleanupAt = now;

  for (const [key, bucket] of buckets) {
    if (now - bucket.startedAt >= bucket.windowMs) {
      buckets.delete(key);
    }
  }
}

export function rateLimitRequest(key, { max = 60, windowMs = 60_000 } = {}) {
  const safeKey = String(key || "anonymous");
  const now = Date.now();
  removeExpiredBuckets(now);
  const current = buckets.get(safeKey);

  if (!current || now - current.startedAt >= windowMs) {
    buckets.set(safeKey, { startedAt: now, count: 1, windowMs });
    return { allowed: true, retryAfterMs: 0 };
  }

  if (current.count >= max) {
    return {
      allowed: false,
      retryAfterMs: Math.max(250, windowMs - (now - current.startedAt)),
    };
  }

  current.count += 1;
  return { allowed: true, retryAfterMs: 0 };
}