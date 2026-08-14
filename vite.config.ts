import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  base: "./", // 相对路径，方便部署到任意静态托管的子路径
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 1200, // three.js 单独分包后仍较大，属预期
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (/node_modules\/(three|@react-three)\//.test(id)) return "three";
          if (/node_modules\/katex\//.test(id)) return "katex";
        },
      },
    },
  },
});
