import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import cargo from "../src/data/cargo.json";
import generation from "../src/data/generation.json";
import { DIFFICULTIES } from "../src/sim/run";
import { SHAPES } from "../src/sim/generator";
import { actionOf, type CatalogFile, isShared } from "../src/sim/objects";
import { language, t, translate } from "../src/text";
import fr from "../src/text/fr.json";

const root = new URL("../", import.meta.url), read = (file: string) => readFileSync(new URL(file, root), "utf8");
const { families, objects }: CatalogFile = JSON.parse(read("public/objects/catalog.json"));
const parts = objects.filter((o) => !isShared(o));
const verbs = parts.flatMap((o) => actionOf(o) ?? []).map((verb) => verb[0]!.toUpperCase() + verb.slice(1));
/** What the player reads and comes from the data: only a test can check that nothing is missing. */
const names = new Set([
  ...parts.map((o) => o.name), ...verbs, ...Object.values(families).map((f) => f.name), ...Object.values(cargo).map((i) => i.name), "rocket", "drone",
  ...Object.values(generation.sizes).map((s) => s.name), ...Object.values(generation.styles).flatMap((s) => [s.name, s.about]),
  ...Object.values(SHAPES).map((s) => s.name), ...DIFFICULTIES.flatMap((d) => [d.name, d.about]),
]);

test("the tests speak English, and a sentence takes its values", () => {
  expect(language).toBe("en");
  expect(t("{count} tiles", { count: 3 })).toBe("3 tiles");
  expect(translate("Nobody wrote this one")).toBe("Nobody wrote this one");
});

test("every name of the data is in French too", () => {
  expect([...names].filter((name) => !(name in fr))).toEqual([]);
});

test("a sentence keeps its values in French", () => {
  const holes = (text: string) => [...new Set(text.match(/\{\w+\}/g))].sort();
  expect(Object.entries(fr).filter(([english, french]) => !french || holes(english).join() !== holes(french).join())).toEqual([]);
});

test("no sentence is left without use", () => {
  const code = readdirSync(new URL("src/", root), { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".ts"))
    .map((file) => read(`src/${file.replaceAll("\\", "/")}`)).join("\n");
  expect(Object.keys(fr).filter((text) => !names.has(text) && !code.includes(`"${text}"`))).toEqual([]);
});
