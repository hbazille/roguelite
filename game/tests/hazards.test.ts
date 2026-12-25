import { beforeEach, expect, test } from "vitest";
import combat from "../src/data/combat.json";
import { airOf, give, hit, launch, type LiveShip, reachOf, repair, wreckOf } from "../src/sim/live";
import { edgeKey, type Position, type Ship } from "../src/sim/ship";
import { put, ship, split, wordsFor } from "./livingShip";
import { objects } from "./objects";

let live: LiveShip;
beforeEach(() => { live = launch(ship, objects, { rocket: 2 }); });
const { the, order, wait, tileAt, destroy } = wordsFor(() => live);

test("a breach lets the air of its room out until it is closed", () => {
  order("switch", "life_oxygen", false);
  tileAt(4, 4).breached = true;
  wait(10);
  const air = airOf(live);
  expect(tileAt(4, 4).air).toBeLessThan(tileAt(11, 9).air);
  expect(air).toBeLessThan(.85);
  repair(live, [4, 4]);
  order("switch", "life_oxygen", true);
  wait(5);
  expect(airOf(live)).toBeGreaterThan(air);
});

test("a fire lasts long, then goes out by itself, or sooner with an extinguisher", () => {
  const flame = { look: "laser", damage: 1, ignoresShield: true, fire: 1 };
  hit(live, flame, [4, 9]);
  wait(5);
  expect(tileAt(4, 9)).toMatchObject({ fire: expect.closeTo(1 - 5 / combat.fire.lasts, 2), structure: 8 });
  wait(combat.fire.lasts - 4);
  expect(tileAt(4, 9)).toMatchObject({ fire: 0, structure: 8 });
  live = launch({ ...ship, components: [...ship.components, put("life_extinguisher_v1_t2", 5, 8)] }, objects);
  order("switch", "shield_generator", false);
  order("switch", "life_extinguisher", true);
  hit(live, flame, [4, 9]);
  wait(1.6);
  expect(tileAt(4, 9).fire).toBe(0);
});

test("a fire damages the machine on its tile, never the floor; forgotten, it breaks a small one", () => {
  hit(live, { look: "laser", damage: .001, ignoresShield: true, fire: 1 }, [5, 5]);
  expect(tileAt(5, 5).fire).toBe(1);
  live = launch(ship, objects);
  const { state } = live.machineOn.get("5,5")!, whole = state.structure;
  tileAt(5, 5).fire = 1;
  wait(10);
  expect(state.structure).toBeCloseTo(whole - 10 * combat.fire.damage, 1);
  wait(combat.fire.lasts - 10);
  expect(state.structure).toBe(0);
  expect([...live.tiles.values()].every((t) => t.state.structure === t.max)).toBe(true);
});

test("a machine all on fire is not damaged faster, and a reactor holds", () => {
  const reactor = the("power_reactor"), whole = reactor.state.structure;
  expect(reactor.tiles.length).toBeGreaterThan(1);
  for (const { state } of reactor.tiles) state.fire = 1;
  wait(10);
  expect(reactor.state.structure).toBeCloseTo(whole - 10 * combat.fire.damage, 1);
});

test("left alone, every fire ends", () => {
  for (let seed = 0; seed < 20; seed++) {
    live = launch({ ...ship, components: [] }, objects, {}, seed);
    tileAt(6, 6).fire = 1;
    let seconds = 0;
    for (; burning().some(Boolean) && seconds < 900; seconds++) wait(1);
    expect(seconds).toBeLessThan(900);
  }
}, 30_000);

/** Tiles on fire, left and right of the wall. */
const burning = () => [...live.tiles.values()].reduce((count, { position: [x], state }) => {
  if (state.fire > 0) count[x < 7 ? 0 : 1]!++;
  return count;
}, [0, 0]);
/** What burns never dies down, so that only the way of the fire is measured. */
const keepBurning = () => { for (const { state } of live.tiles.values()) if (state.fire > 0) state.fire = 1; };

test("a fire spreads; a wall slows it down, then lets it through", () => {
  /** Seconds before the fire is on the other side, the soonest of many tries. */
  const soonest = (plan: Ship, change = () => {}) => Math.min(...Array.from({ length: 30 }, (_, seed) => {
    live = launch(plan, objects, {}, seed);
    change();
    // The whole left side, so that it does not take long.
    for (const { position, state } of live.tiles.values()) if (position[0] < 7) state.fire = 1;
    let seconds = 0;
    for (; !burning()[1]; seconds++) {
      keepBurning();
      wait(1);
    }
    expect(burning()[0]).toBeGreaterThan(0);
    return seconds;
  }));
  const openDoors = () => { for (const door of live.barriers.keys()) give(live, { do: "door", door }); };
  const { wallSeconds, doorSeconds } = combat.fire;
  const free = soonest({ ...split("wall"), upgrades: [] }), wall = soonest(split("wall")), door = soonest(split("door"));
  expect(free).toBeLessThan(doorSeconds[0]!);
  expect(door).toBeGreaterThanOrEqual(doorSeconds[0]!);
  expect(door).toBeLessThan(wallSeconds[0]!);
  expect(wall).toBeGreaterThanOrEqual(wallSeconds[0]!);
  expect(soonest(split("door"), openDoors)).toBe(free);
}, 15_000);

