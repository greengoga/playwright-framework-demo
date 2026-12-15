import { defineConfig, devices } from "@playwright/test";

/**
 * BASE_URL lets the same suite run against production (default), a preview deploy
 * or a local build, e.g.  BASE_URL=http://localhost:8000/llega-a-canarias/ npx playwright test
 */
const BASE_URL = process.env.BASE_URL ?? "https://greengoga.github.io/llega-a-canarias/";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: [
    ["list"],
    ["html", { open: "never" }],
    ["allure-playwright", { resultsDir: "allure-results", detail: true, suiteTitle: true }],
  ],
  use: {
    baseURL: BASE_URL,
    locale: "es-ES",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    { name: "desktop-chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile-chromium", use: { ...devices["Pixel 7"] } },
  ],
});
