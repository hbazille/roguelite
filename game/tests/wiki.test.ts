import { expect, test } from "vitest";
import components from "../src/data/components.json";
import { COMPONENT_PAGES, SHIP_PAGES } from "../src/screens/wiki/pages";
import { comparedFacts, tiersOf } from "../src/screens/wiki/tierTable";
import { objects } from "./objects";

const pages = [...SHIP_PAGES, ...COMPONENT_PAGES], ids = pages.map((page) => page.id);

test("every component has its page, once", () => {
  expect(COMPONENT_PAGES.map((page) => page.id).sort()).toEqual(Object.keys(components).sort());
  expect(new Set(ids).size).toBe(ids.length);
});

test("a page only leads to other pages that exist", () => {
  for (const { id, see } of pages) {
    expect(see.length, id).toBeGreaterThan(0);
    expect(see.filter((other) => other === id || !ids.includes(other)), id).toEqual([]);
  }
});

test("every number is found in the data, and every table is full", () => {
  for (const { id, about, sections, tips = [] } of pages) {
    const cells = sections.flatMap(({ table }) => table ? [table.head, ...table.rows].flat() : []);
    const texts = [about, ...tips, ...sections.flatMap(({ title, lines = [] }) => [title, ...lines]), ...cells];
    expect(texts.filter((text) => /[{}]|undefined|NaN|Infinity/.test(text)), id).toEqual([]);
    for (const { table } of sections) if (table) expect(new Set([table.head, ...table.rows].map((row) => row.length)).size, id).toBe(1);
  }
});

test("the examples follow the rules", () => {
  const rowsOf = (id: string, index: number) => pages.find((page) => page.id === id)!.sections[index]!.table!.rows;
  expect(rowsOf("weapon_laser", 1)).toContainEqual(["Level 1", "0", "1", "2", "3"]);
  expect(rowsOf("weapon_rocket", 1)[1]).toEqual(["T2", "100%", "50%", "25%", "12.5%"]);
  expect(rowsOf("weapon_drone_bay", 1)[0]).toEqual(["T1", "1", "2", "4", "8"]);
  expect(rowsOf("thruster_engine", 1).map((row) => row[2])).toEqual(["0%", "10%", "20%", "30%"]);
});

test("the table of a component shows its four tiers", () => {
  const ion = comparedFacts(tiersOf(objects, "weapon_ion"));
  expect(ion).toContainEqual(["Shots", "1", "2", "3", "4"]);
  expect(ion.map(([name]) => name)).toEqual(["Structure", "Energy", "Shots", "Turns off", "Reload"]);
  for (const id of Object.keys(components)) for (const facts of comparedFacts(tiersOf(objects, id))) expect(facts, id).toHaveLength(5);
});
