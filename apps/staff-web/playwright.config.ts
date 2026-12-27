import { defineConfig } from "@playwright/test";

const origin = "http://localhost:4173";

/** Browser flows on the production bundle. The tests answer the requests to the API themselves. */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL: origin,
    trace: "retain-on-failure",
    // The browser that `npx playwright install chromium` fetches, or an installed one such as "chrome".
    channel: process.env.PLAYWRIGHT_CHANNEL,
  },
  webServer: {
    command: "npx vite build && npx vite preview --port 4173 --strictPort",
    url: origin,
    reuseExistingServer: false,
  },
});
