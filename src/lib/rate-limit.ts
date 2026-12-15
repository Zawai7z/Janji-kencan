const rateMap = new Map<string, { count: number; start: number }>();

export function checkRateLimit(
  key: string,
  maxReq = 40,
  windowMs = 60 * 1000
): boolean {
  const now = Date.now();
  const entry = rateMap.get(key) ?? { count: 0, start: now };

  if (now - entry.start > windowMs) {
    entry.count = 1;
    entry.start = now;
  } else {
    entry.count += 1;
  }

  rateMap.set(key, entry);

  // Prevent unbounded growth in long-running containers
  if (rateMap.size > 5000) {
    for (const [k, v] of rateMap.entries()) {
      if (now - v.start > windowMs) rateMap.delete(k);
    }
  }

  return entry.count <= maxReq;
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip") || "unknown";
}

