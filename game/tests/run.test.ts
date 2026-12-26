import { beforeEach, expect, test } from "vitest";
import { generateShip } from "../src/sim/generator";
import { cargoOf, driveOf, give, hit, launch, type Member, step } from "../src/sim/live";
import { objectOf } from "../src/sim/objects";
import {
  abandon, afterBattle, build, buy, castOff, claim, DIFFICULTIES, FOES, leave, nextBattle, type Offer, pack, type Packed, RESERVE_SIZE, type Run, startRun,
  stockAfter, surplusOf, takenIn, unpack, whyGrounded, whyNotBuild, whyNotBuy, whyNotLeave,
} from "../src/sim/run";
import { addComponent, addTile, removeComponent, setHull, setUpgrade, type Ship } from "../src/sim/ship";
import { put, ship as plain } from "./livingShip";
import { objects } from "./objects";

/** The ship of the tests, that can jump: 48 tiles, a storage of 4 slots. */
const ship: Ship = { ...plain, components: [...plain.components, put("thruster_engine_v1_t2", 4, 8)] };
let run: Run;
beforeEach(() => { run = { ...startRun(ship, objects, 1), hold: { scrap: 30 } }; });
const spoils = { components: ["life_oxygen_v1_t1"], scrap: 20, money: 12, ammo: {} };

test("a run starts with what the machines use, as far as the storage allows", () => {
  expect(startRun(ship, objects, 1).hold).toEqual({ money: 30, scrap: 10, rocket: 4 });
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
  expect(stockAfter(run, larger).hold.scrap).toBe(25);
  expect(stockAfter(run, setUpgrade(ship, { type: "door", tier: 2, position: [8, 8], side: "north" })).hold.scrap).toBe(26);
  // The hull of the ship is already of tier 2.
  expect(whyNotBuild(run, setHull(ship, 3))).toBe("30 more scrap needed");
  expect(whyNotBuild(run, larger)).toBeUndefined();
  expect(stockAfter(run, ship).hold.scrap).toBe(30);
  const poor = { ...run, hold: { scrap: 3 } };
  expect(whyNotBuild(poor, larger)).toBe("2 more scrap needed");
});

test("components come from the reserve, and go back to it, even when the storage is full", () => {
  const more = addComponent(ship, put("life_oxygen_v1_t1", 9, 8));
  expect(whyNotBuild(run, more)).toBe("None left in the reserve");
  run = { ...run, hold: { rocket: 4 }, reserve: { life_oxygen_v1_t1: 1 } };
  expect(whyNotBuild(run, more)).toBeUndefined();
  expect(build(run, more).reserve).toEqual({});
  const laser = ship.components.find((c) => c.id.startsWith("weapon_laser"))!, without = removeComponent(ship, laser);
  expect(whyNotBuild(run, without)).toBeUndefined();
  expect(build(run, without)).toMatchObject({ hold: { rocket: 4 }, reserve: { life_oxygen_v1_t1: 1, [laser.id]: 1 } });
  // The storage itself is in use.
  expect(whyNotBuild(run, removeComponent(ship, ship.components.find((c) => c.id.includes("storage"))!))).toBe("The storage is full");
});

test("the reserve holds four components: once full, one more is refused, or takes the place of another", () => {
  const spare = "life_oxygen_v1_t1", full: Run = { ...run, hold: { scrap: 30, money: 99 }, reserve: { [spare]: RESERVE_SIZE } };
  expect([RESERVE_SIZE, whyNotLeave(full, ship)]).toEqual([4, undefined]);
  const laser = ship.components.find((c) => c.id.startsWith("weapon_laser"))!, without = removeComponent(ship, laser);
  expect(whyNotBuild(full, without)).toBe("The reserve is full");
  // One is placed, another one is removed: they are swapped.
  expect(whyNotBuild(full, addComponent(without, put(spare, 9, 8)))).toBeUndefined();
  const shop: Offer[] = [{ kind: "component", id: laser.id, price: 25, left: 1 }];
  expect(whyNotBuy({ ...full, shop }, laser.id)).toBe("The reserve is full");
  expect(whyNotBuy({ ...abandon(full, spare), shop }, laser.id)).toBeUndefined();
  expect(abandon(full, laser.id)).toBe(full);
  const won = { ...full, spoils: { ...spoils, components: [laser.id] } };
  expect(claim(won, { component: laser.id })).toBe(won);
  expect(claim(won, { component: laser.id, instead: "weapon_ion_v1_t1" })).toBe(won);
  expect(claim(won, { component: laser.id, instead: spare }).reserve).toEqual({ [spare]: 3, [laser.id]: 1 });
});

