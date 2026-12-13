import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative asset paths so the same build works on GitHub Pages
// (https://<user>.github.io/<repo>/), Vercel, Cloudflare Pages, and a local preview.
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    target: "es2022",
    // The catalog chunk is the full mechanisms.json payload.
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.endsWith("mechanisms.json")) return "catalog";
        },
      },
    },
  },
});
