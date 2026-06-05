import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

// The sim is pure TypeScript, so the client imports it directly and runs the
// engine in the browser (no server needed yet). We alias the package name to
// its source and allow Vite to read from the sibling package.
const simSrc = fileURLToPath(new URL("../sim/src/index.ts", import.meta.url));
const repoRoot = fileURLToPath(new URL("../../", import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@gv/sim": simSrc },
  },
  server: {
    fs: { allow: [repoRoot] },
  },
});
