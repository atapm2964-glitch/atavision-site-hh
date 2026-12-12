export const READING_SIZE_STORAGE_KEY = "atavision-reading-size-v1";
const VALID_READING_SIZES = new Set(["normal", "large", "larger"]);

export function normalizeReadingSize(value) {
  return typeof value === "string" && VALID_READING_SIZES.has(value) ? value : "normal";
}

export function parseReadingSize(serialized) {
  return normalizeReadingSize(serialized);
}
