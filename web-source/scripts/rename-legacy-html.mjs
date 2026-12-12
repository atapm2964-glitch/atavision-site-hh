import { rename } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");
await rename(path.join(root, "legacy.html"), path.join(root, "index.html"));
