import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:4173/ip-address-tracker/",
    // Bundled Chromium everywhere (CI installs it via
    // `playwright install --with-deps chromium`); no reliance on a
    // locally installed Chrome.
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 800 } },
    },
    {
      name: "mobile",
      use: { ...devices["Desktop Chrome"], viewport: { width: 375, height: 828 } },
    },
  ],
  webServer: {
    // Build first so a fresh clone works without a manual build step.
    // Vite is invoked directly via node because pnpm is not on PATH on
    // the Windows dev machine (CI installs it regardless; the typecheck
    // is the separate `build` script step there). Vite loads
    // VITE_IPIFY_API_KEY from .env.local locally or the environment in CI.
    command:
      "node node_modules/vite/bin/vite.js build && node node_modules/vite/bin/vite.js preview --port 4173",
    url: "http://localhost:4173/ip-address-tracker/",
    reuseExistingServer: true,
    timeout: 120_000,
  },
})
