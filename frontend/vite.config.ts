/// <reference types="vitest/config" />
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const api = { "/api": "http://localhost:4000" };

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173, proxy: api },
  preview: { port: 5173, proxy: api },
  test: {
    environment: "jsdom",
    setupFiles: ["tests/setup.ts"],
    coverage: { include: ["src/**/*.{ts,tsx}"], exclude: ["src/main.tsx"], reporter: ["text", "html"] },
  },
});
