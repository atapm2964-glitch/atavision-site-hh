import {
  CHAPTER_PROGRESS_STORAGE_KEY,
  parseChapterProgress,
  serializeChapterProgress,
} from "./chapter-progress.mjs";
import {
  normalizeSavedFormulas,
  SAVED_FORMULAS_STORAGE_KEY,
  serializeSavedFormulas,
} from "./saved-formulas.mjs";
import { normalizeReadingSize, READING_SIZE_STORAGE_KEY } from "./reading-preferences.mjs";

export const STUDY_LOG_STORAGE_KEY = "atavision-study-log-v1";
export const FOCUS_COUNT_STORAGE_KEY = "atavision-focus-count-v1";
export const THEME_STORAGE_KEY = "theme";
export const STUDY_BACKUP_FORMAT = "atavision-study-backup";
export const STUDY_BACKUP_VERSION = 3;
export const MAX_STUDY_BACKUP_BYTES = 128 * 1024;

const TASK_IDS = new Set(["formula", "model", "practice"]);
const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

function isCalendarDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function normalizeDailyLog(value) {
  if (!Array.isArray(value)) return [];
  const days = new Map();
  for (const item of value) {
    if (!isRecord(item) || !isCalendarDate(item.date) || !Array.isArray(item.checks)) continue;
    const checks = [...new Set(item.checks.filter((id) => typeof id === "string" && TASK_IDS.has(id)))];
    if (checks.length) days.set(item.date, { date: item.date, checks });
  }
  return [...days.values()].sort((left, right) => left.date.localeCompare(right.date)).slice(-90);
}

function normalizeFocusCount(value, fallbackDate) {
  if (!isRecord(value) || !isCalendarDate(value.date) || !Number.isSafeInteger(value.count) || value.count < 0 || value.count > 100000) {
    return { date: fallbackDate, count: 0 };
  }
  return { date: value.date, count: value.count };
}

function normalizeTheme(value) {
  // Older backups may contain "system"; migrate that removed mode to the light default.
  return value === "dark" ? "dark" : "light";
}

export function createStudyBackup({ dailyLog, focusCount, chapterProgress, savedFormulas, theme, readingSize }, validChapterIds, now = new Date()) {
  const exportedAt = now.toISOString();
  const fallbackDate = exportedAt.slice(0, 10);
  return JSON.stringify({
    format: STUDY_BACKUP_FORMAT,
    version: STUDY_BACKUP_VERSION,
    exportedAt,
    dailyLog: normalizeDailyLog(dailyLog),
    focusCount: normalizeFocusCount(focusCount, fallbackDate),
    chapterProgress: parseChapterProgress(JSON.stringify(chapterProgress ?? {}), validChapterIds),
    savedFormulas: normalizeSavedFormulas(savedFormulas),
    theme: normalizeTheme(theme),
    readingSize: normalizeReadingSize(readingSize),
  }, null, 2);
}

export async function readStudyBackupFile(file, validChapterIds) {
  if (!file || !Number.isSafeInteger(file.size) || file.size < 0 || file.size > MAX_STUDY_BACKUP_BYTES) {
    throw new TypeError("Backup file is missing or exceeds the size limit.");
  }
  if (typeof file.text !== "function") throw new TypeError("Backup file cannot be read as text.");
  return parseStudyBackup(await file.text(), validChapterIds);
}

export function parseStudyBackup(serialized, validChapterIds) {
  if (typeof serialized !== "string" || new TextEncoder().encode(serialized).byteLength > MAX_STUDY_BACKUP_BYTES) {
    throw new TypeError("Backup file is missing or exceeds the size limit.");
  }
  let value;
  try {
    value = JSON.parse(serialized);
  } catch {
    throw new TypeError("Backup file is not valid JSON.");
  }
  if (!isRecord(value) || value.format !== STUDY_BACKUP_FORMAT || ![1, 2, STUDY_BACKUP_VERSION].includes(value.version)) {
    throw new TypeError("Backup format or version is not supported.");
  }
  const exportedAt = typeof value.exportedAt === "string" ? Date.parse(value.exportedAt) : Number.NaN;
  if (!Number.isFinite(exportedAt) || !Array.isArray(value.dailyLog) || !isRecord(value.focusCount)) {
    throw new TypeError("Backup file is missing required progress data.");
  }
  if (value.version >= 2 && (!Array.isArray(value.savedFormulas) || typeof value.theme !== "string")) {
    throw new TypeError("Backup file is missing site preferences.");
  }
  if (value.version >= 3 && typeof value.readingSize !== "string") {
    throw new TypeError("Backup file is missing reading preferences.");
  }
  const dailyLog = normalizeDailyLog(value.dailyLog);
  const focusCount = normalizeFocusCount(value.focusCount, new Date(exportedAt).toISOString().slice(0, 10));
  const chapterProgress = parseChapterProgress(JSON.stringify(value.chapterProgress ?? {}), validChapterIds);
  const common = { format: STUDY_BACKUP_FORMAT, version: value.version, exportedAt: new Date(exportedAt).toISOString(), dailyLog, focusCount, chapterProgress };
  if (value.version === 1) return common;
  const withSitePreferences = { ...common, savedFormulas: normalizeSavedFormulas(value.savedFormulas), theme: normalizeTheme(value.theme) };
  if (value.version === 2) return withSitePreferences;
  return { ...withSitePreferences, readingSize: normalizeReadingSize(value.readingSize) };
}

export function applyStudyBackup(storage, backup, validChapterIds) {
  const values = new Map([
    [STUDY_LOG_STORAGE_KEY, JSON.stringify(normalizeDailyLog(backup.dailyLog))],
    [FOCUS_COUNT_STORAGE_KEY, JSON.stringify(normalizeFocusCount(backup.focusCount, new Date().toISOString().slice(0, 10)))],
    [CHAPTER_PROGRESS_STORAGE_KEY, serializeChapterProgress(backup.chapterProgress, validChapterIds)],
  ]);
  if (backup.version >= 2) {
    values.set(SAVED_FORMULAS_STORAGE_KEY, serializeSavedFormulas(backup.savedFormulas));
    values.set(THEME_STORAGE_KEY, normalizeTheme(backup.theme));
  }
  if (backup.version >= 3) values.set(READING_SIZE_STORAGE_KEY, normalizeReadingSize(backup.readingSize));
  const previous = new Map([...values.keys()].map((key) => [key, storage.getItem(key)]));
  try {
    for (const [key, value] of values) storage.setItem(key, value);
  } catch (error) {
    for (const [key, value] of previous) {
      try {
        if (value === null) storage.removeItem(key);
        else storage.setItem(key, value);
      } catch {
        // Best-effort rollback if storage is unavailable or full.
      }
    }
    throw error;
  }
}
