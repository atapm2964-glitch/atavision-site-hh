export const ROUTE_BOOKMARK_STORAGE_KEY: string;
export const ROUTE_BOOKMARK_LIMIT: number;

export function normalizeBookmarkedRouteKeys<RouteKey extends string>(value: unknown, allowedRouteKeys: readonly RouteKey[]): RouteKey[];
export function readBookmarkedRouteKeys<RouteKey extends string>(storage: Pick<Storage, "getItem"> | null, allowedRouteKeys: readonly RouteKey[]): RouteKey[];
export function toggleBookmarkedRoute<RouteKey extends string>(storage: Pick<Storage, "getItem" | "setItem"> | null, routeKey: RouteKey, allowedRouteKeys: readonly RouteKey[]): { keys: RouteKey[]; saved: boolean; persisted: boolean };
export function clearBookmarkedRoutes(storage: Pick<Storage, "removeItem"> | null): boolean;
