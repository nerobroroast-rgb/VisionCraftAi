const windows = new Map<string, { count: number; resetAt: number }>();

export function allowRequest(key: string, limit = 3, intervalMs = 60_000) {
  const now = Date.now();
  if (windows.size >= 1_000) {
    for (const [candidate, window] of windows) {
      if (window.resetAt <= now) windows.delete(candidate);
    }
  }
  if (windows.size >= 5_000 && !windows.has(key)) return false;
  const current = windows.get(key);
  if (!current || current.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + intervalMs });
    return true;
  }
  if (current.count >= limit) return false;
  current.count += 1;
  return true;
}

export function requestKey(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}
