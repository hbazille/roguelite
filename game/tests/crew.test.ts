import { beforeEach, expect, test } from "vitest";
import {
  cargoOf, crewFor, defeatOf, doorsInUse, give, hit, jobAt, jumpIn, launch, levelOf, type LiveShip, type Member, memberAt, placeOf, shieldOf,
  slotsOf, statusOf, stockOf, store, take, takeEvents, totalOf,
} from "../src/sim/live";
import { type Position, seatOf } from "../src/sim/ship";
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
  wait(9);
  expect(ada.state.position).toEqual([11, 5]);
  board(split("wall"));
  ada.state.position = [4, 4];
  expect(go([11, 5])).toBe("Ada cannot get there");
  board(split("door"));
  ada.state.position = [4, 4];
  expect(go([11, 5])).toBeUndefined();
});

test("a door is in use while someone goes through it, then it is not: it stays closed for the air", () => {
  board(split("door"));
  ada.state.position = [4, 4];
  go([9, 4]);
  const used: [number, string[]][] = [];
  for (let i = 0; i < 40; i++) {
    wait(.1);
    used.push([ada.state.position[0], [...doorsInUse(live)]]);
  }
  // The doors are between the columns 6 and 7.
  expect(new Set(used.filter(([, doors]) => doors.length).map(([x]) => x))).toEqual(new Set([5, 6]));
  expect(new Set(used.flatMap(([, doors]) => doors))).toEqual(new Set(["6,4|7,4"]));
  expect(used.at(-1)![1]).toEqual([]);
  expect(live.barriers.get("6,4|7,4")!.state.open).toBe(false);
});

test("someone who works on a machine gives it one more level", () => {
  board(ship, 0);
  const before = totalOf(live, "oxygen");
  board();
  go(tileOf(the("life_oxygen")));
  wait(5);
  expect([ada.state.task, levelOf(the("life_oxygen"))]).toEqual(["works", 2]);
  expect(totalOf(live, "oxygen")).toBeGreaterThan(before);
  go([8, 4]);
  wait(1);
  expect(totalOf(live, "oxygen")).toBe(before);
});

test("nobody works on a reactor nor repairs it, but its breach is closed and its fire put out", () => {
  const reactor = the("power_reactor"), at = tileOf(reactor);
  reactor.state.structure = 1;
  ada.state.position = [4, 5];
  expect([jobAt(live, ada, at), go(at)]).toEqual([undefined, "Nobody can work on a reactor"]);
  wait(8);
  expect([ada.state.task, levelOf(reactor), reactor.state.structure]).toEqual(["idle", 1, 1]);
  tileAt(...at).breached = true;
  expect(jobAt(live, ada, at)).toBe("closes a breach");
  // Whatever tile is clicked, the whole reactor is put out.
  reactor.tiles.at(-1)!.state.fire = 1;
  expect(jobAt(live, ada, at)).toBe("fights a fire");
});

test("a door beside a machine is a way to it, a wall is not", () => {
  const oxygen = the("life_oxygen"), { x, y } = { x: tileOf(oxygen)[0], y: tileOf(oxygen)[1] };
  const behind = (type: "wall" | "door"): typeof ship => ({ ...ship, upgrades: [{ type, tier: 1, position: [x, y], side: "north" }] });
  const reach = (type: "wall" | "door") => {
    board(behind(type));
    ada.state.position = [x, y - 1];
    go([x, y]);
    wait(1);
    const { position, task } = ada.state;
    return [position, task];
  };
  expect(reach("door")).toEqual([[x, y - 1], "works"]);
  // Behind a wall, they go around.
  expect(reach("wall")).not.toEqual([[x, y - 1], "works"]);
});

test("someone only works on the machine that they were sent to, not beside another one", () => {
  ada.state.position = [4, 4];
  go([6, 4]);
  wait(3);
  expect([ada.state.task, the("nerve_bridge").state.manned]).toEqual(["idle", false]);
});

test("someone makes any machine better: the shot of a laser, the shield, the jump", () => {
  const firstShot = () => {
    order("auto", "weapon_laser", true);
    wait(9);
    return takeEvents(live).find((e) => e.type === "shot")?.shot;
  };
  board(ship, 0);
  expect([firstShot(), shieldOf(live).full]).toMatchObject([{ damage: 1, tiles: 1 }, 2]);
  board();
  go(tileOf(the("weapon_laser")));
  expect(firstShot()).toMatchObject({ damage: 2, tiles: 2 });
  go(tileOf(the("shield_generator")));
  wait(8);
  expect(shieldOf(live).full).toBe(3);
  board({ ...ship, components: [...ship.components, put("thruster_engine_v1_t2", 4, 8)] });
  go(tileOf(the("nerve_bridge")));
  wait(8);
  give(live, { do: "jump", on: true });
  expect(jumpIn(live)).toBe(10);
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
  wait(4.5);
  expect(ada.state.health).toBeCloseTo(88, 0);
});

test("someone puts out a fire, and gets hurt", () => {
  ada.state.position = [4, 9];
  tileAt(4, 8).fire = 1;
  wait(1);
  expect(ada.state.task).toBe("fights a fire");
  wait(3.8);
  expect(tileAt(4, 8).fire).toBe(0);
  expect(ada.state.health).toBeCloseTo(86, 0);
});

