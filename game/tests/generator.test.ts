import { expect, test } from "vitest";
import { generateShip, type Recipe, SHAPES, SIZES, STYLES } from "../src/sim/generator";
import { isStorage, objectOf, TIERS } from "../src/sim/objects";
import { carriedBy, MAX_WEAPONS, needed, outOfReach, problems, type Ship } from "../src/sim/ship";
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
  // Exactly the weapons of its style, not more than a ship may carry, and somewhere to keep what is found.
  const guns = components.filter((c) => c.startsWith("weapon")), kinds = Object.keys(STYLES[recipe.style!]!.weapons);
  expect([...new Set(guns)].sort()).toEqual(kinds.sort());
  expect(guns.length).toBeLessThanOrEqual(MAX_WEAPONS);
  expect(ship.components.some((c) => isStorage(objectOf(objects, c.id)))).toBe(true);
  // One of each machine, a shield and sensors included. Only guns, storages, and the engines that carry the ship can be several.
  const alone = components.filter((c) => !c.startsWith("weapon") && !["nerve_storage", "thruster_engine"].includes(c));
  expect(alone).toEqual([...new Set(alone)]);
  expect(alone).toEqual(expect.arrayContaining(["shield_generator", "nerve_sensors"]));
  // The same on both sides.
  const floor = new Set(ship.tiles.map((t) => t.position.join())), xs = ship.tiles.map((t) => t.position[0]), sum = Math.min(...xs) + Math.max(...xs);
  expect(ship.tiles.every(({ position: [x, y] }) => floor.has([sum - x, y].join()))).toBe(true);
});

test("a seed whose silhouette has no room for its engines gives another silhouette", () => {
  // They were found among the enemies of the runs: each one stopped its run.
  for (const seed of [4710, 477, 365, 3753, 6371]) {
    const { ship, shape } = generateShip({ seed, size: "medium", tier: 3, prize: .35 }, objects);
    expect([problems(ship, objects), outOfReach(ship, objects)]).toEqual([[], { tiles: [], components: [] }]);
    expect(shape).not.toBe("saucer");
  }
});

test("a prize is one machine of the tier above, and one only; without it, there is none", () => {
  const better = (prize?: number) => Array.from({ length: 30 }, (_, seed) => {
    const tier = 1 + seed % 4, { ship } = generateShip({ seed, size: sizes[seed % sizes.length]!, tier, prize }, objects);
    expect([problems(ship, objects), openWalls(ship)]).toEqual([[], []]);
    return ship.components.map((c) => objectOf(objects, c.id)).filter((o) => o.tier! > tier).map((o) => o.tier! - tier);
  });
  expect(better().flat()).toEqual([]);
  const prizes = better(1);
  expect(prizes.every((list) => list.length <= 1 && list.every((above) => above === 1))).toBe(true);
  // Never above the best tier.
  expect(prizes.filter((list) => list.length).length).toBeGreaterThan(15);
  expect(prizes.filter((_, seed) => seed % 4 === 3).flat()).toEqual([]);
});

test("every style has a laser, which never lacks ammunition", () => {
  expect(styles.filter((style) => !STYLES[style]!.weapons.weapon_laser)).toEqual([]);
});

test("every ship can open a shield, or go around it: a missile launcher, or an ion cannon with a laser", () => {
  const isArmed = ({ weapon_rocket, weapon_ion, weapon_laser }: Record<string, number>) => Boolean(weapon_rocket || weapon_ion && weapon_laser);
  expect(styles.filter((style) => !isArmed(STYLES[style]!.weapons))).toEqual([]);
});

test("most ships have several storages", () => {
  const ships = styles.flatMap((style) => sizes.map((size, i) => componentsOf(generateShip({ seed: i, size, tier: 1 + i % 4, style }, objects).ship)));
  expect(ships.filter((s) => s.filter((c) => c === "nerve_storage").length > 1).length).toBeGreaterThan(ships.length / 2);
});

test("a seed always gives the same ship, another seed another ship", () => {
  const make = (seed: number) => JSON.stringify(generateShip({ seed, size: "medium", tier: 2 }, objects));
  expect(make(7)).toBe(make(7));
  expect(new Set([1, 2, 3, 4, 5, 6].map(make)).size).toBe(6);
});

test("the size alone gives the number of machines, not the tier", () => {
  const most = (size: string, tier: number) => Math.max(...[1, 2, 3, 4, 5].map((seed) => generateShip({ seed, size, tier }, objects).ship.components.length));
  expect(most("small", 1)).toBeLessThanOrEqual(14);
  expect(most("medium", 1)).toBeLessThanOrEqual(18);
});
