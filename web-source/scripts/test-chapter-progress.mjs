import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeChapterProgress,
  parseChapterProgress,
  serializeChapterProgress,
} from "../src/utils/chapter-progress.mjs";
import { normalizeSearch } from "../src/utils/search.mjs";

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

test("serialized prototype keys cannot override object behavior", () => {
  const encoded = '{"__proto__":"reviewed","constructor":"in-progress","e10c1":"reviewed"}';
  const parsed = parseChapterProgress(encoded, new Set(["__proto__", "constructor", "e10c1"]));
  assert.deepEqual(parsed, { e10c1: "reviewed" });
  assert.equal(Object.getPrototypeOf(parsed), Object.prototype);
});