test("a room open to space loses its air faster than by a breach, unless a door is closed", () => {
  const after = (plan: Ship, change: () => void) => {
    live = launch(plan, objects);
    change();
    wait(3);
    return airOf(live);
  };
  const breach = after(ship, () => { tileAt(4, 9).breached = true; }), hole = after(ship, () => destroy(4, 9));
  expect(hole).toBeLessThan(breach);
  // The last tile of a corner, closed on its two sides: no room sees the hole.
  const corner = { ...ship, upgrades: [
    { type: "door" as const, tier: 1, position: [4, 9] as Position, side: "north" as const },
    { type: "wall" as const, tier: 1, position: [4, 9] as Position, side: "east" as const },
  ] };
  expect(after(corner, () => destroy(4, 9))).toBeCloseTo(1);
  expect(after(corner, () => { destroy(4, 9); give(live, { do: "door", door: edgeKey(corner.upgrades[0]!) }); })).toBeLessThan(.9);
});

test("an open door of the hull empties the room and blows out its fire, then the air comes back", () => {
  const plan = split("wall"), upgrades = [...plan.upgrades, { type: "door" as const, tier: 1, position: [4, 9] as Position, side: "west" as const }];
  live = launch({ ...plan, upgrades }, objects);
  const door = edgeKey(upgrades.at(-1)!), turn = () => expect(give(live, { do: "door", door })).toBeUndefined();
  // Closed, it is a hull like another.
  wait(5);
  expect(airOf(live)).toBeCloseTo(1);
  tileAt(4, 9).fire = 1;
  tileAt(6, 6).fire = 1;
  turn();
  wait(8);
  expect(burning()).toEqual([0, 0]);
  expect(tileAt(6, 6).air).toBe(0);
  // The other side of the wall breathes.
  expect(tileAt(11, 9).air).toBeCloseTo(1);
  turn();
  wait(30);
  expect(tileAt(6, 6).air).toBeGreaterThan(.3);
});

test("a door of the hull stays on the ship after a battle, unless its tile is lost", () => {
  const doors = [[4, 9], [4, 4]].map((position) => ({ type: "door" as const, tier: 1, position: position as Position, side: "west" as const }));
  live = launch({ ...ship, upgrades: doors }, objects);
  destroy(4, 4);
  expect(wreckOf(live).ship.upgrades).toEqual([doors[0]]);
});

test("chance starts fires and breaches at the odds of the shot", () => {
  let fires = 0;
  for (let seed = 0; seed < 500; seed++) {
    live = launch(ship, objects, {}, seed);
    hit(live, { look: "laser", damage: 1, ignoresShield: true, fire: .2 }, [4, 4]);
    fires += tileAt(4, 4).fire;
  }
  expect(fires / 500).toBeCloseTo(.2, 1);
});

test("nothing burns without air, nor in a room open to space", () => {
  tileAt(4, 9).fire = 1;
  destroy(4, 8);
  destroy(5, 9);
  wait(6);
  expect(tileAt(4, 9).fire).toBe(0);
  live = launch({ ...ship, components: [] }, objects);
  tileAt(4, 9).fire = 1;
  for (const tile of live.tiles.values()) tile.state.air = 0;
  wait(3.2);
  expect(tileAt(4, 9).fire).toBe(0);
});

test("the effect tiles of a machine: those that stand, further with one more level", () => {
  live = launch({ ...ship, components: [...ship.components, put("life_infirmary_v1_t1", 5, 8)] }, objects);
  const care = the("life_infirmary"), has = (x: number, y: number) => reachOf(live, care).some((t) => t.join() === [x, y].join());
  const [x, y] = care.tiles[0]!.position;
  expect([has(x, y), has(x - 1, y), has(x - 1, y - 2), has(x + 4, y)]).toEqual([true, true, false, false]);
  const near = reachOf(live, care).length;
  destroy(x - 1, y);
  expect(reachOf(live, care)).toHaveLength(near - 1);
  care.state.manned = true;
  expect(reachOf(live, care).length).toBeGreaterThan(near);
  expect(reachOf(live, the("weapon_laser"))).toEqual([]);
});
