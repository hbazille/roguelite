import { defineConfig } from "@playwright/test";

const url = "http://localhost:5199";

export default defineConfig({
  testDir: "e2e",
  outputDir: "e2e/output",
  // Edge is already on Windows: no browser to download.
  use: { baseURL: url, channel: "msedge", viewport: { width: 1440, height: 900 } },
  webServer: { command: "npx vite --port 5199 --strictPort", url, reuseExistingServer: true },
});
