import { defineConfig } from "vite";

export default defineConfig({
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
