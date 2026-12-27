import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react(), tailwindcss()],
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
    setupFiles: ["src/testing/tokens.ts", "src/testing/setup.ts"],
  },
});
