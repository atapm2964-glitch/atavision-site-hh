import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const platformBuild = process.env.ATAVISION_PLATFORM_BUILD === "1";

export default defineConfig({
  server: {
    host: "0.0.0.0",
    allowedHosts: [".e2b.app"],
  },
  plugins: [react(), tailwindcss(), ...(!platformBuild ? [viteSingleFile()] : [])],
  build: {
    outDir: platformBuild ? "../platform-dist" : "dist",
    emptyOutDir: true,
    assetsInlineLimit: platformBuild ? 0 : 256 * 1024,
    modulePreload: { polyfill: false },
    rollupOptions: { input: path.resolve(__dirname, platformBuild ? "index.html" : "legacy.html") },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
