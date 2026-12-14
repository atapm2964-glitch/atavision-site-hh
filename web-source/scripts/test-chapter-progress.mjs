import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeChapterProgress,
  parseChapterProgress,
  serializeChapterProgress,
} from "../src/utils/chapter-progress.mjs";
import { normalizeSearch } from "../src/utils/search.mjs";
import {
  applyStudyBackup,
  createStudyBackup,
  parseStudyBackup,
  readStudyBackupFile,
  MAX_STUDY_BACKUP_BYTES,
  STUDY_BACKUP_FORMAT,
  STUDY_LOG_STORAGE_KEY,
  FOCUS_COUNT_STORAGE_KEY,
  THEME_STORAGE_KEY,
} from "../src/utils/study-backup.mjs";
import { CHAPTER_PROGRESS_STORAGE_KEY } from "../src/utils/chapter-progress.mjs";
import {
  normalizeSavedFormulas,
  parseSavedFormulas,
  SAVED_FORMULAS_STORAGE_KEY,
  serializeSavedFormulas,
} from "../src/utils/saved-formulas.mjs";
import { normalizeReadingSize, parseReadingSize, READING_SIZE_STORAGE_KEY } from "../src/utils/reading-preferences.mjs";

const ids = new Set(["e10c1", "g12c5"]);

test("progress parser handles missing, malformed, and non-object storage values", () => {
  assert.deepEqual(parseChapterProgress(null, ids), {});
  assert.deepEqual(parseChapterProgress("", ids), {});
  assert.deepEqual(parseChapterProgress("{broken", ids), {});
  assert.deepEqual(parseChapterProgress("[\"reviewed\"]", ids), {});
  assert.deepEqual(parseChapterProgress("null", ids), {});
});

test("progress parser retains only known chapters and supported non-default states", () => {
  const stored = JSON.stringify({
    e10c1: "in-progress",
    g12c5: "reviewed",
    obsolete: "reviewed",
    e10c2: "reviewed",
    e10c1b: "not-started",
  });
  assert.deepEqual(parseChapterProgress(stored, ids), {
    e10c1: "in-progress",
    g12c5: "reviewed",
  });
});

test("normalization rejects arrays and untrusted state values", () => {
  assert.deepEqual(normalizeChapterProgress(["reviewed"], ids), {});
  assert.deepEqual(normalizeChapterProgress({ e10c1: "complete", g12c5: 1 }, ids), {});
});

test("serialization is stable, validates chapter ids, and omits default progress", () => {
  const encoded = serializeChapterProgress({
    g12c5: "reviewed",
    e10c1: "in-progress",
    obsolete: "reviewed",
    e10c2: "reviewed",
  }, ids);
  assert.equal(encoded, '{"e10c1":"in-progress","g12c5":"reviewed"}');
  assert.deepEqual(parseChapterProgress(encoded, ids), {
    e10c1: "in-progress",
    g12c5: "reviewed",
  });
});

test("search normalization supports Persian and Arabic forms, diacritics, and localized digits", () => {
  assert.equal(normalizeSearch("  يَك ١٢  "), "یک 12");
  assert.equal(normalizeSearch("یَک ۱۲"), "یک 12");
  assert.equal(normalizeSearch("Density   MODEL"), "density model");
});

test("study backup round-trips only approved local data and current schema", () => {
  const backupText = createStudyBackup({
    dailyLog: [{ date: "2025-02-03", checks: ["formula", "unknown", "formula"] }],
    focusCount: { date: "2025-02-03", count: 4 },
    chapterProgress: { e10c1: "reviewed", obsolete: "in-progress" },
    savedFormulas: ["density", "unknown", "density", "spring"],
    theme: "dark",
    readingSize: "larger",
  }, ids, new Date("2025-02-04T10:00:00.000Z"));
  const backup = parseStudyBackup(backupText, ids);
  assert.equal(backup.format, STUDY_BACKUP_FORMAT);
  assert.deepEqual(backup.dailyLog, [{ date: "2025-02-03", checks: ["formula"] }]);
  assert.deepEqual(backup.focusCount, { date: "2025-02-03", count: 4 });
  assert.deepEqual(backup.chapterProgress, { e10c1: "reviewed" });
  assert.deepEqual(backup.savedFormulas, ["density", "spring"]);
  assert.equal(backup.theme, "dark");
  assert.equal(backup.readingSize, "larger");
});

