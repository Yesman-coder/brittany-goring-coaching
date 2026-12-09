const { defineConfig } = require("playwright/test");

const baseURL = "http://127.0.0.1:3186";

module.exports = defineConfig({
  testDir: "./tests",
  workers: 2,
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.TEST_BROWSER_PATH },
    reducedMotion: "reduce",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "phone", use: { viewport: { width: 375, height: 667 }, hasTouch: true } },
  ],
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3186",
    url: baseURL,
    reuseExistingServer: false,
    env: { NEXT_PUBLIC_FORMSPREE_ENDPOINT: "https://example.invalid/test", RESEND_API_KEY: "", RESEND_FROM_EMAIL: "", SERVICE_INQUIRY_TO: "" },
    timeout: 120000,
  },
});
