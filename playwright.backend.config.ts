import { defineConfig } from "@playwright/test";
import { readEnvironment } from "./e2e-backend/environment";

// Playwright reads this file first, so a wrong setting stops the command before it sends a request.
readEnvironment();

const origin = "http://localhost:4173";

/** Browser flows on the production bundle and a real backend. The server of the bundle passes `/api` on to it. */
export default defineConfig({
  testDir: "e2e-backend",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  use: {
    // Chrome accepts the refresh cookie, which is marked Secure, from localhost without HTTPS.
    baseURL: origin,
    trace: "retain-on-failure",
    channel: process.env.PLAYWRIGHT_CHANNEL,
  },
  webServer: {
    command: "npx vite build && npx vite preview --port 4173 --strictPort",
    url: origin,
    reuseExistingServer: false,
  },
});
