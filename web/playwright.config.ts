import { defineConfig, devices } from "@playwright/test";

const WEB_PORT = 3100;
const BACKEND_URL = "http://localhost:18080";

/** Runs the built site against the real backend and a temporary database. */
export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], channel: "chrome" },
    },
    { name: "phone", use: { ...devices["Pixel 7"], channel: "chrome" } },
  ],
  webServer: [
    {
      command: "./gradlew bootTestRun",
      cwd: "../backend",
      url: `${BACKEND_URL}/actuator/health`,
      env: { SERVER_PORT: "18080", LOG_FILE: "build/logs/e2e.log" },
      timeout: 180_000,
      gracefulShutdown: { signal: "SIGTERM", timeout: 10_000 },
    },
    {
      command: `pnpm build && pnpm start --port ${WEB_PORT}`,
      url: `http://localhost:${WEB_PORT}`,
      env: { BACKEND_URL },
      timeout: 120_000,
    },
  ],
});
