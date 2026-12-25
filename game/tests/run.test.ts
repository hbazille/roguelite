import { beforeEach, expect, test } from "vitest";
import { generateShip } from "../src/sim/generator";
import { driveOf, launch, slotsFor } from "../src/sim/live";
import { objectOf } from "../src/sim/objects";
import {
  afterBattle, build, buy, castOff, claim, DIFFICULTIES, FOES, holdAfter, leave, nextBattle, type Offer, type Run, scrapComponent, scrapThatFits, startRun,
  stow, throwAway, whyGrounded, whyNotBuild, whyNotBuy, whyNotLeave,
} from "../src/sim/run";
import { addComponent, addTile, removeComponent, setHull, setUpgrade, type Ship } from "../src/sim/ship";
import { put, ship as plain } from "./livingShip";
import { objects } from "./objects";

/** The ship of the tests, that can jump: 48 tiles, a storage of 4 slots. */
const ship: Ship = { ...plain, components: [...plain.components, put("thruster_engine_v1_t2", 4, 8)] };
let run: Run;
beforeEach(() => { run = { ...startRun(ship, objects, 1), hold: { scrap: 30 } }; });
const spoils = { components: ["life_oxygen_v1_t1"], scrap: 20, money: 12 };

test("a run starts with what the machines use, as far as the storage allows", () => {
  expect(startRun(ship, objects, 1).hold).toEqual({ money: 30, scrap: 10, rocket: 3 });
  expect(startRun({ ...ship, components: ship.components.filter((c) => !c.id.includes("rocket")) }, objects, 1).hold).toEqual({ money: 30, scrap: 10 });
});

test("an easier run starts with a larger ship and more goods, and every first ship can jump at once", () => {
  const holds = DIFFICULTIES.map((d) => startRun(d.ship, objects, 1, { goods: d.goods }).hold);
  for (const list of [DIFFICULTIES.map((d) => d.ship.tiles.length), holds.map((h) => h.money!), holds.map((h) => h.scrap!)]) {
    expect(list).toEqual([...new Set(list)].sort((a, b) => b - a));
  }
  // Everything fits in the storage.
  expect(holds.map(({ money, scrap }) => ({ money, scrap }))).toEqual(DIFFICULTIES.map((d) => d.goods));
  for (const { ship } of DIFFICULTIES) expect(driveOf(launch(ship, objects)).grounded).toBeUndefined();
});

test("chosen criteria make every enemy, the list is left aside", () => {
  const foe = { seed: 3, size: "medium", tier: 3 }, chosen = startRun(ship, objects, 1, { foe });
  for (const met of [0, 4]) {
    const enemy = nextBattle({ ...chosen, met }).fighters[1].live.ship;
    expect(enemy.hull).toBe(3);
    expect(enemy).toEqual(generateShip({ ...foe, seed: foe.seed + met }, objects).ship);
  }
});

test("the enemies start small and of tier 1, and their tier never goes down", () => {
  expect(FOES[0]).toEqual({ size: "small", tier: 1 });
  expect(FOES.map((f) => f.tier)).toEqual(FOES.map((f) => f.tier).sort());
});

test("floor, walls and hull cost scrap; taking back what was just added costs nothing", () => {
  const larger = addTile(ship, [12, 4]);
  expect(holdAfter(run, larger).scrap).toBe(25);
  expect(holdAfter(run, setUpgrade(ship, { type: "door", tier: 2, position: [8, 8], side: "north" })).scrap).toBe(26);
  // The hull of the ship is already of tier 2.
  expect(whyNotBuild(run, setHull(ship, 3))).toBe("30 more scrap needed");
  expect(whyNotBuild(run, larger)).toBeUndefined();
  expect(holdAfter(run, ship).scrap).toBe(30);
  const poor = { ...run, hold: { scrap: 3 } };
  expect(whyNotBuild(poor, larger)).toBe("2 more scrap needed");
});

