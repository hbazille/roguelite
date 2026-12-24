import { beforeEach, expect, test } from "vitest";
import {
  crewFor, defeatOf, give, hit, launch, levelOf, type LiveShip, type Member, slotsOf, statusOf, stockOf, store, take, totalOf,
} from "../src/sim/live";
import type { Position } from "../src/sim/ship";
import { put, ship, split, wordsFor } from "./livingShip";
import { objects } from "./objects";

let live: LiveShip, ada: Member;
const { the, order, wait, tileAt, tileOf, destroy } = wordsFor(() => live);
const go = (to: Position) => give(live, { do: "walk", member: 0, to });
const board = (plan = ship, size = 1) => {
  live = launch(plan, objects, {}, 1, crewFor(ship).slice(0, size));
  ada = live.crew[0]!;
};
beforeEach(() => board());

test("the crew walks around the machines and through doors, never through walls", () => {
  ada.state.position = [4, 4];
  // The row of machines in the middle of the ship is in the way.
  expect(go([4, 9])).toBe("Ada cannot get there");
  expect(go([11, 5])).toBeUndefined();
  wait(.2);
  expect(ada.state.task).toBe("walks");
  wait(6);
  expect(ada.state.position).toEqual([11, 5]);
  board(split("wall"));
  ada.state.position = [4, 4];
  expect(go([11, 5])).toBe("Ada cannot get there");
  board(split("door"));
  ada.state.position = [4, 4];
  expect(go([11, 5])).toBeUndefined();
});

test("someone who works on a machine gives it one more level", () => {
  board(ship, 0);
  const before = totalOf(live, "gives");
  board();
  go(tileOf(the("power_reactor")));
  wait(5);
  expect(ada.state.task).toBe("works");
  expect([levelOf(the("power_reactor")), totalOf(live, "gives")]).toEqual([2, before + 4]);
  go([8, 4]);
  wait(1);
  expect(totalOf(live, "gives")).toBe(before);
});

test("a legendary machine also gets better with someone", () => {
  board({ ...ship, components: [...ship.components.filter((c) => !c.id.includes("oxygen")), put("life_oxygen_v1_t4", 4, 8)] });
  order("switch", "weapon_laser", false);
  order("switch", "weapon_rocket", false);
  order("switch", "life_oxygen", true);
  the("life_oxygen").state.manned = true;
  expect(totalOf(live, "oxygen")).toBe(5);
});

test("without enough oxygen on its tile, someone loses health", () => {
  tileAt(...ada.state.position).air = .6;
  wait(.1);
  expect(ada.state.health).toBe(100);
  for (const tile of live.tiles.values()) tile.state.air = .1;
  order("switch", "life_oxygen", false);
  wait(3);
  expect(ada.state.health).toBeCloseTo(88, 0);
});

test("someone puts out a fire, and gets hurt", () => {
  ada.state.position = [4, 9];
  tileAt(4, 8).fire = 1;
  wait(1);
  expect(ada.state.task).toBe("fights a fire");
  wait(2.5);
  expect(tileAt(4, 8).fire).toBe(0);
  expect(ada.state.health).toBeCloseTo(85, 0);
});

test("the crew closes breaches, lays the floor again and repairs machines", () => {
  ada.state.position = [4, 9];
  tileAt(4, 8).breached = true;
  wait(4.1);
  expect(tileAt(4, 8).breached).toBe(false);
  destroy(5, 9);
  wait(6.1);
  expect(tileAt(5, 9).structure).toBeGreaterThan(0);
  board();
  const oxygen = the("life_oxygen");
  oxygen.state.structure = 0;
  go(tileOf(oxygen));
  wait(10);
  expect(statusOf(live, oxygen)).toBe("running");
});

test("a laser hurts the crew; a ship without crew left has lost", () => {
  order("switch", "shield_generator", false);
  const laser = { look: "laser", damage: 1, hurtsCrew: 15 };
  hit(live, laser, ada.state.position);
  expect(ada.state.health).toBe(85);
  expect(defeatOf(live)).toBeUndefined();
  hit(live, { ...laser, damage: 10 }, ada.state.position);
  expect([ada.state.task, defeatOf(live)]).toEqual(["dead", "Crew dead"]);
  expect(crewFor(ship)).toHaveLength(3);
});

test("missiles and drones take one slot each, scrap one slot for ten, money none", () => {
  // One storage of four slots.
  expect(slotsOf(live)).toEqual({ used: 0, all: 4 });
  expect(store(live, "scrap", 7)).toBe(0);
  expect(store(live, "scrap", 3)).toBe(0);
  expect(slotsOf(live).used).toBe(1);
  expect(store(live, "scrap", 1)).toBe(0);
  expect(slotsOf(live).used).toBe(2);
  expect([store(live, "rocket", 1), store(live, "drone", 1)]).toEqual([0, 0]);
  expect(slotsOf(live)).toEqual({ used: 4, all: 4 });
  // Full: only the slot of scrap already begun still has room.
  expect([store(live, "rocket", 1), store(live, "scrap", 12), store(live, "money", 500)]).toEqual([1, 3, 0]);
  expect([stockOf(live, "scrap"), stockOf(live, "money")]).toEqual([20, 500]);
  expect([take(live, "scrap", 21), take(live, "scrap", 10)]).toEqual([false, true]);
  expect(slotsOf(live).used).toBe(3);
});
