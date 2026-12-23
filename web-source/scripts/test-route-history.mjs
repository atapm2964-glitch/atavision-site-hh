import assert from "node:assert/strict";
import test from "node:test";
import {
  RECENT_ROUTE_LIMIT,
  RECENT_ROUTE_STORAGE_KEY,
  clearRecentRouteHistory,
  normalizeRecentRouteKeys,
  readRecentRouteKeys,
  recordRecentRoute,
} from "../src/utils/route-history.mjs";

const allowed = ["home", "physics", "laboratory", "pages", "about", "contact"];

function memoryStorage(initial = null) {
  const values = new Map(initial === null ? [] : [[RECENT_ROUTE_STORAGE_KEY, initial]]);
  return {
    getItem(key) { return values.get(key) ?? null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); },
  };
}

test("recent route normalization keeps only unique known route keys and applies a small cap", () => {
  const value = ["physics", "unknown", "physics", "home", "laboratory", "pages", "about", "contact"];
  assert.deepEqual(normalizeRecentRouteKeys(value, allowed), ["physics", "home", "laboratory", "pages", "about"]);
  assert.equal(RECENT_ROUTE_LIMIT, 5);
  assert.deepEqual(normalizeRecentRouteKeys({ 0: "home" }, allowed), []);
});

test("malformed, invalid, and unavailable session storage degrades to an empty history", () => {
  assert.deepEqual(readRecentRouteKeys(memoryStorage("{"), allowed), []);
  assert.deepEqual(readRecentRouteKeys(memoryStorage(JSON.stringify(["javascript:", "missing"])), allowed), []);
  assert.deepEqual(readRecentRouteKeys(null, allowed), []);
  assert.deepEqual(readRecentRouteKeys({ getItem() { throw new Error("blocked"); } }, allowed), []);
});

test("recording a route promotes it, removes duplicates, caps entries, and rejects unknown routes", () => {
  const storage = memoryStorage(JSON.stringify(["physics", "laboratory", "home", "about", "contact"]));
  assert.deepEqual(recordRecentRoute(storage, "laboratory", allowed), ["laboratory", "physics", "home", "about", "contact"]);
  assert.deepEqual(recordRecentRoute(storage, "pages", allowed), ["pages", "laboratory", "physics", "home", "about"]);
  assert.deepEqual(recordRecentRoute(storage, "not-a-route", allowed), ["pages", "laboratory", "physics", "home", "about"]);
});

test("history can be cleared without affecting unrelated session data", () => {
  const storage = memoryStorage(JSON.stringify(["home", "physics"]));
  storage.setItem("unrelated", "keep");
  clearRecentRouteHistory(storage);
  assert.deepEqual(readRecentRouteKeys(storage, allowed), []);
  assert.equal(storage.getItem("unrelated"), "keep");
});
