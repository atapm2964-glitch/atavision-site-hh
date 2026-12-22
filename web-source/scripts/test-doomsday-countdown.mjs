import test from "node:test";
import assert from "node:assert/strict";
import { getCountdownParts } from "../src/utils/doomsday-countdown.mjs";

const second = 1_000;
const minute = 60 * second;
const hour = 60 * minute;
const day = 24 * hour;

test("countdown splits remaining time into days, hours, minutes, and seconds", () => {
  assert.deepEqual(getCountdownParts(day + 2 * hour + 3 * minute + 45 * second + 900), {
    days: 1,
    hours: 2,
    minutes: 3,
    seconds: 45,
  });
});

test("countdown clamps expired or negative time to zero", () => {
  assert.deepEqual(getCountdownParts(0), { days: 0, hours: 0, minutes: 0, seconds: 0 });
  assert.deepEqual(getCountdownParts(-day), { days: 0, hours: 0, minutes: 0, seconds: 0 });
});
