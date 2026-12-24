import { expect, test } from "vitest";
import { generateShip, type Recipe, SHAPES, SIZES, STYLES } from "../src/sim/generator";
import { objectOf, TIERS } from "../src/sim/objects";
import { carriedBy, needed, outOfReach, problems, type Ship } from "../src/sim/ship";
import { objects } from "./objects";
import { openWalls } from "./rooms";

const sizes = Object.keys(SIZES), styles = Object.keys(STYLES), shapes = Object.keys(SHAPES);
const componentsOf = (ship: Ship) => ship.components.map((c) => objectOf(objects, c.id).component);

/** Every size, tier and silhouette, each time with the next style. */
const recipes = sizes.flatMap((size) => TIERS.flatMap((tier) => shapes.map((shape, i): Recipe =>
  ({ seed: tier * 100 + i, size, tier, shape, style: styles[(i + tier) % styles.length]! }))));

test.concurrent.for(recipes)("$size $shape T$tier ($style) can fly", (recipe) => {
  const { ship } = generateShip(recipe, objects), [least, most] = SIZES[recipe.size]!.tiles, components = componentsOf(ship);
  expect(problems(ship, objects)).toEqual([]);
  expect(needed(ship, objects).filter((n) => !n.found)).toEqual([]);
  expect(carriedBy(ship, objects)).toBeGreaterThanOrEqual(ship.tiles.length);
  expect(outOfReach(ship, objects)).toEqual({ tiles: [], components: [] });
  expect(openWalls(ship)).toEqual([]);
  expect(ship.hull).toBe(recipe.tier);
  expect(ship.tiles.length).toBeGreaterThanOrEqual(least);
  expect(ship.tiles.length).toBeLessThanOrEqual(most);
  // Exactly the weapons of its style, and somewhere to keep the missiles.
  expect([...new Set(components.filter((c) => c.startsWith("weapon")))].sort()).toEqual(Object.keys(STYLES[recipe.style!]!.weapons).sort());
  if (components.includes("weapon_rocket")) expect(components).toContain("nerve_storage");
  // The same on both sides.
  const floor = new Set(ship.tiles.map((t) => t.position.join())), xs = ship.tiles.map((t) => t.position[0]), sum = Math.min(...xs) + Math.max(...xs);
  expect(ship.tiles.every(({ position: [x, y] }) => floor.has([sum - x, y].join()))).toBe(true);
});

test("every style has a laser, which never lacks ammunition", () => {
  expect(styles.filter((style) => !STYLES[style]!.weapons.weapon_laser)).toEqual([]);
});

test("a seed always gives the same ship, another seed another ship", () => {
  const make = (seed: number) => JSON.stringify(generateShip({ seed, size: "medium", tier: 2 }, objects));
  expect(make(7)).toBe(make(7));
  expect(new Set([1, 2, 3, 4, 5, 6].map(make)).size).toBe(6);
});
