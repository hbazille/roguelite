import { beforeEach, expect, test } from "vitest";
import combat from "../src/data/combat.json";
import starterShip from "../src/data/starterShip.json";
import { type Battle, gainsOf, giveIn, isBeaten, spoilsOf, startBattle, stepBattle } from "../src/sim/battle";
import { generateShip } from "../src/sim/generator";
import { launch, STEP } from "../src/sim/live";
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
  wait(18.1);
  expect(giveIn(battle, 0, { do: "act", machine: index })).toBeUndefined();
  wait(combat.flightSeconds - .3);
  expect(battle.flights).toHaveLength(1);
  expect(happened(1)).not.toContain("impact");
  wait(.6);
  expect(battle.flights).toHaveLength(0);
  expect(happened(1)).toContain("impact");
  expect(happened(0)).not.toContain("impact");
});

test("on its own, an ion cannon opens the shield for the laser that shoots with it", () => {
  start(starterShip as Ship, starterShip as Ship);
  for (const component of ["weapon_ion", "weapon_laser"]) {
    giveIn(battle, 0, { do: "aim", machine: find(0, component).index, at: { position: find(1, "power_reactor").tiles[0]!.position, toward: "south" } });
    giveIn(battle, 0, { do: "auto", machine: find(0, component).index, on: true });
  }
  wait(10);
  expect(find(1, "power_reactor").state.structure).toBe(find(1, "power_reactor").spec.structure - 1);
});

test("on Auto, an ion cannon lets almost all the lasers of its tier through", () => {
  start(starterShip as Ship, starterShip as Ship);
  const target = find(1, "power_reactor").tiles[0]!.position;
  for (const component of ["weapon_ion", "weapon_laser"]) {
    giveIn(battle, 0, { do: "aim", machine: find(0, component).index, at: { position: target, toward: "south" } });
    giveIn(battle, 0, { do: "auto", machine: find(0, component).index, on: true });
  }
  const lasers: string[] = [];
  for (let i = 0; i < 700; i++) {
    wait(.1);
    for (const event of battle.fighters[1].events.splice(0)) {
      if ((event.type === "blocked" || event.type === "impact") && event.shot.beam) lasers.push(event.type);
    }
  }
  expect(lasers.length).toBeGreaterThanOrEqual(6);
  expect(lasers.filter((type) => type === "blocked").length).toBeLessThanOrEqual(1);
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
  for (const name of ["weapon_laser", "weapon_rocket", "shield_generator"]) giveIn(battle, 0, { do: "switch", machine: find(0, name).index, on: false });
  expect(giveIn(battle, 0, { do: "switch", machine: index, on: true })).toBeUndefined();
  giveIn(battle, 0, { do: "aim", machine: index, at: { machine: target.index } });
  giveIn(battle, 0, { do: "auto", machine: index, on: true });
  wait(15.2);
  expect(target.state.hacked[0]).toBeGreaterThan(21);
});

test("the battle ends when a reactor explodes, and nothing is left to take", () => {
  find(1, "power_reactor").state.structure = 0;
  wait(.1);
  expect(battle.end).toEqual({ winner: 0, reason: "Reactor destroyed", spoils: undefined });
  expect([gainsOf(battle, 0).spoils, isBeaten(battle, 1)]).toEqual([undefined, true]);
});

test("once its crew is dead, the winner chooses between all the components of the enemy that are whole, but its reactor", () => {
  const { live } = battle.fighters[1], broken = find(1, "life_oxygen"), torn = find(1, "nerve_storage"), reactor = find(1, "power_reactor");
  broken.state.structure = 0;
  torn.tiles[0]!.state.structure = 0;
  const whole = live.machines.filter((m) => ![broken, torn, reactor].includes(m)).map((m) => m.object.id);
  expect(spoilsOf(live)!.components).toEqual([...new Set(whole)].sort());
});

test("the winner saves half of the missiles and drones that the enemy still has", () => {
  const ammoOf = (hold: Record<string, number>) => spoilsOf(launch(ship, objects, hold))!.ammo;
  expect([ammoOf({ rocket: 3, drone: 1 }), ammoOf({})]).toEqual([{ rocket: 2, drone: 1 }, {}]);
});

test("a ship jumps away after some seconds, if its engines hold until then", () => {
  const fast: Ship = { ...ship, components: [...ship.components, put("thruster_engine_v1_t2", 4, 8)] };
  const jump = () => giveIn(battle, 0, { do: "jump", on: true });
  expect(jump()).toBe("No jump: no engine");
  start(fast);
  expect(jump()).toBeUndefined();
  wait(14.8);
  expect(battle.end).toBeUndefined();
  wait(.4);
  expect(battle.end).toMatchObject({ fled: 0 });
  start(fast);
  jump();
  wait(5);
  find(0, "nerve_bridge").state.structure = 0;
  wait(.1);
  expect(battle.fighters[0].live.state.jump).toBeUndefined();
  expect(happened(0)).toContain("grounded");
});

test("a captain without anything to shoot offers to pay for its life, then jumps away", () => {
  const gunless = { ...ship, components: [...ship.components.filter((c) => !c.id.startsWith("weapon")), put("thruster_engine_v1_t2", 4, 8)] };
  start(ship, gunless, [false, true]);
  wait(47);
  const { ransom } = battle.offer!, { seconds } = battle.fighters[0].live.state;
  expect([ransom.money, ransom.scrap].every((n) => n > 0)).toBe(true);
  wait(5);
  expect(battle.fighters[0].live.state.seconds).toBe(seconds);
  expect(giveIn(battle, 1, { do: "answer", accept: true })).toBe("Nobody offers anything");
  expect(giveIn(battle, 0, { do: "answer", accept: false })).toBeUndefined();
  wait(18);
  expect(battle.offer).toBeUndefined();
  expect(battle.end).toMatchObject({ fled: 1 });
  start(ship, gunless, [false, true]);
  wait(47);
  giveIn(battle, 0, { do: "answer", accept: true });
  expect(battle.end).toMatchObject({ spared: 1, ransom });
  // Only the one that is paid gets the ransom, and nobody was beaten.
  expect([gainsOf(battle, 0), gainsOf(battle, 1), isBeaten(battle, 0), isBeaten(battle, 1)]).toEqual([{ ransom }, {}, false, false]);
});

test("a captain that loses all its guns gives up or fights to the end, by chance", () => {
  const armed: Ship = { ...ship, components: [...ship.components, put("thruster_engine_v1_t2", 4, 8)] };
  const choices = Array.from({ length: 12 }, (_, seed) => {
    battle = startBattle(launch(ship, objects), launch(armed, objects, { rocket: 2 }, seed), [false, true]);
    for (const m of battle.fighters[1].live.machines) if (m.spec.shot) m.state.structure = 0;
    battle.fighters[1].live.state.seconds = 45;
    wait(2);
    return battle.offer ? "offers" : "fights";
  });
  expect(new Set(choices).size).toBe(2);
});

test("scrap follows the tier of the lost ship, with some chance around it", () => {
  const scraps = (tier: number) => Array.from({ length: 300 }, (_, seed) =>
    spoilsOf(launch({ ...ship, components: [put(`life_oxygen_v1_t${tier}`, 5, 5)] }, objects, {}, seed))!.scrap);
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
