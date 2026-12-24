import { readdirSync, readFileSync } from "node:fs";
import { posix } from "node:path";
import { expect, test } from "vitest";

/** Every link between two files of src/: [file, what it imports], as paths from src/. */
const links = readdirSync(new URL("../src/", import.meta.url), { recursive: true, encoding: "utf8" })
  .map((file) => file.replaceAll("\\", "/")).filter((file) => file.endsWith(".ts"))
  .flatMap((file) => [...readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8").matchAll(/(?:from|import)\s*\(?\s*"([^"]+)"/g)]
    .map(([, path]) => [file, path!.startsWith(".") ? posix.join(posix.dirname(file), path!) : path!] as const));

const wrong = (test: (file: string, target: string) => boolean) => links.filter(([file, target]) => test(file, target)).map((link) => link.join(" -> "));

test("the links are found", () => {
  expect(links).toContainEqual(["sim/ship/hull.ts", "sim/objects"]);
});

test("the simulation only knows the simulation and the data", () => {
  expect(wrong((file, target) => file.startsWith("sim/") && !/^(sim|data)\//.test(target))).toEqual([]);
});

test("objects know nothing about ships", () => {
  expect(wrong((file, target) => /^(sim|view)\/objects\//.test(file) && /^(sim|view)\//.test(target) && !/^(sim|view)\/objects(\/|$)/.test(target))).toEqual([]);
});

test("ships know nothing about the generator", () => {
  expect(wrong((file, target) => /^sim\/ship\//.test(file) && target.startsWith("sim/generator"))).toEqual([]);
});

test("a module is only used through its index", () => {
  expect(wrong((file, target) => {
    const module = /^(sim|view)\/(objects|ship|generator)\//.exec(target)?.[0];
    return !!module && !file.startsWith(module);
  })).toEqual([]);
});