test("components come from the storage, and go back to it", () => {
  const spare = put("life_oxygen_v1_t1", 9, 8), more = addComponent(ship, spare);
  expect(whyNotBuild(run, more)).toBe("None left in the storage");
  run = { ...run, hold: { life_oxygen_v1_t1: 1 } };
  expect(whyNotBuild(run, more)).toBeUndefined();
  expect(holdAfter(run, more).life_oxygen_v1_t1).toBe(0);
  const laser = ship.components.find((c) => c.id.startsWith("weapon_laser"))!, without = removeComponent(ship, laser);
  expect(holdAfter(run, without)[laser.id]).toBe(1);
  run = { ...run, hold: { rocket: 4 } };
  expect(whyNotBuild(run, without)).toBe("The storage is full");
  // Thrown away, it needs no room.
  expect(scrapComponent(run, laser).ship.components).not.toContain(laser);
  // The storage itself is in use.
  expect(scrapComponent(run, ship.components.find((c) => c.id.includes("storage"))!)).toBe(run);
});

test("the winner takes one component, which waits in the reserve without a free slot, or scrap", () => {
  const full = { ...run, hold: { rocket: 4 }, spoils };
  const waits = claim(full, { component: "life_oxygen_v1_t1" });
  expect(waits).toMatchObject({ hold: { rocket: 4 }, reserve: { life_oxygen_v1_t1: 1 } });
  expect(waits.spoils).toBeUndefined();
  const freed = claim(throwAway(full, "rocket", 1), { component: "life_oxygen_v1_t1" });
  expect(freed.hold).toEqual({ rocket: 3, life_oxygen_v1_t1: 1 });
  expect(freed.spoils).toBeUndefined();
  expect(claim(freed, "scrap")).toBe(freed);
  expect(claim({ ...run, spoils }, { component: "weapon_laser_v1_t1" }).spoils).toBe(spoils);
  // 35 scrap and 20 more: only 40 fit in four slots.
  expect(claim({ ...run, hold: { scrap: 35 }, spoils }, "scrap").hold.scrap).toBe(40);
  expect(scrapThatFits({ ...run, hold: { scrap: 35 }, spoils })).toBe(5);
});

test("after a battle, lost tiles stay lost and their machines go to the reserve, not to the storage", () => {
  const battle = nextBattle(run), { live } = battle.fighters[0];
  // The row of machines is cut: what is below no longer holds to the bridge.
  for (let x = 4; x < 12; x++) live.tiles.get(`${x},7`)!.state.structure = 0;
  live.crew[0]!.state.health = 0;
  battle.end = { winner: 0, reason: "Crew dead", spoils };
  const next = afterBattle(run, battle), behind = castOff(next.ship, objects);
  const lost = ship.components.filter((c) => !next.ship.components.includes(c)).map((c) => c.id), { reserve = {} } = next;
  expect(next).toMatchObject({ met: 1, wins: 1, spoils, hold: { scrap: 30, money: 12 }, dead: ["Ada"] });
  expect(lost).toHaveLength(3);
  // The storage had one free slot: it is not used.
  expect([Object.values(reserve).reduce((sum, count) => sum + count, 0), slotsFor(next.hold)]).toEqual([3, 3]);
  for (const id of lost) expect(reserve[id]).toBeGreaterThan(0);
  expect(next.crew).toHaveLength(run.crew.length - 1);
  expect([next.ship.tiles.length, next.ship.components.length]).toEqual([40, ship.components.length - 3]);
  expect([behind.tiles, behind.ship.tiles.length]).toEqual([16, 24]);
  expect(behind.components.map((c) => c.id)).toContain("thruster_engine_v1_t2");
  expect(whyNotLeave(next, next.ship)).toMatch(/^No /);
  // The engine is recovered, and put on what is left.
  expect(holdAfter(next, removeComponent(next.ship, next.ship.components.at(-1)!)).thruster_engine_v1_t2).toBe(1);
});

test("a ship that lacks nothing jumps, without its spoils, to the next battle", () => {
  expect(whyGrounded(plain, objects)).toBe("No engine");
  expect(whyNotLeave({ ...run, spoils }, ship)).toBeUndefined();
  const next = leave({ ...run, spoils }, addTile(ship, [12, 4]));
  expect(next.spoils).toBeUndefined();
  expect([next.ship.tiles.length, next.hold.scrap]).toEqual([49, 25]);
  const again = nextBattle({ ...next, met: 3 });
  expect(again.fighters[1].live.ship.tiles.length).toBeGreaterThan(0);
  expect(slotsFor(build(next, next.ship).hold)).toBe(3);
});

