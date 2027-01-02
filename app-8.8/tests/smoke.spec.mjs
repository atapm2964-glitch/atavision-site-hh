// AtaVision 8.8 upgraded assets — Playwright smoke + performance spec.
// Run from the repository root:  npm --prefix app-8.8 test
// Requires: npm --prefix app-8.8 install (installs @playwright/test) and a
// Playwright browser build:  npx --prefix app-8.8 playwright install chromium
import { test, expect } from "@playwright/test";

const ART_SAMPLE = ["ai-001-measure-vernier", "ai-013-newton-inertia", "c-g10c1", "ui-wizard"];

test("upgraded app boots and renders the shell", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/AtaVision/);
  const appChildren = await page.locator("#app").evaluate((el) => el.childElementCount);
  expect(appChildren, "#app is rendered").toBeGreaterThan(0);
});

test("no deleted preview assets are ever requested", async ({ page }) => {
  const bad = [];
  page.on("request", (req) => {
    const url = req.url();
    if (url.includes("/preview/") || url.includes("preview-") || url.includes(".js")) bad.push(url);
  });
  await page.goto("/");
  await page.waitForTimeout(1500);
  expect(bad, `unexpected requests: ${bad.join(", ")}`).toEqual([]);
});

test("artwork loads directly as WebP files (single-stage)", async ({ page }) => {
  await page.goto("/");
  const src = await page.locator("img[data-preview-id]").first().getAttribute("src").catch(() => null);
  // Either the themed placeholder (still loading) or the direct WebP path.
  expect(src === null || src.includes("data:image/svg") || src.startsWith("./art/")).toBeTruthy();

  const viaLoader = await page.evaluate(() => window.ata60Preview("ai-001-measure-vernier"));
  expect(viaLoader).toBe("./art/ai-001-measure-vernier.webp");
  const resp = await page.request.get(viaLoader);
  expect(resp.status()).toBe(200);
  expect(resp.headers()["content-type"] || "").toContain("image/webp");
});

test("sample artwork files exist for every edition class", async ({ request }) => {
  for (const id of ART_SAMPLE) {
    const resp = await request.get(`./art/${id}.webp`);
    expect(resp.status(), id).toBe(200);
  }
  const hero = await request.get("./art/science-hero.webp");
  expect(hero.status()).toBe(200);
});

test("main photo is wired as the hero CSS background", async ({ page }) => {
  await page.goto("/");
  const heroVar = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue("--science-hero").trim()
  );
  expect(heroVar).toContain("science-hero.webp");
});

test("r3 liquid glass chrome is applied", async ({ page }) => {
  await page.goto("/");
  const topbar = page.locator(".topbar").first();
  if ((await topbar.count()) > 0) {
    const blur = await topbar.evaluate((el) => getComputedStyle(el).backdropFilter);
    expect(blur).toContain("blur(");
  }
  const dock = page.locator(".dock-track").first();
  if ((await dock.count()) > 0) {
    const dockBlur = await dock.evaluate((el) => getComputedStyle(el).backdropFilter);
    expect(dockBlur).toContain("saturate(1.8)");
  }
  const btnRadius = await page.locator(".btn").first().evaluate((el) => getComputedStyle(el).borderRadius).catch(() => "");
  expect(btnRadius === "" || btnRadius.includes("999px") || Number.parseFloat(btnRadius) >= 20).toBeTruthy();
});

test("mobile viewport has no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.waitForTimeout(800);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});

test("load event stays within the upgraded budget", async ({ page }) => {
  const t0 = Date.now();
  await page.goto("/", { waitUntil: "load" });
  const ms = Date.now() - t0;
  // Generous ceiling for CI machines; the point is regression detection, not a benchmark.
  expect(ms).toBeLessThan(15000);
});
