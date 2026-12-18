import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  fullyParallel: false,
  use: {
    baseURL: "http://127.0.0.1:3011",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"] },
    },
  ],
  webServer: {
    command: "npm run start -- -p 3011 -H 127.0.0.1",
    url: "http://127.0.0.1:3011",
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      AIQ_E2E_TEST_MODE: "true",
    },
  },
});
