export const CHAPTER_PROGRESS_STORAGE_KEY = "atavision:chapter-progress:v1";

const VALID_STATUSES = new Set(["in-progress", "reviewed"]);

export function normalizeChapterProgress(value, validChapterIds) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};

  const normalized = {};
  for (const [chapterId, status] of Object.entries(value)) {
    if (chapterId === "__proto__" || chapterId === "constructor" || chapterId === "prototype") continue;
    if (validChapterIds.has(chapterId) && VALID_STATUSES.has(status)) {
      normalized[chapterId] = status;
    }
  }
  return normalized;
}

export function parseChapterProgress(serialized, validChapterIds) {
  if (typeof serialized !== "string" || !serialized) return {};
  try {
    return normalizeChapterProgress(JSON.parse(serialized), validChapterIds);
  } catch {
    return {};
  }
}

export function serializeChapterProgress(value, validChapterIds) {
  const normalized = normalizeChapterProgress(value, validChapterIds);
  const ordered = Object.fromEntries(Object.entries(normalized).sort(([left], [right]) => left.localeCompare(right)));
  return JSON.stringify(ordered);
}
