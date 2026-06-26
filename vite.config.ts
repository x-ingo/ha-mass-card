import { defineConfig } from "vite";
import { readFileSync } from "node:fs";

const pkg = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));

export default defineConfig({
  define: {
    // Version aus package.json injizieren → keine hartkodierte Konstante mehr (Single Source of Truth).
    __CARD_VERSION__: JSON.stringify(pkg.version),
  },
  build: {
    lib: {
      entry: "src/ha-mass-card.ts",
      name: "HaMassCard",
      fileName: "ha-mass-card",
      formats: ["es"],
    },
    rollupOptions: {
      // Lit is bundled (HA doesn't provide it)
      external: [],
    },
    outDir: "dist",
  },
});
