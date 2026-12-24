import { readdirSync, readFileSync } from "node:fs";
import { posix } from "node:path";
import { expect, test } from "vitest";

// The code rules of CLAUDE.md that a test can check.

const root = new URL("../", import.meta.url);
/** Every TypeScript file of the game: [path from game/, content]. */
const files = ["src", "tests", "e2e"].flatMap((folder) => readdirSync(new URL(`${folder}/`, root), { recursive: true, encoding: "utf8" })
  .map((file) => `${folder}/${file.replaceAll("\\", "/")}`).filter((file) => file.endsWith(".ts"))
  .map((file) => [file, readFileSync(new URL(file, root), "utf8")] as const));

/** Every link between two files of src/: [file, what it imports], as paths from src/. */
const links = files.filter(([file]) => file.startsWith("src/")).flatMap(([path, content]) => {
  const file = path.slice("src/".length);
  return [...content.matchAll(/(?:from|import)\s*\(?\s*"([^"]+)"/g)]
    .map(([, target]) => [file, target!.startsWith(".") ? posix.join(posix.dirname(file), target!) : target!] as const);
});

const wrong = (test: (file: string, target: string) => boolean) => links.filter(([file, target]) => test(file, target)).map((link) => link.join(" -> "));

test("the links are found", () => {
  expect(links).toContainEqual(["sim/ship/hull.ts", "sim/objects"]);
});

/** What each part of src/ can import, itself included. Only router.ts and main.ts see everything. */
const LAYERS: Record<string, string[]> = {
  data: [],
  sim: ["sim", "data"],
  view: ["view", "sim", "pixi.js"],
  "ui.ts": [],
  screens: ["screens", "view", "sim", "data", "ui", "pixi.js"],
  dev: ["dev", "screens", "view", "sim", "data", "ui", "pixi.js"],
};

test.for(Object.entries(LAYERS))("%s only knows what is below it", ([layer, known]) => {
  expect(wrong((file, target) => file.split("/")[0] === layer && !known.includes(target.split("/")[0]!))).toEqual([]);
});

test("objects know nothing about ships, ships know nothing about the generator nor their life", () => {
  expect(wrong((file, target) => /^(sim|view)\/objects\//.test(file) && /^(sim|view)\/(ship|generator|live|battle)/.test(target))).toEqual([]);
  expect(wrong((file, target) => /^(sim|view)\/ship\//.test(file) && /^(sim|view)\/(generator|live|battle)/.test(target))).toEqual([]);
  expect(wrong((file, target) => /^(sim|view)\/live\//.test(file) && /^(sim|view)\/(generator|battle)/.test(target))).toEqual([]);
});

test("a module is only used through its index", () => {
  expect(wrong((file, target) => {
    const module = /^(sim|view)\/[^/]+\//.exec(target)?.[0];
    return !!module && !file.startsWith(module);
  })).toEqual([]);
});

test("no file imports itself through others", () => {
  const names = new Set(files.map(([file]) => file.slice("src/".length)));
  const next = (file: string) => links.filter(([from]) => from === file)
    .flatMap(([, target]) => [`${target}.ts`, `${target}/index.ts`].filter((name) => names.has(name)));
  const loops: string[] = [], done = new Set<string>();
  const visit = (file: string, path: string[]) => {
    if (path.includes(file)) loops.push([...path.slice(path.indexOf(file)), file].join(" -> "));
    if (done.has(file)) return;
    done.add(file);
    for (const target of next(file)) visit(target, [...path, file]);
  };
  for (const file of names) visit(file, []);
  expect(loops).toEqual([]);
});

test("files and lines stay short", () => {
  const LINES = 300, WIDTH = 160;
  expect(files.filter(([, content]) => content.trimEnd().split("\n").length > LINES).map(([file]) => file)).toEqual([]);
  const long = files.flatMap(([file, content]) => content.split(/\r?\n/).flatMap((line, i) => line.length > WIDTH ? [`${file}:${i + 1}`] : []));
  expect(long).toEqual([]);
});

test("a color has the same value in the drawings and in the pages", () => {
  const css = readFileSync(new URL("src/style.css", root), "utf8"), colors = readFileSync(new URL("src/view/colors.ts", root), "utf8");
  const shared = [...colors.matchAll(/const (\w+) = "(#\w+)"/g)].map(([, name, value]) => [name!.toLowerCase(), value]);
  expect(shared.length).toBeGreaterThan(0);
  for (const [name, value] of shared) expect(new RegExp(`--${name}: (#\\w+)`).exec(css)?.[1], name).toBe(value);
});
