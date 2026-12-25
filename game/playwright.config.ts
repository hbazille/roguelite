import { defineConfig } from "@playwright/test";

const url = "http://localhost:5199";

export default defineConfig({
  testDir: "e2e",
  outputDir: "e2e/output",
  fullyParallel: true,
  // Edge is already on Windows: no browser to download.
  use: { baseURL: url, channel: "msedge", viewport: { width: 1440, height: 900 }, locale: "en-US" },
  // The built game, on its own port: it works while `npm run dev` is open.
  webServer: { command: "npx vite build && npx vite preview --port 5199 --strictPort", url },
});
