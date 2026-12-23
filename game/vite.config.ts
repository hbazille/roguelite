import { defineConfig } from "vitest/config";

export default defineConfig({
  // Relative links, so that the built game also opens from a desktop shell.
  base: "./",
  // A missing file is a 404, not index.html.
  appType: "mpa",
  test: { include: ["tests/**/*.test.ts"] },
});
