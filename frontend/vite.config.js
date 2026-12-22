import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// The app always calls /api. Nginx forwards that to FastAPI in production;
// here Vite does the same for `npm run dev` and `npm run preview`.
const proxy = {
  "/api": {
    target: process.env.API_PROXY_TARGET || "http://127.0.0.1:8002",
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api/, ""),
  },
};

export default defineConfig({
  // Relative asset paths, so the build works from any folder on the server.
  base: "./",
  plugins: [react(), tailwindcss()],
  server: { proxy },
  preview: { proxy },
});