test("what falls in a full reserve during a battle must be sorted before the jump", () => {
  const spare = "life_oxygen_v1_t1", over: Run = { ...run, reserve: { [spare]: RESERVE_SIZE + 1 } };
  const laser = ship.components.find((c) => c.id.startsWith("weapon_laser"))!;
  expect([surplusOf(over.reserve), whyNotLeave(over, ship)]).toEqual([1, "Too many components in the reserve"]);
  // The ship can still be built, as long as nothing more comes.
  expect([whyNotBuild(over, addTile(ship, [12, 4])), whyNotBuild(over, removeComponent(ship, laser))]).toEqual([undefined, "The reserve is full"]);
  expect([whyNotLeave(over, addComponent(ship, put(spare, 9, 8))), whyNotLeave(abandon(over, spare), ship)]).toEqual([undefined, undefined]);
});

test("the winner takes one component, which goes to the reserve, or scrap: neither needs a slot", () => {
  const full = { ...run, hold: { rocket: 4, scrap: 35 }, spoils };
  const won = claim(full, { component: "life_oxygen_v1_t1" });
  expect(won).toMatchObject({ hold: { rocket: 4, scrap: 35 }, reserve: { life_oxygen_v1_t1: 1 } });
  expect(won.spoils).toBeUndefined();
  expect(claim(won, "scrap")).toBe(won);
  expect(claim(full, { component: "weapon_laser_v1_t1" })).toBe(full);
  expect(claim(full, "scrap").hold).toEqual({ rocket: 4, scrap: 55 });
});

test("missiles and drones come with the scrap, as many as the storage can hold, never with a component", () => {
  const found = { ...run, spoils: { ...spoils, ammo: { rocket: 2, drone: 3 } } };
  expect(claim(found, "scrap").hold).toEqual({ scrap: 50, rocket: 2, drone: 2 });
  expect(claim({ ...found, hold: { rocket: 4 } }, "scrap").hold).toEqual({ scrap: 20, rocket: 4, drone: 0 });
  expect(claim(found, { component: "life_oxygen_v1_t1" }).hold).toEqual({ scrap: 30 });
});

test("an enemy has ammunition for each kind of machine that uses some, and only for them", () => {
  const seen = new Set<string>();
  for (let seed = 0; seed < 40; seed++) {
    const { live } = nextBattle({ ...run, seed, met: seed % FOES.length }).fighters[1], hold = cargoOf(live);
    const isAboard = (name: string) => live.machines.some((m) => m.object.component === name);
    for (const [name, item] of [["weapon_rocket", "rocket"], ["weapon_drone_bay", "drone"]] as const) {
      expect((hold[item] ?? 0) > 0, `${item} of the enemy ${seed}`).toBe(isAboard(name));
      if (isAboard(name)) seen.add(item);
    }
  }
  expect(seen.size).toBe(2);
});

test("the storages of a ship fill one after the other", () => {
  const second = put("nerve_storage_v1_t1", 9, 8), larger = addComponent(ship, second), first = ship.components.find((c) => c.id.includes("storage"))!;
  const taken = (rocket: number) => [first, second].map((storage) => takenIn(larger, objects, { rocket, scrap: 90 }, storage));
  expect([taken(0), taken(3), taken(6), taken(8)]).toEqual([[0, 0], [3, 0], [4, 2], [4, 4]]);
  expect(takenIn(ship, objects, { rocket: 6 }, second)).toBe(0);
});

