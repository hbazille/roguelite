import { expect, test } from "vitest";
import starterShip from "../src/data/starterShip.json";
import testShip from "../src/data/testShip.json";
import { objectOf } from "../src/sim/objects";
import { addComponent, addTile, BOARD, cellsOf, effectOf, hullAround, needed, newProblems, type PlacedComponent, problems, removeTile, type Rotation, setUpgrade, type Ship, tilesAround } from "../src/sim/ship";
import { objects } from "./objects";

const ship = testShip as Ship;
const names = (pieces: { id: string }[]) => pieces.map((p) => p.id).sort();

test("the ships of the game follow the building rules", () => {
  for (const s of [ship, starterShip as Ship]) {
    expect(problems(s, objects)).toEqual([]);
    expect(needed(s, objects).filter((n) => !n.found)).toEqual([]);
  }
});

/** A plain ship of 6x5 tiles, in the middle of the board. */
const plain: Ship = { tiles: Array.from({ length: 30 }, (_, i) => ({ position: [10 + i % 6, 6 + Math.floor(i / 6)] })), components: [], upgrades: [] };
const put = (id: string, x: number, y: number, rotation: Rotation = 0): PlacedComponent => ({ id, position: [x, y], rotation });
/** Reasons why the last component cannot be placed. */
const reasons = (...components: PlacedComponent[]) => {
  const last = components.pop()!, before = components.reduce(addComponent, plain);
  return [...new Set(newProblems(before, addComponent(before, last), objects).map((p) => p.rule))];
};

test("a component needs floor, room and space", () => {
  const battery = put("power_battery_v1_t1", 12, 8), lost = put("power_battery_v1_t1", 2, 2);
  expect(reasons(battery)).toEqual([]);
  expect(reasons(battery, { ...battery })).toEqual(["On another machine"]);
  expect(problems(addComponent(plain, lost), objects)).toEqual([{ rule: "Needs floor under it", component: lost, tile: [2, 2] }]);
  expect(reasons(put("weapon_laser_v1_t1", 12, 8))).toEqual(["Needs empty space", "Blocks a gun or a nozzle"]);
  expect(reasons(put("weapon_laser_v1_t1", 12, 5))).toEqual([]);
});

test("engines face the stern, weapons turn", () => {
  expect(reasons(put("thruster_engine_v1_t1", 12, 9))).toEqual([]);
  expect(reasons(put("thruster_engine_v1_t1", 9, 7, 90))).toEqual(["Engines always face the stern"]);
  expect(reasons(put("weapon_laser_v2_t1", 14, 7, 90))).toEqual([]);
});

test("nothing right in front of a gun", () => {
  const armed = addComponent(plain, put("weapon_laser_v2_t1", 14, 7, 90)); // its tip is at 16,7
  const wing = [[15, 6], [16, 6], [17, 6]].reduce((s, [x, y]) => x === 15 ? s : addTile(s, [x!, y!]), armed);
  expect(newProblems(wing, addTile(wing, [17, 7]), objects).map((p) => p.rule)).toEqual(["Blocks a gun or a nozzle"]);
});

test("a ship has one bridge", () => {
  expect(reasons(put("nerve_bridge_v1_t1", 10, 7), put("nerve_bridge_v1_t1", 12, 7))).toEqual(["Only one bridge on a ship"]);
});

test("to fly: a bridge, a reactor, a battery, an engine, oxygen", () => {
  const lacks = (s: Ship) => needed(s, objects).filter((n) => !n.found).map((n) => n.name);
  expect(lacks(plain)).toEqual(["Bridge", "Reactor", "Battery", "Engine", "Oxygen Generator"]);
  expect(lacks(addComponent(plain, put("power_battery_v3_t4", 10, 7)))).not.toContain("Battery");
});