test("saved formula preferences accept known ids only and serialize deterministically", () => {
  assert.deepEqual(normalizeSavedFormulas(["wave", "nope", "wave", 5]), ["wave"]);
  assert.deepEqual(parseSavedFormulas('{"not":"an array"}'), []);
  assert.equal(serializeSavedFormulas(["spring", "density", "spring"]), '["density","spring"]');
});

test("version 1 study backups restore progress without overwriting newer preferences", () => {
  const values = new Map([
    [SAVED_FORMULAS_STORAGE_KEY, '["density"]'],
    [THEME_STORAGE_KEY, "dark"],
  ]);
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
  const legacy = parseStudyBackup(JSON.stringify({
    format: STUDY_BACKUP_FORMAT,
    version: 1,
    exportedAt: "2025-02-04T10:00:00.000Z",
    dailyLog: [],
    focusCount: { date: "2025-02-04", count: 1 },
    chapterProgress: {},
  }), ids);
  applyStudyBackup(storage, legacy, ids);
  assert.equal(values.get(SAVED_FORMULAS_STORAGE_KEY), '["density"]');
  assert.equal(values.get(THEME_STORAGE_KEY), "dark");
});

test("reading-size preferences use only the supported accessible scale settings", () => {
  assert.equal(normalizeReadingSize("large"), "large");
  assert.equal(normalizeReadingSize("larger"), "larger");
  assert.equal(normalizeReadingSize("unexpected"), "normal");
  assert.equal(parseReadingSize(null), "normal");
  assert.equal(READING_SIZE_STORAGE_KEY, "atavision-reading-size-v1");
});

test("version 2 backups restore theme and saved formulas without changing version 3 text size", () => {
  const values = new Map([[READING_SIZE_STORAGE_KEY, "larger"]]);
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
  const oldVersion = JSON.parse(createStudyBackup({
    dailyLog: [],
    focusCount: { date: "2025-02-04", count: 1 },
    chapterProgress: {},
    savedFormulas: ["wave"],
    theme: "light",
  }, ids));
  oldVersion.version = 2;
  delete oldVersion.readingSize;
  const backup = parseStudyBackup(JSON.stringify(oldVersion), ids);
  applyStudyBackup(storage, backup, ids);
  assert.equal(values.get(SAVED_FORMULAS_STORAGE_KEY), '["wave"]');
  assert.equal(values.get(THEME_STORAGE_KEY), "light");
  assert.equal(values.get(READING_SIZE_STORAGE_KEY), "larger");
});

test("legacy system-theme backup preferences migrate to the explicit light default", () => {
  const older = JSON.parse(createStudyBackup({
    dailyLog: [],
    focusCount: { date: "2025-02-04", count: 0 },
    chapterProgress: {},
    savedFormulas: [],
    theme: "light",
  }, ids));
  older.theme = "system";
  const backup = parseStudyBackup(JSON.stringify(older), ids);
  assert.equal(backup.theme, "light");
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
  applyStudyBackup(storage, backup, ids);
  assert.equal(values.get(THEME_STORAGE_KEY), "light");
});

test("study backup rejects invalid JSON, unsupported formats, and oversized payloads", () => {
  assert.throws(() => parseStudyBackup("{bad", ids), /valid JSON/);
  assert.throws(() => parseStudyBackup(JSON.stringify({ format: "other", version: 1 }), ids), /not supported/);
  assert.throws(() => parseStudyBackup(" ".repeat(128 * 1024 + 1), ids), /size limit/);
});

