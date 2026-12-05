import React, { StrictMode } from "react";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

const root = process.cwd();
const vite = await createServer({
  configFile: resolve(root, "vite.config.ts"),
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
  optimizeDeps: { noDiscovery: true, include: [] },
});

try {
  const [{ default: App }, { RELEASES }] = await Promise.all([
    vite.ssrLoadModule("/src/App.tsx"),
    vite.ssrLoadModule("/src/data.ts"),
  ]);
  const markup = renderToString(React.createElement(StrictMode, null, React.createElement(App)));
  const path = resolve(root, "dist/index.html");
  let html = await readFile(path, "utf8");
  const fontLicense = await readFile(resolve(root, "LICENSES/Vazirmatn-OFL.txt"), "utf8");

  if (!html.includes('<div id="root"></div>')) {
    throw new Error("The Vite HTML shell is missing its empty #root mount point.");
  }
  if (!html.includes("__ATAVISION_RELEASE_METADATA__")) {
    throw new Error("The HTML shell is missing its release-metadata placeholder.");
  }
  if (!html.includes("__ATAVISION_FONT_LICENSE__")) {
    throw new Error("The HTML shell is missing the embedded font-license placeholder.");
  }

  const releases = JSON.stringify(RELEASES).replace(/</g, "\\u003c");
  const safeLicense = fontLicense.replace(/<\/script/gi, "<\\/script").trim();
  html = html.replace('<div id="root"></div>', `<div id="root">${markup}</div>`);
  html = html.replace("__ATAVISION_RELEASE_METADATA__", releases);
  html = html.replace("__ATAVISION_FONT_LICENSE__", safeLicense);
  await writeFile(path, html);
  console.log(`Prerendered ${markup.length.toLocaleString("en-US")} characters of site content.`);
} finally {
  await vite.close();
}
