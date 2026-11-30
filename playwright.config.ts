import { defineConfig, devices } from "@playwright/test";

/**
 * E2E critical paths. Needs the PHP API (port 8000) with a migrated dev database and
 * RATE_LIMIT_REGISTER_PER_HOUR raised in api/.env. Existing dev servers are reused.
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  // PHP's built-in dev server handles one connection at a time; parallel browsers would queue behind each other.
  workers: 1,
  retries: process.env.CI ? 2 : 0,
  reporter: [["list"]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop-chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile-chromium", use: { ...devices["Pixel 7"], viewport: { width: 375, height: 812 } } },
  ],
  webServer: [
    {
      command: "php -S localhost:8000 -t ../api/public ../api/public/index.php",
      url: "http://localhost:8000/v1/health",
      reuseExistingServer: true,
      timeout: 60_000,
    },
    {
      command: "npm run dev",
      url: "http://localhost:3000",
      reuseExistingServer: true,
      timeout: 120_000,
    },
  ],
});
