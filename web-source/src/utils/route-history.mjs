export const RECENT_ROUTE_STORAGE_KEY = "atavision:recent-routes:v1";
export const RECENT_ROUTE_LIMIT = 5;

export function normalizeRecentRouteKeys(value, allowedRouteKeys) {
  if (!Array.isArray(value)) return [];
  const allowed = new Set(allowedRouteKeys);
  const seen = new Set();
  const normalized = [];
  for (const key of value) {
    if (typeof key !== "string" || !allowed.has(key) || seen.has(key)) continue;
    seen.add(key);
    normalized.push(key);
    if (normalized.length === RECENT_ROUTE_LIMIT) break;
  }
  return normalized;
}

export function readRecentRouteKeys(storage, allowedRouteKeys) {
  if (!storage) return [];
  try {
    const serialized = storage.getItem(RECENT_ROUTE_STORAGE_KEY);
    return normalizeRecentRouteKeys(serialized ? JSON.parse(serialized) : [], allowedRouteKeys);
  } catch {
    return [];
  }
}

export function recordRecentRoute(storage, routeKey, allowedRouteKeys) {
  const allowed = new Set(allowedRouteKeys);
  if (!allowed.has(routeKey)) return readRecentRouteKeys(storage, allowedRouteKeys);
  const recent = normalizeRecentRouteKeys([
    routeKey,
    ...readRecentRouteKeys(storage, allowedRouteKeys).filter((key) => key !== routeKey),
  ], allowedRouteKeys);
  if (storage) {
    try {
      storage.setItem(RECENT_ROUTE_STORAGE_KEY, JSON.stringify(recent));
    } catch {
      // Recent-page navigation is optional when session storage is unavailable.
    }
  }
  return recent;
}

export function clearRecentRouteHistory(storage) {
  if (!storage) return;
  try {
    storage.removeItem(RECENT_ROUTE_STORAGE_KEY);
  } catch {
    // The current page remains usable when storage is unavailable.
  }
}
