import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function devMascotAssets() {
  return {
    name: "atavision-dev-mascot-assets",
    apply: "serve" as const,
    transformIndexHtml(html: string) {
      return html
        .replace("</head>", `  <link rel="stylesheet" href="/mascot/mascot.css">\n  </head>`)
        .replace("</body>", `  <script type="module" src="/mascot/mascot.js"></script>\n  </body>`);
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  server: {
    host: "0.0.0.0",
    allowedHosts: [".e2b.app"],
  },
  plugins: [devMascotAssets(), react(), tailwindcss(), viteSingleFile()],
  build: {
    assetsInlineLimit: 256 * 1024,
    modulePreload: { polyfill: false },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
