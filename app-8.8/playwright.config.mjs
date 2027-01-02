import { defineConfig } from "@playwright/test";

// Serves the offline assets folder over HTTP so the WebView app can be
// exercised exactly as packaged (relative ./art/*.webp paths included).
export default defineConfig({
  testDir: "./tests",
  timeout: 60_000,
  use: { baseURL: "http://127.0.0.1:8734" },
  webServer: {
    command: "python3 -m http.server 8734 --bind 127.0.0.1",
    cwd: new URL("./assets", import.meta.url).pathname,
    url: "http://127.0.0.1:8734/index.html",
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
