import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue()],
  build: {
    outDir: "dist",
    // Ensure config.js is not bundled — it's loaded via <script> tag in index.html
    rollupOptions: {
      external: []
    }
  }
});