test("a reinforcement is outside, its back against the hull", () => {
  const id = "hull_reinforcement_v1_t2";
  expect(reasons(put(id, 11, 5))).toEqual([]);
  expect(reasons(put(id, 16, 7, 90))).toEqual([]);
  expect(reasons(put(id, 11, 11, 180))).toEqual([]);
  expect(reasons(put(id, 11, 6))).toContain("Needs empty space");
  expect(reasons(put(id, 11, 4))).toEqual(["Must be fixed on the outside of the hull"]);
  expect(reasons(put(id, 16, 7))).toEqual(["Must be fixed on the outside of the hull"]);
  expect(reasons(put(id, 15, 5))).toEqual(["Must be fixed on the outside of the hull"]); // a half of it
});

test("tiles hold together, on the board", () => {
  const rules = (after: Ship, before = plain) => newProblems(before, after, objects).map((p) => p.rule);
  expect(rules(addTile(plain, [16, 6]))).toEqual([]);
  expect(rules(addTile(plain, [18, 6]))).toEqual(["Not attached to the ship"]);
  const line: Ship = { ...plain, tiles: [0, 1, 2].map((x) => ({ position: [x, 0] })) };
  expect(rules(removeTile(line, [1, 0]), line)).toEqual(["Not attached to the ship"]);
  expect(rules(addTile(line, [0, -1]), line)).toEqual(["Outside the yard"]);
  expect(rules(addTile({ ...line, tiles: [{ position: [BOARD[0] - 1, 0] }] }, [BOARD[0], 0]), line)).toContain("Outside the yard");
});

test("walls and doors stand between two tiles, never inside a machine", () => {
  const rules = (before: Ship, x: number, y: number, side: "north" | "south") => newProblems(before, setUpgrade(before, { type: "wall", tier: 1, position: [x, y], side }), objects).map((p) => p.rule);
  expect(rules(plain, 12, 8, "north")).toEqual([]);
  expect(rules(plain, 12, 6, "north")).toEqual(["Needs a tile on both sides"]);
  expect(rules(addComponent(plain, put("nerve_bridge_v1_t1", 12, 7)), 12, 8, "north")).toEqual(["Inside a machine"]);
  // The south of a tile is the north of the next one: the door takes the place of the wall.
  const walled = setUpgrade(plain, { type: "wall", tier: 1, position: [12, 8], side: "north" });
  expect(setUpgrade(walled, { type: "door", tier: 2, position: [12, 7], side: "south" }).upgrades).toHaveLength(1);
  // And its tile takes it away.
  expect(removeTile(walled, [12, 7]).upgrades).toEqual([]);
});

test("a component turns around inside its rectangle", () => {
  const laser = objectOf(objects, "weapon_laser_v1_t2"); // .O. / XXX
  const tip = (rotation: Rotation) => cellsOf(laser, { id: laser.id, position: [10, 10], rotation }).find((c) => c.type === "space");
  expect(tip(0)).toMatchObject({ x: 11, y: 10 });
  expect(tip(90)).toMatchObject({ x: 11, y: 11 });
  expect(tip(180)).toMatchObject({ x: 11, y: 11 });
  expect(tip(270)).toMatchObject({ x: 10, y: 11 });
});

test("one tile has a side and a corner on each side", () => {
  const pieces = hullAround([[1, 0]], new Map());
  expect(names(pieces)).toEqual([...Array(4).fill("hull"), ...Array(4).fill("hull_corner")]);
});

test("the hull stops on each side of a nozzle", () => {
  const pieces = names(hullAround([[0, 0], [1, 0], [2, 0]], new Map([["1,1", "thruster"]])));
  expect(pieces.filter((p) => p === "hull_lip")).toHaveLength(1);
  expect(pieces.filter((p) => p === "hull_end")).toHaveLength(2);
});

test("effect tiles grow with the tier, up to the whole ship", () => {
  const infirmary = (tier: number) => objectOf(objects, `life_infirmary_v1_t${tier}`);
  const count = (tier: number) => tilesAround(cellsOf(infirmary(tier), { id: "", position: [0, 0], rotation: 0 }), effectOf(infirmary(tier))!.range as number).length;
  expect(count(1)).toBe(6);
  expect([18, 20]).toContain(count(2));
  expect(effectOf(infirmary(4))!.range).toBe("ship");
  expect(effectOf(objectOf(objects, "power_battery_v1_t1"))).toBeUndefined();
});
