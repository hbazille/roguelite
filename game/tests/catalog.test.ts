import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import combat from "../src/data/combat.json";
import components from "../src/data/components.json";
import { isShared, pose, TIERS } from "../src/sim/objects";
import { specOf } from "../src/sim/ship";
import { objects } from "./objects";

test("every image is there, and every animation is known", () => {
  expect(objects.size).toBeGreaterThan(0);
  for (const o of objects.values()) for (const { image, kind, animation } of [{ image: o.image, kind: "main", animation: undefined }, ...(o.parts ?? [])]) {
    expect(existsSync(new URL(`../public/objects/${image}`, import.meta.url)), image).toBe(true);
    if (!animation) continue;
    const now = pose(animation, .3);
    expect(now && Object.values(now).every(Number.isFinite), `${o.id}: ${kind}, ${animation.type}`).toBe(true);
  }
});

test("every component has rules, and a list is one value per tier", () => {
  const known = new Set([...objects.values()].filter((o) => !isShared(o)).map((o) => o.component));
  expect(Object.keys(components).sort()).toEqual([...known].sort());
  const lists = (value: unknown): unknown[][] => Array.isArray(value) ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(lists) : [];
  for (const list of lists(components)) expect(list).toHaveLength(TIERS.length);
  expect(combat.floor).toHaveLength(TIERS.length);
});

test("a better machine is stronger, and takes more energy", () => {
  for (const object of objects.values()) {
    if (isShared(object) || object.tier === 1) continue;
    const spec = specOf(object), lower = specOf({ ...object, tier: object.tier! - 1 });
    expect(spec.structure, object.id).toBeGreaterThan(lower.structure);
    for (const energy of ["needs", "gives"] as const) if (spec[energy]) expect(spec[energy], object.id).toBeGreaterThan(lower[energy]!);
  }
});

test("everything that uses energy has its place when a ship starts", () => {
  const powered = [...objects.values()].filter((o) => !isShared(o) && (specOf(o).needs || specOf(o).gives)).map((o) => o.component);
  expect([...combat.startOrder].sort()).toEqual([...new Set(powered)].sort());
});
