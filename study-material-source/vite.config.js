import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Fetch all lesson files for the selected subject in one request.
        manualChunks(id) {
          return id.match(/\/content\/guides\/([^/]+)\/.*\.txt\?raw$/)?.[1];
        },
      },
    },
  },
  publicDir: "content/media",
  // Relative asset paths let the same build run in the separate subject directories.
  base: process.env.GITHUB_PAGES === "true" ? "./" : "/",
});
