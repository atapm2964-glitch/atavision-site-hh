export function isEnglish(): boolean {
  return typeof window !== "undefined" && /^\/en(?:\/|$)/.test(window.location.pathname);
}

export function tr(persian: string, english: string): string {
  return isEnglish() ? english : persian;
}