test("after a battle, lost tiles stay lost, and the machines without any floor are in the reserve", () => {
  const battle = nextBattle(run), { live } = battle.fighters[0];
  // The row of machines is cut: what is below no longer holds to the bridge.
  for (let x = 4; x < 12; x++) hit(live, { look: "rocket", damage: 20, breaksFloor: 9, ignoresShield: true }, [x, 7]);
  live.crew[0]!.state.health = 0;
  battle.end = { winner: 0, reason: "Crew dead", spoils };
  const next = afterBattle(run, battle), behind = castOff(next.ship, objects);
  const lost = ship.components.filter((c) => !next.ship.components.includes(c)).map((c) => c.id), { reserve } = next;
  expect(next).toMatchObject({ met: 1, wins: 1, spoils, hold: { scrap: 30, money: 12 }, dead: ["Ada"] });
  expect(lost).toEqual(["shield_generator_v1_t2", "weapon_rocket_v2_t1"]);
  expect(Object.values(reserve).reduce((sum, count) => sum + count, 0)).toBe(2);
  for (const id of lost) expect(reserve[id]).toBeGreaterThan(0);
  expect(next.crew).toHaveLength(run.crew.length - 1);
  expect([next.ship.tiles.length, next.ship.components.length]).toEqual([40, ship.components.length - 2]);
  expect([behind.tiles, behind.ship.tiles.length]).toEqual([16, 24]);
  expect(behind.components.map((c) => c.id)).toContain("thruster_engine_v1_t2");
  expect(whyNotLeave(next, next.ship)).toMatch(/^No /);
  // The reactor still holds by one tile: it stays there, and follows, but nobody jumps before it has its floor again.
  expect(behind.ship.components.map((c) => c.id)).toContain("power_reactor_v1_t1");
  const ready = { ...run, ship: { ...ship, tiles: ship.tiles.filter((tile) => tile.position.join() !== "4,7") } };
  expect(whyNotLeave(ready, ready.ship)).toBe("Needs floor under it");
  expect(whyNotLeave(ready, addTile(ready.ship, [4, 7]))).toBeUndefined();
  // The engine is recovered, and put on what is left.
  expect(build(next, removeComponent(next.ship, next.ship.components.at(-1)!)).reserve.thruster_engine_v1_t2).toBe(1);
});

test("the crew starts a battle where the last one ended, and goes back to work", () => {
  const battle = nextBattle(run), { live } = battle.fighters[0], [ada, bolt] = live.crew as [Member, Member];
  const machine = (name: string) => live.machines.find((m) => m.object.component === name)!, laser = machine("weapon_laser");
  expect(give(live, { do: "walk", member: 0, to: laser.tiles[0]!.position })).toBeUndefined();
  // Bolt is still on the way: where they go is what counts.
  for (let i = 0; i < 600; i++) step(live);
  expect(give(live, { do: "walk", member: 1, to: [4, 4] })).toBeUndefined();
  step(live);
  expect(bolt.state.position).not.toEqual([4, 4]);
  battle.end = { fled: 0, reason: "Jumped away" };
  const next = afterBattle(run, battle), crewOf = (now: Run) => nextBattle(now).fighters[0].live.crew.map((m) => m.state);
  expect(crewOf(next).slice(0, 2)).toMatchObject([{ position: ada.state.position, station: laser.index }, { position: [4, 4], path: [] }]);
  expect(crewOf(next)[1]!.station).toBeUndefined();
  // The laser is taken away, then put elsewhere: Ada follows it. Without it, they stay where they were.
  const without = removeComponent(ship, laser.placed), moved = addComponent(without, put(laser.placed.id, 10, 5, 90));
  const [follows] = crewOf({ ...next, ship: moved }), [stays] = crewOf({ ...next, ship: without });
  expect(moved.components[follows!.station!]!.position).toEqual([10, 5]);
  expect([stays!.position, stays!.station]).toEqual([ada.state.position, undefined]);
  // Someone new takes a machine that nobody works on.
  const recruit = crewOf({ ...next, crew: ["Ada", "Zeph"] })[1];
  expect(recruit!.station).not.toBe(laser.index);
});

test("a ship that lacks nothing jumps, without its spoils, to the next battle", () => {
  expect(whyGrounded(plain, objects)).toBe("No engine");
  expect(whyNotLeave({ ...run, spoils }, ship)).toBeUndefined();
  const next = leave({ ...run, spoils }, addTile(ship, [12, 4]));
  expect(next.spoils).toBeUndefined();
  expect([next.ship.tiles.length, next.hold.scrap]).toEqual([49, 25]);
  const again = nextBattle({ ...next, met: 3 });
  expect(again.fighters[1].live.ship.tiles.length).toBeGreaterThan(0);
});

