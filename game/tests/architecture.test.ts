import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

test("the simulation only imports from the simulation and the data", () => {
  const folder = new URL("../src/sim/", import.meta.url);
  for (const file of readdirSync(folder, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".ts"))) {
    const code = readFileSync(new URL(file.replaceAll("\\", "/"), folder), "utf8");
    const outside = [...code.matchAll(/(?:from|import)\s*\(?\s*"([^"]+)"/g)].map((m) => m[1]!).filter((path) => !path.startsWith("./") && !/^(\.\.\/)+(sim|data)\//.test(path));
    expect(outside, file).toEqual([]);
  }
});
