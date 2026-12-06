function legacyCopy(text: string): boolean {
  const body = document.body;
  if (!body || typeof document.execCommand !== "function") return false;

  const field = document.createElement("textarea");
  const previousFocus = document.activeElement;
  field.value = text;
  field.readOnly = true;
  field.tabIndex = -1;
  field.setAttribute("aria-hidden", "true");
  field.style.position = "fixed";
  field.style.opacity = "0";
  field.style.pointerEvents = "none";
  let attached = false;
  let copied = false;
  try {
    body.appendChild(field);
    attached = true;
    field.select();
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  } finally {
    if (attached) field.remove();
    if (previousFocus instanceof HTMLElement) {
      try {
        previousFocus.focus({ preventScroll: true });
      } catch {
        // Focus restoration is best-effort on older browsers.
      }
    }
  }
  return copied;
}

/** Copy only after a user action; use the legacy command as a local fallback. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (window.isSecureContext && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the local fallback when permission or API support is missing.
  }
  return legacyCopy(text);
}