test("someone puts out a whole machine at once, in the time of one tile", () => {
  const oxygen = the("life_oxygen");
  for (const { state } of oxygen.tiles) state.fire = 1;
  oxygen.state.structure = 2;
  expect(go(tileOf(oxygen))).toBeUndefined();
  while (ada.state.task !== "fights a fire") wait(.1);
  const { health } = ada.state;
  wait(4.5);
  expect(oxygen.tiles.length).toBeGreaterThan(1);
  expect(oxygen.tiles.map((t) => t.state.fire)).toEqual(oxygen.tiles.map(() => 0));
  // Hurt as by one fire.
  expect(health - ada.state.health).toBeLessThan(16);
  // The fire first, whatever it damaged, then the machine.
  expect(oxygen.state.structure).toBeLessThan(2);
  wait(.2);
  expect(ada.state.task).toBe("repairs");
  wait(10);
  expect([oxygen.state.structure, ada.state.task]).toEqual([oxygen.spec.structure, "works"]);
});

test("flames hurt whoever stands in them, once, and nobody walks into them", () => {
  ada.state.position = [4, 9];
  tileAt(4, 9).fire = 1;
  wait(1);
  expect(ada.state.health).toBeCloseTo(100 - 3.3, 0);
  tileAt(4, 9).fire = 0;
  tileAt(8, 9).fire = 1;
  expect(go([8, 9])).toBeUndefined();
  expect(ada.state.path.at(-1)).not.toEqual([8, 9]);
  wait(12);
  expect(tileAt(8, 9).fire).toBe(0);
});

test("the crew closes breaches, lays the floor again and repairs machines", () => {
  ada.state.position = [4, 9];
  tileAt(4, 8).breached = true;
  wait(6.1);
  expect(tileAt(4, 8).breached).toBe(false);
  destroy(5, 9);
  wait(9.1);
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

test("on the bridge, someone sits in the seat, and one only", () => {
  board(ship, 2);
  const bridge = the("nerve_bridge"), bob = live.crew[1]!, seat = seatOf(bridge.object, bridge.placed)!;
  // The bridge is at 7,4, its seat on its second tile.
  expect(seat).toMatchObject({ x: 7.5, y: expect.closeTo(5.5, 1), turn: 0, tile: [7, 5] });
  expect(seatOf(bridge.object, { ...bridge.placed, rotation: 90 })).toMatchObject({ x: expect.closeTo(7.5, 1), y: 4.5, turn: 90, tile: [7, 4] });
  ada.state.position = [6, 5];
  bob.state.position = [8, 5];
  for (const member of [0, 1]) give(live, { do: "walk", member, to: [7, 5] });
  wait(2);
  expect([ada.state.seated, bob.state.seated]).toEqual([true, false]);
  expect(placeOf(live, ada)).toMatchObject({ x: seat.x, y: seat.y });
  expect(memberAt(live, seat)).toBe(ada);
  // A shot on the seat hurts the one who sits there.
  hit(live, { look: "laser", damage: 1, ignoresShield: true, hurtsCrew: 15 }, [7, 5]);
  expect([ada.state.health, bob.state.health]).toEqual([85, 100]);
  go([4, 4]);
  wait(.1);
  expect(ada.state.seated).toBe(false);
});

test("someone leans on the machine they work on", () => {
  ada.state.position = [9, 5];
  go(tileOf(the("life_oxygen")));
  wait(2);
  expect(ada.state.task).toBe("works");
  expect(placeOf(live, ada).y).toBeGreaterThan(5.7);
});

test("what someone would do on a tile is known before they go", () => {
  ada.state.position = [4, 4];
  const oxygen = the("life_oxygen"), at = tileOf(oxygen);
  const jobs = ([[6, 4], at, [4, 9], [0, 0]] as Position[]).map((to) => jobAt(live, ada, to));
  expect(jobs).toEqual(["walks", "works", undefined, undefined]);
  oxygen.state.structure = 1;
  expect(jobAt(live, ada, at)).toBe("repairs");
  tileAt(...at).breached = true;
  expect(jobAt(live, ada, at)).toBe("closes a breach");
  tileAt(6, 4).fire = 1;
  expect(jobAt(live, ada, [6, 4])).toBe("fights a fire");
});

test("missiles and drones take one slot each, scrap and money none", () => {
  // One storage of four slots.
  expect(slotsOf(live)).toEqual({ used: 0, all: 4 });
  expect([store(live, "rocket", 3), store(live, "drone", 1)]).toEqual([0, 0]);
  expect(slotsOf(live)).toEqual({ used: 4, all: 4 });
  // Full: only what takes no slot still has room.
  expect([store(live, "rocket", 1), store(live, "scrap", 30), store(live, "money", 500)]).toEqual([1, 0, 0]);
  expect([stockOf(live, "scrap"), stockOf(live, "money"), slotsOf(live).used]).toEqual([30, 500, 4]);
  expect([take(live, "scrap", 31), take(live, "scrap", 10), stockOf(live, "scrap")]).toEqual([false, true, 20]);
  // A storage that is destroyed only loses what it holds.
  hit(live, { look: "laser", damage: 99, ignoresShield: true }, tileOf(the("nerve_storage")));
  expect(cargoOf(live)).toEqual({ scrap: 20, money: 500 });
});
