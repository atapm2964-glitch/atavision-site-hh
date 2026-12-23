export const RECENT_ROUTE_STORAGE_KEY: string;
export const RECENT_ROUTE_LIMIT: number;

export function normalizeRecentRouteKeys(value: unknown, allowedRouteKeys: readonly string[]): string[];
export function readRecentRouteKeys(storage: Pick<Storage, "getItem"> | null, allowedRouteKeys: readonly string[]): string[];
export function recordRecentRoute(storage: Pick<Storage, "getItem" | "setItem"> | null, routeKey: string, allowedRouteKeys: readonly string[]): string[];
export function clearRecentRouteHistory(storage: Pick<Storage, "removeItem"> | null): void;
