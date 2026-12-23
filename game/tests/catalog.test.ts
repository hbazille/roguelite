import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import components from "../src/data/components.json";
import { pose } from "../src/view/motion";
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

test("the rules are about components that exist", () => {
  const known = new Set([...objects.values()].map((o) => o.component));
  expect(Object.keys(components).filter((c) => !known.has(c))).toEqual([]);
});
