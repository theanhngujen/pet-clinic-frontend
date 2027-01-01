import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { msw } from "msw/vite";
import { defineConfig } from "vitest/config";

export default defineConfig(({ mode }) => ({
  // The service worker that answers with made-up data belongs to `npm run dev:mock` only.
  plugins: [react(), tailwindcss(), mode === "mock" && msw({ mode: "worker-only" })],
  resolve: { tsconfigPaths: true },
  server: {
    port: 5173,
    strictPort: true,
    // The app and the API share one origin, as behind the reverse proxy of staging and production (ADR 0006).
    proxy: { "/api": process.env.PHSMS_API_URL ?? "http://localhost:8080" },
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    // Drawing the calendar of a date field takes jsdom seconds on a busy computer.
    testTimeout: 15_000,
    setupFiles: ["src/testing/tokens.ts", "src/testing/setup.ts"],
  },
}));
