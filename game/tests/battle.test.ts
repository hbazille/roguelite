import { beforeEach, expect, test } from "vitest";
import { type Battle, claim, giveIn, spoilsOf, startBattle, stepBattle } from "../src/sim/battle";
import { generateShip } from "../src/sim/generator";
import { launch, STEP, stockOf } from "../src/sim/live";
import type { Ship } from "../src/sim/ship";
import { put, ship } from "./livingShip";
import { objects } from "./objects";

let battle: Battle;
const start = (first: Ship = ship, second: Ship = ship, captains = [false, false]) => {
  battle = startBattle(launch(first, objects, { rocket: 2 }, 1), launch(second, objects, { rocket: 2 }, 2), captains);
};
beforeEach(() => start());
const wait = (seconds: number) => { for (let i = 0; i < Math.round(seconds / STEP); i++) stepBattle(battle); };
const find = (who: number, component: string) => battle.fighters[who]!.live.machines.find((m) => m.object.component === component)!;
const happened = (who: number) => battle.fighters[who]!.events.map((e) => e.type);

test("a weapon needs a target; its shot takes a moment to reach the other ship", () => {
  const { index } = find(0, "weapon_rocket");
  expect(giveIn(battle, 0, { do: "auto", machine: index, on: true })).toBe("Choose a target first");
  giveIn(battle, 0, { do: "aim", machine: index, at: { position: [4, 4], toward: "south" } });
  wait(8.1);
  expect(giveIn(battle, 0, { do: "act", machine: index })).toBeUndefined();
  wait(.5);
  expect(battle.flights).toHaveLength(1);
  expect(happened(1)).not.toContain("impact");
  wait(1);
  expect(battle.flights).toHaveLength(0);
  expect(happened(1)).toContain("impact");
  expect(happened(0)).not.toContain("impact");
});

test("a weapon whose target is gone waits for another one", () => {
  const { index, state } = find(0, "weapon_laser");
  giveIn(battle, 0, { do: "aim", machine: index, at: { position: [4, 4], toward: "south" } });
  giveIn(battle, 0, { do: "auto", machine: index, on: true });
  battle.fighters[1].live.tiles.get("4,4")!.state.structure = 0;
  wait(.1);
  expect([battle.fighters[0].aims.has(index), state.auto]).toEqual([false, false]);
});

test("a hacking station acts on the other ship", () => {
  start({ ...ship, components: [...ship.components, put("nerve_hacking_v1_t3", 4, 8)] });
  const { index } = find(0, "nerve_hacking"), target = find(1, "life_oxygen");
  for (const name of ["weapon_laser", "weapon_rocket"]) giveIn(battle, 0, { do: "switch", machine: find(0, name).index, on: false });
  expect(giveIn(battle, 0, { do: "switch", machine: index, on: true })).toBeUndefined();
  giveIn(battle, 0, { do: "aim", machine: index, at: { machine: target.index } });
  giveIn(battle, 0, { do: "auto", machine: index, on: true });
  wait(10.2);
  expect(target.state.hacked[0]).toBeGreaterThan(14);
});

test("the battle ends when a reactor is destroyed", () => {
  find(1, "power_reactor").state.structure = 0;
  wait(.1);
  expect(battle.end).toMatchObject({ winner: 0, reason: "Reactor destroyed" });
});

test("the winner takes one component that is not broken, or scrap", () => {
  expect(claim(battle, "scrap")).toBe("The battle is not over");
  find(1, "power_reactor").state.structure = 0;
  wait(.1);
  const { spoils } = battle.end!;
  expect(spoils.components).toContain("life_oxygen_v1_t1");
  expect(spoils.components).not.toContain("power_reactor_v1_t1");
  expect(claim(battle, { component: "power_reactor_v1_t1" })).toBe("Not on the enemy ship");
  expect(claim(battle, "scrap")).toBeUndefined();
  // Two slots of the four are taken by rockets: 20 scrap fit.
  const kept = Math.min(20, spoils.scrap);
  expect(spoils.taken).toEqual({ scrap: kept, lost: spoils.scrap - kept });
  expect(stockOf(battle.fighters[0].live, "scrap")).toBe(kept);
  expect(claim(battle, { component: "life_oxygen_v1_t1" })).toBe("Already taken");
});

test("scrap follows the tier of the lost ship, with some chance around it", () => {
  const scraps = (tier: number) => Array.from({ length: 300 }, (_, seed) =>
    spoilsOf(launch({ ...ship, components: [put(`life_oxygen_v1_t${tier}`, 5, 5)] }, objects, {}, seed)).scrap);
  const mean = (list: number[]) => list.reduce((sum, n) => sum + n, 0) / list.length, low = scraps(1), high = scraps(3);
  expect(mean(low)).toBeCloseTo(20, -1);
  expect(mean(high) / mean(low)).toBeCloseTo(3, 0);
  expect(new Set(low).size).toBeGreaterThan(5);
});

test("two captains fight to the end, and always in the same way", () => {
  const made = (seed: number) => generateShip({ seed, size: "small", tier: 2, style: "mixed" }, objects).ship;
  const play = () => {
    start(made(1), made(2), [true, true]);
    wait(60);
    return JSON.stringify([battle.end, battle.fighters.map((f) => [f.live.state, f.live.machines.map((m) => m.state)])]);
  };
  const first = play();
  expect(happened(0)).toContain("impact");
  expect(happened(1)).toContain("impact");
  expect(play()).toBe(first);
});
