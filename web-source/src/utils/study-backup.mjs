import {
  CHAPTER_PROGRESS_STORAGE_KEY,
  parseChapterProgress,
  serializeChapterProgress,
} from "./chapter-progress.mjs";

export const STUDY_LOG_STORAGE_KEY = "atavision-study-log-v1";
export const FOCUS_COUNT_STORAGE_KEY = "atavision-focus-count-v1";
export const STUDY_BACKUP_FORMAT = "atavision-study-backup";
export const STUDY_BACKUP_VERSION = 1;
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

export function createStudyBackup({ dailyLog, focusCount, chapterProgress }, validChapterIds, now = new Date()) {
  const exportedAt = now.toISOString();
  const fallbackDate = exportedAt.slice(0, 10);
  return JSON.stringify({
    format: STUDY_BACKUP_FORMAT,
    version: STUDY_BACKUP_VERSION,
    exportedAt,
    dailyLog: normalizeDailyLog(dailyLog),
    focusCount: normalizeFocusCount(focusCount, fallbackDate),
    chapterProgress: parseChapterProgress(JSON.stringify(chapterProgress ?? {}), validChapterIds),
  }, null, 2);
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
  if (!isRecord(value) || value.format !== STUDY_BACKUP_FORMAT || value.version !== STUDY_BACKUP_VERSION) {
    throw new TypeError("Backup format or version is not supported.");
  }
  const exportedAt = typeof value.exportedAt === "string" ? Date.parse(value.exportedAt) : Number.NaN;
  if (!Number.isFinite(exportedAt) || !Array.isArray(value.dailyLog) || !isRecord(value.focusCount)) {
    throw new TypeError("Backup file is missing required progress data.");
  }
  const dailyLog = normalizeDailyLog(value.dailyLog);
  const focusCount = normalizeFocusCount(value.focusCount, new Date(exportedAt).toISOString().slice(0, 10));
  const chapterProgress = parseChapterProgress(JSON.stringify(value.chapterProgress ?? {}), validChapterIds);
  return { format: STUDY_BACKUP_FORMAT, version: STUDY_BACKUP_VERSION, exportedAt: new Date(exportedAt).toISOString(), dailyLog, focusCount, chapterProgress };
}

export function applyStudyBackup(storage, backup, validChapterIds) {
  const values = new Map([
    [STUDY_LOG_STORAGE_KEY, JSON.stringify(normalizeDailyLog(backup.dailyLog))],
    [FOCUS_COUNT_STORAGE_KEY, JSON.stringify(normalizeFocusCount(backup.focusCount, new Date().toISOString().slice(0, 10)))],
    [CHAPTER_PROGRESS_STORAGE_KEY, serializeChapterProgress(backup.chapterProgress, validChapterIds)],
  ]);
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
