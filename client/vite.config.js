import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
// BASE_PATH lets the same build run at a sub-path, e.g. GitHub Pages serves it at /Lab-7/
export default defineConfig({
  base: process.env.BASE_PATH || "/",
  plugins: [react(), tailwindcss()],
  server: { port: 5173 },
});
