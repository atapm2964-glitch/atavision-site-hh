export const ROUTE_BOOKMARK_STORAGE_KEY = "atavision:saved-routes:v1";
export const ROUTE_BOOKMARK_LIMIT = 12;

export function normalizeBookmarkedRouteKeys(value, allowedRouteKeys) {
  if (!Array.isArray(value)) return [];
  const allowed = new Set(allowedRouteKeys);
  const seen = new Set();
  const normalized = [];
  for (const key of value) {
    if (typeof key !== "string" || !allowed.has(key) || seen.has(key)) continue;
    seen.add(key);
    normalized.push(key);
    if (normalized.length === ROUTE_BOOKMARK_LIMIT) break;
  }
  return normalized;
}

export function readBookmarkedRouteKeys(storage, allowedRouteKeys) {
  if (!storage) return [];
  try {
    const serialized = storage.getItem(ROUTE_BOOKMARK_STORAGE_KEY);
    return normalizeBookmarkedRouteKeys(serialized ? JSON.parse(serialized) : [], allowedRouteKeys);
  } catch {
    return [];
  }
}

export function toggleBookmarkedRoute(storage, routeKey, allowedRouteKeys) {
  const allowed = new Set(allowedRouteKeys);
  const current = readBookmarkedRouteKeys(storage, allowedRouteKeys);
  if (!storage || !allowed.has(routeKey)) return { keys: current, saved: current.includes(routeKey), persisted: false };
  const saved = !current.includes(routeKey);
  const keys = normalizeBookmarkedRouteKeys(
    saved ? [routeKey, ...current] : current.filter((key) => key !== routeKey),
    allowedRouteKeys,
  );
  try {
    storage.setItem(ROUTE_BOOKMARK_STORAGE_KEY, JSON.stringify(keys));
    return { keys, saved, persisted: true };
  } catch {
    return { keys: current, saved: current.includes(routeKey), persisted: false };
  }
}

export function clearBookmarkedRoutes(storage) {
  if (!storage) return false;
  try {
    storage.removeItem(ROUTE_BOOKMARK_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
