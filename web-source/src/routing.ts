import routeManifest from "./site-routes.json";

export type PageKey = (typeof routeManifest)[number]["key"];
export const routes = routeManifest;

export function normalizePath(pathname = window.location.pathname): string {
  if (pathname === "/") return "/";
  return `${pathname.replace(/\/+$/, "")}/`;
}

export function pageKeyForPath(pathname = window.location.pathname): PageKey | null {
  const normalized = normalizePath(pathname);
  const localPath = normalized.replace(/^\/en(?=\/|$)/, "") || "/";
  return routes.find((route) => route.path === localPath)?.key ?? null;
}

export function pathFor(key: PageKey, english = /^\/en(?:\/|$)/.test(window.location.pathname)): string {
  const path = routes.find((route) => route.key === key)?.path ?? "/";
  return english ? (path === "/" ? "/en/" : `/en${path}`) : path;
}

export function gradePath(grade: 10 | 11 | 12, english = /^\/en(?:\/|$)/.test(window.location.pathname)): string {
  return pathFor(`grade-${grade}` as PageKey, english);
}

export function labPath(experiment?: string, english = /^\/en(?:\/|$)/.test(window.location.pathname)): string {
  const base = pathFor("laboratory", english);
  return experiment ? `${base}?experiment=${encodeURIComponent(experiment)}#lab-simulations` : base;
}
