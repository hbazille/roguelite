import { beforeEach, expect, test } from "vitest";
import { give, hit, launch, type LiveShip, repair } from "../src/sim/live";
import { edgeKey, type Position, type Ship } from "../src/sim/ship";
import { put, ship, split, wordsFor } from "./livingShip";
import { objects } from "./objects";

let live: LiveShip;
beforeEach(() => { live = launch(ship, objects, ["rocket", "rocket"]); });
const { wait, tileAt, destroy } = wordsFor(() => live);

test("a breach empties the ship of its air until it is closed", () => {
  hit(live, { look: "rocket", damage: 1, ignoresShield: true, breach: 1 }, [4, 4]);
  expect(tileAt(4, 4).breached).toBe(true);
  wait(10);
  const { air } = live.state;
  expect(air).toBeCloseTo(.7);
  repair(live, [4, 4]);
  wait(5);
  expect(live.state.air).toBeGreaterThan(air);
});

test("a fire burns its tile until something puts it out", () => {
  const flame = { look: "laser", damage: 1, ignoresShield: true, fire: 1 };
  hit(live, flame, [4, 9]);
  wait(5);
  expect(tileAt(4, 9)).toMatchObject({ fire: 1, structure: expect.closeTo(6) });
  live = launch({ ...ship, components: [...ship.components, put("life_extinguisher_v1_t2", 5, 8)] }, objects);
  hit(live, flame, [4, 9]);
  wait(3);
  expect(tileAt(4, 9).fire).toBe(0);
  expect(tileAt(4, 9).structure).toBeGreaterThan(5);
});

/** Tiles on fire, left and right of the wall. */
const burning = () => [...live.tiles.values()].reduce((count, { position: [x], state }) => {
  if (state.fire > 0) count[x < 7 ? 0 : 1]!++;
  return count;
}, [0, 0]);
/** Hard tiles, so that only the way of the fire is measured. */
const keepWhole = () => { for (const tile of live.tiles.values()) tile.state.structure = 1000; };

test("a fire spreads; a wall slows it down, then lets it through", () => {
  const throughAfter = (plan: Ship, change = () => {}) => {
    let total = 0;
    for (let seed = 0; seed < 20; seed++) {
      live = launch(plan, objects, [], seed);
      keepWhole();
      change();
      tileAt(6, 6).fire = 1;
      let seconds = 0;
      for (; !burning()[1]; seconds++) wait(1);
      expect(burning()[0]).toBeGreaterThan(0);
      total += seconds;
    }
    return total / 20;
  };
  const openDoors = () => { for (const door of live.barriers.keys()) give(live, { do: "door", door }); };
  const free = throughAfter({ ...split("wall"), upgrades: [] }), wall = throughAfter(split("wall")), door = throughAfter(split("door"));
  expect(door).toBeGreaterThan(free + 3);
  expect(wall).toBeGreaterThan(door + 3);
  expect(throughAfter(split("door"), openDoors)).toBeCloseTo(free);
});

test("a room open to space loses its air faster than by a breach, unless a door is closed", () => {
  const after = (plan: Ship, change: () => void) => {
    live = launch(plan, objects);
    change();
    wait(3);
    return live.state.air;
  };
  const breach = after(ship, () => { tileAt(4, 9).breached = true; }), hole = after(ship, () => destroy(4, 9));
  expect(hole).toBeLessThan(breach);
  // The last tile of a corner, closed on its two sides: no room sees the hole.
  const corner = { ...ship, upgrades: [
    { type: "door" as const, tier: 1, position: [4, 9] as Position, side: "north" as const },
    { type: "wall" as const, tier: 1, position: [4, 9] as Position, side: "east" as const },
  ] };
  expect(after(corner, () => destroy(4, 9))).toBe(1);
  expect(after(corner, () => { destroy(4, 9); give(live, { do: "door", door: edgeKey(corner.upgrades[0]!) }); })).toBeCloseTo(hole);
});

test("chance starts fires and breaches at the odds of the shot", () => {
  let fires = 0;
  for (let seed = 0; seed < 500; seed++) {
    live = launch(ship, objects, [], seed);
    hit(live, { look: "laser", damage: 1, ignoresShield: true, fire: .2 }, [4, 4]);
    fires += tileAt(4, 4).fire;
  }
  expect(fires / 500).toBeCloseTo(.2, 1);
});