test("the ransom of an enemy is kept, whatever the storage holds", () => {
  const battle = nextBattle(run);
  battle.end = { spared: 1, ransom: { money: 25, scrap: 20 }, reason: "Paid for its life" };
  expect(afterBattle(run, battle)).toMatchObject({ hold: { money: 25, scrap: 50 }, wins: 0, spoils: undefined });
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

test("the shop has components of the tier of the next enemy, one of each kind; sometimes one is a tier above", () => {
  const shops = Array.from({ length: 12 }, (_, seed) => {
    const now = { ...run, seed, met: seed % 9 }, battle = nextBattle(now);
    battle.end = { fled: 1, reason: "Jumped away" };
    return afterBattle(now, battle);
  });
  const seen: number[] = [];
  for (const stop of shops) {
    const machines = stop.shop!.filter((o) => o.kind === "component"), tier = FOES[Math.min(stop.met, FOES.length - 1)]!.tier;
    expect(new Set(machines.map((o) => objectOf(objects, o.id).component)).size).toBe(3);
    const tiers = machines.map((o) => objectOf(objects, o.id).tier!), better = tiers.filter((of) => of !== tier);
    expect(machines.map((o) => o.price)).toEqual(tiers.map((of) => 25 * of));
    expect(better).toEqual(better.length ? [tier + 1] : []);
    seen.push(better.length);
  }
  expect(new Set(seen)).toEqual(new Set([0, 1]));
});

test("a component needs no storage to be bought: it waits in the reserve, which follows the ship at each jump", () => {
  const battle = nextBattle(run);
  battle.end = { fled: 1, reason: "Jumped away" };
  const rich: Run = { ...afterBattle(run, battle), hold: { money: 60, rocket: 4 } };
  // The first one can be a better one, and cost more.
  const [, one, two] = rich.shop!.filter((o) => o.kind === "component").map((o) => o.id);
  const next = buy(rich, one!);
  expect([next.hold, next.reserve]).toEqual([{ money: 35, rocket: 4 }, { [one!]: 1 }]);
  expect([whyNotBuy(next, one!), whyNotBuy(next, two!)]).toEqual(["Nothing left", undefined]);
  const gone = leave(next, next.ship), again = nextBattle(gone);
  again.end = { fled: 1, reason: "Jumped away" };
  expect([gone.reserve, afterBattle(gone, again).reserve]).toEqual([{ [one!]: 1 }, { [one!]: 1 }]);
});

test("a run is kept as text and goes on exactly where it was, also with a ship that cannot fly yet", () => {
  const readBack = (now: Run, isDocked: boolean) => unpack(JSON.parse(JSON.stringify(pack({ run: now, isDocked }))) as Packed, objects);
  const battle = nextBattle(run);
  battle.end = { winner: 0, reason: "Crew dead", spoils };
  const stop = claim(afterBattle(run, battle), { component: "life_oxygen_v1_t1" }), left = readBack(stop, true)!;
  expect(left.isDocked).toBe(true);
  expect(JSON.stringify(left.run)).toBe(JSON.stringify(stop));
  // The next battle is the same one, with the same enemy, the same crew at the same posts and the same goods.
  const fightersOf = (now: Run) => nextBattle(now).fighters.map(({ live }) => [live.ship, live.state, live.crew]);
  expect(fightersOf(readBack(leave(stop, stop.ship), false)!.run)).toEqual(fightersOf(leave(stop, stop.ship)));
  // Nothing is lost while the ship is taken to pieces.
  for (const tiles of [ship.tiles, ship.tiles.slice(0, 3), []]) expect(readBack({ ...stop, ship: { ...ship, tiles, components: [] } }, true)).toBeDefined();
  // What this version of the game does not know.
  expect(readBack({ ...stop, reserve: { weapon_unknown_v1_t1: 1 } }, true)).toBeUndefined();
  expect(readBack({ ...stop, hold: { gold: 3 } }, true)).toBeUndefined();
  expect(readBack({ ...stop, ship: { ...ship, hull: 9 } }, true)).toBeUndefined();
  expect(unpack({} as Packed, objects)).toBeUndefined();
});