test("oversized selected backups are rejected before reading their contents", async () => {
  let readAttempted = false;
  const file = {
    size: MAX_STUDY_BACKUP_BYTES + 1,
    async text() {
      readAttempted = true;
      throw new Error("This content should not be read.");
    },
  };
  await assert.rejects(readStudyBackupFile(file, ids), /size limit/);
  assert.equal(readAttempted, false);
});

test("valid selected backup files are read and parsed", async () => {
  const content = createStudyBackup({
    dailyLog: [],
    focusCount: { date: "2025-02-04", count: 1 },
    chapterProgress: {},
  }, ids, new Date("2025-02-04T10:00:00.000Z"));
  const backup = await readStudyBackupFile({
    size: new TextEncoder().encode(content).byteLength,
    text: async () => content,
  }, ids);
  assert.equal(backup.version, 3);
  assert.equal(backup.focusCount.count, 1);
});

test("study backup caps history and discards invalid calendar dates and task keys", () => {
  const dailyLog = Array.from({ length: 100 }, (_, index) => {
    const date = new Date(Date.UTC(2025, 0, 1 + index)).toISOString().slice(0, 10);
    return { date, checks: ["model", "invalid"] };
  });
  dailyLog.push({ date: "2025-02-30", checks: ["formula"] });
  const backup = parseStudyBackup(createStudyBackup({ dailyLog }, ids, new Date("2025-05-01T00:00:00.000Z")), ids);
  assert.equal(backup.dailyLog.length, 90);
  assert.equal(backup.dailyLog[0].date, "2025-01-11");
  assert(backup.dailyLog.every((day) => day.checks.length === 1 && day.checks[0] === "model"));
});

test("restoring a study backup rolls back previous values if storage fails", () => {
  const values = new Map([
    [STUDY_LOG_STORAGE_KEY, "old-log"],
    [FOCUS_COUNT_STORAGE_KEY, "old-focus"],
    [CHAPTER_PROGRESS_STORAGE_KEY, "old-chapters"],
    [SAVED_FORMULAS_STORAGE_KEY, "old-formulas"],
    [THEME_STORAGE_KEY, "old-theme"],
    [READING_SIZE_STORAGE_KEY, "normal"],
  ]);
  let failOnce = true;
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      if (key === THEME_STORAGE_KEY && failOnce) {
        failOnce = false;
        throw new Error("quota");
      }
      values.set(key, value);
    },
    removeItem: (key) => values.delete(key),
  };
  const backup = parseStudyBackup(createStudyBackup({
    dailyLog: [{ date: "2025-02-03", checks: ["model"] }],
    focusCount: { date: "2025-02-03", count: 2 },
    chapterProgress: { e10c1: "in-progress" },
    savedFormulas: ["density"],
    theme: "dark",
    readingSize: "larger",
  }, ids), ids);
  assert.throws(() => applyStudyBackup(storage, backup, ids), /quota/);
  assert.equal(values.get(STUDY_LOG_STORAGE_KEY), "old-log");
  assert.equal(values.get(FOCUS_COUNT_STORAGE_KEY), "old-focus");
  assert.equal(values.get(CHAPTER_PROGRESS_STORAGE_KEY), "old-chapters");
  assert.equal(values.get(SAVED_FORMULAS_STORAGE_KEY), "old-formulas");
  assert.equal(values.get(THEME_STORAGE_KEY), "old-theme");
  assert.equal(values.get(READING_SIZE_STORAGE_KEY), "normal");
});

test("serialized prototype keys cannot override object behavior", () => {
  const encoded = '{"__proto__":"reviewed","constructor":"in-progress","e10c1":"reviewed"}';
  const parsed = parseChapterProgress(encoded, new Set(["__proto__", "constructor", "e10c1"]));
  assert.deepEqual(parsed, { e10c1: "reviewed" });
  assert.equal(Object.getPrototypeOf(parsed), Object.prototype);
});