test("the ransom of an enemy goes to the storage", () => {
  const battle = nextBattle(run);
  battle.end = { spared: 1, ransom: { money: 25, scrap: 20 }, reason: "Paid for its life" };
  // 30 scrap and 20 more: only 40 fit in four slots.
  expect(afterBattle(run, battle)).toMatchObject({ hold: { money: 25, scrap: 40 }, wins: 0, spoils: undefined });
});

test("the shop sells ammunition, components and crew for money", () => {
  const battle = nextBattle(run);
  battle.fighters[0].live.crew[0]!.state.health = 0;
  battle.end = { fled: 1, reason: "Jumped away" };
  const stop = { ...afterBattle(run, battle), hold: { money: 40, rocket: 3 } };
  const idsOf = (now: Run, kind: Offer["kind"]) => now.shop!.filter((o) => o.kind === kind && o.left).map((o) => o.id);
  const leftOf = (now: Run, id: string) => now.shop!.find((o) => o.id === id)!.left, [first, second] = idsOf(stop, "crew") as [string, string];
  expect([...idsOf(stop, "crew"), ...stop.crew]).toHaveLength(4);
  expect(idsOf(stop, "crew")).not.toContain("Ada");
  const armed = buy(stop, "rocket");
  expect([armed.hold, leftOf(armed, "rocket")]).toEqual([{ money: 37, rocket: 4 }, leftOf(stop, "rocket") - 1]);
  expect(whyNotBuy(armed, "drone")).toBe("The storage is full");
  const hired = buy(armed, first);
  expect([hired.crew.length, hired.hold.money, idsOf(hired, "crew")]).toEqual([3, 7, [second]]);
  expect(whyNotBuy(hired, first)).toBe("Nothing left");
  expect(whyNotBuy(hired, second)).toBe("Not enough money");
  expect(whyNotBuy({ ...hired, hold: { money: 99 }, crew: ["A", "B", "C", "D", "E"] }, second)).toMatch(/^No room/);
  expect(buy(hired, "drone")).toBe(hired);
  expect(leave(hired, hired.ship).shop).toBeUndefined();
});

test("the shop has components of the tier of the next enemy, one of each kind", () => {
  const shops = Array.from({ length: 12 }, (_, seed) => {
    const now = { ...run, seed, met: seed % 9 }, battle = nextBattle(now);
    battle.end = { fled: 1, reason: "Jumped away" };
    return afterBattle(now, battle);
  });
  for (const stop of shops) {
    const machines = stop.shop!.filter((o) => o.kind === "component"), tier = FOES[Math.min(stop.met, FOES.length - 1)]!.tier;
    expect(new Set(machines.map((o) => objectOf(objects, o.id).component)).size).toBe(3);
    expect(machines.every((o) => objectOf(objects, o.id).tier === tier && o.price === 25 * tier)).toBe(true);
  }
});

test("a component needs no storage to be bought: it waits beside the ship, and is lost at the jump", () => {
  const battle = nextBattle(run);
  battle.end = { fled: 1, reason: "Jumped away" };
  const rich: Run = { ...afterBattle(run, battle), hold: { money: 60, rocket: 4 } };
  const [one, two] = rich.shop!.filter((o) => o.kind === "component").map((o) => o.id);
  const next = buy(rich, one!);
  expect([next.hold, next.reserve]).toEqual([{ money: 35, rocket: 4 }, { [one!]: 1 }]);
  expect([whyNotBuy(next, one!), whyNotBuy(next, two!)]).toEqual(["Nothing left", undefined]);
  // The storage is full: it can only be placed, or lost.
  expect(stow(next, one!)).toBe(next);
  expect(leave(next, next.ship).reserve).toBeUndefined();
  const stored = stow(throwAway(next, "rocket", 1), one!);
  expect([stored.hold[one!], stored.reserve?.[one!] ?? 0]).toEqual([1, 0]);
});

test("a component that was bought is placed before one of the storage", () => {
  const id = "life_oxygen_v1_t1", more = addComponent(ship, put(id, 9, 8));
  const bought: Run = { ...run, hold: { [id]: 1 }, reserve: { [id]: 1 } };
  expect(whyNotBuild(bought, more)).toBeUndefined();
  const placed = build(bought, more);
  expect([placed.hold[id], placed.reserve?.[id] ?? 0]).toEqual([1, 0]);
});
