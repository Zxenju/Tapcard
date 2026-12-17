/**
 * Lightweight in-memory rate limiter and bot-detection helpers for public
 * scan and link-click tracking (zero external dependencies).
 */

interface BucketEntry {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, BucketEntry>();
const MAX_BUCKETS = 5000;

const BOT_USER_AGENT_REGEX =
  /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|twitterbot|whatsapp|slackbot|discordbot|telegrambot|linkedinbot|embedly|pinterest|lighthouse|headlesschrome|curl|wget|python-requests|go-http-client|axios|node-fetch/i;

function pruneExpired(now: number) {
  if (buckets.size <= MAX_BUCKETS) return;
  for (const [key, entry] of buckets) {
    if (entry.resetAt <= now) {
      buckets.delete(key);
    }
  }
  // If still oversized after pruning expired entries, clear oldest slice
  if (buckets.size > MAX_BUCKETS) {
    let removed = 0;
    const toRemove = buckets.size - MAX_BUCKETS;
    for (const key of buckets.keys()) {
      buckets.delete(key);
      removed++;
      if (removed >= toRemove) break;
    }
  }
}

/**
 * Fixed-window counter. Returns true if the request is allowed, false if rate-limited.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): boolean {
  const now = Date.now();
  pruneExpired(now);

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (existing.count >= limit) {
    return false;
  }

  existing.count += 1;
  return true;
}

export function getClientIp(headersList: Headers): string {
  const forwarded = headersList.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headersList.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

export function isAutomatedRequest(headersList: Headers): boolean {
  const purpose =
    headersList.get("purpose") ?? headersList.get("sec-purpose") ?? "";
  if (purpose.toLowerCase().includes("prefetch")) {
    return true;
  }
  if (headersList.get("next-router-prefetch") !== null) {
    return true;
  }
  const ua = headersList.get("user-agent") ?? "";
  if (!ua.trim()) return true;
  return BOT_USER_AGENT_REGEX.test(ua);
}
