import assert from "node:assert/strict";
import test from "node:test";
import {
  ROUTE_BOOKMARK_LIMIT,
  ROUTE_BOOKMARK_STORAGE_KEY,
  clearBookmarkedRoutes,
  normalizeBookmarkedRouteKeys,
  readBookmarkedRouteKeys,
  toggleBookmarkedRoute,
} from "../src/utils/route-bookmarks.mjs";

const allowed = ["home", "physics", "grade-10", "grade-11", "laboratory", "exams", "formulas", "pages"];

function memoryStorage(initial = null) {
  const values = new Map(initial === null ? [] : [[ROUTE_BOOKMARK_STORAGE_KEY, initial]]);
  return {
    getItem(key) { return values.get(key) ?? null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); },
  };
}

test("bookmark parsing accepts only known unique page keys and respects the cap", () => {
  assert.deepEqual(normalizeBookmarkedRouteKeys(["physics", "bad", "physics", "home", "grade-10"], allowed), ["physics", "home", "grade-10"]);
  assert.deepEqual(normalizeBookmarkedRouteKeys({ route: "home" }, allowed), []);
  assert.equal(ROUTE_BOOKMARK_LIMIT, 12);
});

test("saved page toggles promote new bookmarks and remove a page when toggled again", () => {
  const storage = memoryStorage(JSON.stringify(["home", "physics"]));
  assert.deepEqual(toggleBookmarkedRoute(storage, "laboratory", allowed), {
    keys: ["laboratory", "home", "physics"], saved: true, persisted: true,
  });
  assert.deepEqual(toggleBookmarkedRoute(storage, "home", allowed), {
    keys: ["laboratory", "physics"], saved: false, persisted: true,
  });
  assert.deepEqual(readBookmarkedRouteKeys(storage, allowed), ["laboratory", "physics"]);
});

test("malformed or disallowed saved route data is discarded", () => {
  assert.deepEqual(readBookmarkedRouteKeys(memoryStorage("{"), allowed), []);
  const storage = memoryStorage(JSON.stringify(["javascript:alert(1)", "missing-route"]));
  assert.deepEqual(readBookmarkedRouteKeys(storage, allowed), []);
  assert.equal(toggleBookmarkedRoute(storage, "missing-route", allowed).persisted, false);
});

test("storage failures do not claim that a bookmark was saved", () => {
  const blocked = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); }, removeItem() { throw new Error("blocked"); } };
  assert.equal(toggleBookmarkedRoute(blocked, "home", allowed).persisted, false);
  assert.equal(clearBookmarkedRoutes(blocked), false);
  assert.deepEqual(readBookmarkedRouteKeys(null, allowed), []);
});

test("clearing bookmarks removes only the saved-routes entry", () => {
  const storage = memoryStorage(JSON.stringify(["home"]));
  storage.setItem("theme", "dark");
  assert.equal(clearBookmarkedRoutes(storage), true);
  assert.deepEqual(readBookmarkedRouteKeys(storage, allowed), []);
  assert.equal(storage.getItem("theme"), "dark");
});
