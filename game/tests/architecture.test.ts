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
  text: ["text"],
  data: [],
  sim: ["sim", "data", "text"],
  view: ["view", "sim", "text", "pixi.js"],
  "ui.ts": [],
  screens: ["screens", "view", "sim", "data", "text", "ui", "pixi.js"],
  dev: ["dev", "screens", "view", "sim", "data", "text", "ui", "pixi.js"],
};

test.for(Object.entries(LAYERS))("%s only knows what is below it", ([layer, known]) => {
  expect(wrong((file, target) => file.split("/")[0] === layer && !known.includes(target.split("/")[0]!))).toEqual([]);
});

test("objects know nothing about ships, ships know nothing about the generator nor their life", () => {
  expect(wrong((file, target) => /^(sim|view)\/objects\//.test(file) && /^(sim|view)\/(ship|generator|live|battle|run)/.test(target))).toEqual([]);
  expect(wrong((file, target) => /^(sim|view)\/ship\//.test(file) && /^(sim|view)\/(generator|live|battle|run)/.test(target))).toEqual([]);
  expect(wrong((file, target) => /^(sim|view)\/live\//.test(file) && /^(sim|view)\/(generator|battle|run)/.test(target))).toEqual([]);
  expect(wrong((file, target) => /^sim\/(battle|generator)\//.test(file) && /^sim\/run/.test(target))).toEqual([]);
});

/** Folders with one door: their index.ts. */
const modules = files.flatMap(([file]) => file.startsWith("src/") && file.endsWith("/index.ts") ? [file.slice("src/".length, -"index.ts".length)] : []);

test("a folder with an index is only used through it", () => {
  expect(modules).toEqual(expect.arrayContaining(["sim/run/", "view/ship/", "screens/flight/battle/", "screens/shipyard/trip/"]));
  expect(wrong((file, target) => modules.some((module) => target.startsWith(module) && !file.startsWith(module)))).toEqual([]);
});

test("every subject of sim/ and view/ has an index", () => {
  const folders = new Set(files.flatMap(([file]) => /^src\/((?:sim|view)\/[^/]+\/)/.exec(file)?.[1] ?? []));
  expect([...folders].filter((folder) => !modules.includes(folder))).toEqual([]);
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
  const inPages = (name: string) => new RegExp(`--${name.toLowerCase()}: (#\\w+)`).exec(css)?.[1];
  const shared = [...colors.matchAll(/const (\w+) = "(#\w+)"/g)].flatMap(([, name, value]) => inPages(name!) ? [[name!, value]] : []);
  expect(shared.length).toBeGreaterThan(0);
  for (const [name, value] of shared) expect(inPages(name!), name).toBe(value);
});
