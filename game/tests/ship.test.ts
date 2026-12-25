import { expect, test } from "vitest";
import testShip from "../src/data/testShip.json";
import boxShip from "./boxShip.json";
import { objectOf, stateIn, TIERS } from "../src/sim/objects";
import { DIFFICULTIES } from "../src/sim/run";
import {
  addComponent, addTile, BOARD, cellsOf, effectOf, groupsOf, hullAround, hullOf, isAirlock, needed, newProblems, outOfReach, type PlacedComponent,
  type Position, postsOf, problems, readShip, removeTile, type Rotation, setHull, setUpgrade, shieldLevel, type Ship, tilesAround, type Upgrade, withoutAccess,
} from "../src/sim/ship";
import { objects } from "./objects";
import { openWalls } from "./rooms";

const ship = testShip as Ship, starters = DIFFICULTIES.map((d) => d.ship);
const names = (pieces: { id: string }[]) => pieces.map((p) => p.id).sort();

test("the ships of the game follow the building rules", () => {
  for (const s of [ship, ...starters, boxShip as Ship]) {
    expect(problems(s, objects)).toEqual([]);
    expect(needed(s, objects).filter((n) => !n.found)).toEqual([]);
  }
});

test("the crew goes everywhere in the ships of the game", () => {
  for (const s of [ship, ...starters]) expect(outOfReach(s, objects)).toEqual({ tiles: [], components: [] });
});

test("the rooms of the ships of the game are closed: every wall and door is between two rooms", () => {
  for (const s of [ship, ...starters]) expect(openWalls(s)).toEqual([]);
});

test("a ship is read from its file, unless this version of the game does not know it", () => {
  expect(readShip(JSON.stringify(ship), objects)).toEqual(ship);
  const [first] = ship.components;
  const wrong = [{ ...ship, hull: 9 }, { ...ship, components: [{ ...first, id: "weapon_spoon_v1_t1" }] }, { ...ship, upgrades: undefined }, null];
  for (const file of ["", "{", ...wrong.map((w) => JSON.stringify(w))]) expect(readShip(file, objects), file).toBeUndefined();
});

test("tiles hold together by their sides, unless the way is closed", () => {
  const tiles: Position[] = [[0, 0], [1, 0], [2, 1], [2, 2]];
  expect(groupsOf(tiles)).toEqual([[[0, 0], [1, 0]], [[2, 1], [2, 2]]]);
  expect(groupsOf(tiles, (_, __, side) => side !== "south" && side !== "north")).toEqual([[[0, 0], [1, 0]], [[2, 1]], [[2, 2]]]);
  expect(groupsOf([])).toEqual([]);
});

/** A plain ship of 6x5 tiles, in the middle of the board. */
const plain: Ship = { tiles: Array.from({ length: 30 }, (_, i) => ({ position: [10 + i % 6, 6 + Math.floor(i / 6)] })), components: [], upgrades: [], hull: 1 };
const put = (id: string, x: number, y: number, rotation: Rotation = 0): PlacedComponent => ({ id, position: [x, y], rotation });
/** Reasons why the last component cannot be placed. */
const reasons = (...components: PlacedComponent[]) => {
  const last = components.pop()!, before = components.reduce(addComponent, plain);
  return [...new Set(newProblems(before, addComponent(before, last), objects).map((p) => p.rule))];
};

test("a component needs floor, room and space", () => {
  const storage = put("nerve_storage_v1_t1", 12, 8), lost = put("nerve_storage_v1_t1", 2, 2);
  expect(reasons(storage)).toEqual([]);
  expect(reasons(storage, { ...storage })).toEqual(["On another machine"]);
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

test("a ship has one reactor", () => {
  expect(reasons(put("power_reactor_v1_t1", 10, 7), put("power_reactor_v2_t2", 13, 7))).toEqual(["Only one reactor on a ship"]);
});

test("to fly: a bridge, a reactor, an engine, oxygen", () => {
  const lacks = (s: Ship) => needed(s, objects).filter((n) => !n.found).map((n) => n.name);
  expect(lacks(plain)).toEqual(["Bridge", "Reactor", "Engine", "Oxygen Generator"]);
  expect(lacks(addComponent(plain, put("power_reactor_v2_t1", 10, 7)))).not.toContain("Reactor");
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
  const rules = (before: Ship, x: number, y: number, side: "north" | "south") =>
    newProblems(before, setUpgrade(before, { type: "wall", tier: 1, position: [x, y], side }), objects).map((p) => p.rule);
  expect(rules(plain, 12, 8, "north")).toEqual([]);
  expect(rules(plain, 12, 6, "north")).toEqual(["A wall needs a tile on both sides"]);
  expect(rules(addComponent(plain, put("nerve_bridge_v1_t1", 12, 7)), 12, 8, "north")).toEqual(["Inside a machine"]);
  // The south of a tile is the north of the next one: the door takes the place of the wall.
  const walled = setUpgrade(plain, { type: "wall", tier: 1, position: [12, 8], side: "north" });
  expect(setUpgrade(walled, { type: "door", tier: 2, position: [12, 7], side: "south" }).upgrades).toHaveLength(1);
  // And its tile takes it away.
  expect(removeTile(walled, [12, 7]).upgrades).toEqual([]);
});

test("a door can be in the hull, where nothing sticks out", () => {
  const door = (x: number, y: number): Upgrade => ({ type: "door", tier: 1, position: [x, y], side: "north" });
  const rules = (before: Ship, upgrade: Upgrade) => newProblems(before, setUpgrade(before, upgrade), objects).map((p) => p.rule);
  expect(rules(plain, door(12, 6))).toEqual([]);
  expect(rules(plain, door(12, 5))).toEqual(["A door needs a tile beside it"]);
  const armed = addComponent(plain, put("weapon_laser_v2_t1", 12, 5));
  expect(rules(armed, door(12, 6))).toContain("Inside a machine");
  // The gun is on its side: its tip is above another tile.
  const locked = setUpgrade(plain, door(12, 6));
  expect(newProblems(locked, addComponent(locked, put("weapon_laser_v2_t1", 12, 5)), objects).map((p) => p.rule)).toContain("Needs empty space");
  expect([isAirlock(locked, locked.upgrades[0]!), isAirlock(locked, door(12, 8))]).toEqual([true, false]);
  expect(hullOf(locked, objects).filter((p) => p.id.startsWith("hull_port"))).toEqual([{ id: "hull_port_t1", x: 12.5, y: 6, turn: 0 }]);
  // It stays when another tile goes, and goes with its own.
  expect(removeTile(locked, [13, 6]).upgrades).toHaveLength(1);
  expect(removeTile(locked, [12, 6]).upgrades).toEqual([]);
});

test("walls have a pillar where they end, turn or meet a door", () => {
  const wall = (x: number, y: number, side: "north" | "west", type: "wall" | "door" = "wall", tier = 1): Upgrade => ({ type, tier, position: [x, y], side });
  const posts = (...upgrades: Upgrade[]) => postsOf({ ...plain, upgrades }).map((p) => [...p.position, p.tier].join()).sort();
  expect(posts(wall(11, 8, "north"), wall(12, 8, "north"))).toEqual(["11,8,1", "13,8,1"]); // none in the middle
  expect(posts(wall(11, 8, "north"), wall(12, 8, "west"))).toEqual(["11,8,1", "12,8,1", "12,9,1"]);
  expect(posts(wall(11, 8, "north"), wall(12, 8, "north", "door"))).toHaveLength(3);
  expect(posts(wall(11, 8, "north"), wall(12, 8, "north", "wall", 3))).toContain("12,8,3"); // the best metal
  expect(posts({ ...wall(11, 7, "north"), side: "south" })).toEqual(posts(wall(11, 8, "north")));
});

test("a component turns around inside its rectangle", () => {
  const laser = objectOf(objects, "weapon_laser_v1_t2"); // .O. / XXX
  const tip = (rotation: Rotation) => cellsOf(laser, { id: laser.id, position: [10, 10], rotation }).find((c) => c.type === "space");
  expect(tip(0)).toMatchObject({ x: 11, y: 10 });
  expect(tip(90)).toMatchObject({ x: 11, y: 11 });
  expect(tip(180)).toMatchObject({ x: 11, y: 11 });
  expect(tip(270)).toMatchObject({ x: 10, y: 11 });
});

test("the crew walks around machines and through doors, never through walls", () => {
  // A line of five tiles, with a machine in the middle.
  const line: Ship = { ...plain, tiles: [0, 1, 2, 3, 4].map((x) => ({ position: [x, 0] })) }, machine = put("nerve_storage_v1_t1", 3, 0);
  expect(outOfReach(line, objects)).toEqual({ tiles: [], components: [] });
  expect(outOfReach(addComponent(line, machine), objects)).toEqual({ tiles: [[4, 0]], components: [] });
  const cut = (type: "wall" | "door", x: number) =>
    setUpgrade(addComponent(removeTile(line, [4, 0]), machine), { type, tier: 1, position: [x, 0], side: "west" });
  expect(outOfReach(cut("door", 2), objects)).toEqual({ tiles: [], components: [] });
  expect(outOfReach(cut("wall", 2), objects)).toEqual({ tiles: [[2, 0]], components: [machine] });
  expect(outOfReach(cut("wall", 3), objects)).toEqual({ tiles: [], components: [machine] });
  // Someone locked in with the machine could use it: only the last one is really without access.
  expect(withoutAccess(cut("wall", 2), objects)).toEqual([]);
  expect(withoutAccess(cut("wall", 3), objects)).toEqual([machine]);
});

const none = new Map<string, string>();

test("one tile has a prow, two flanks, a stern and two fins", () => {
  const pieces = hullAround([[1, 0]], none);
  expect(names(pieces).filter((p) => /nose|fin|back/.test(p))).toEqual(["hull_back", "hull_fin", "hull_fin", "hull_nose"]);
  expect(pieces).toHaveLength(6);
  expect(pieces.filter((p) => p.flip)).toMatchObject([{ id: "hull_fin", x: 1 }]);
});

test("a step is filled by a slope, a gap by a plate", () => {
  const filling = (tiles: Position[], outside = none) =>
    hullAround(tiles, outside).filter((p) => /slope|notch/.test(p.id)).map(({ id, x, y, turn }) => [id, x, y, turn]);
  expect(filling([[0, 0], [0, 1], [1, 1]])).toEqual([["hull_slope", 1.5, .5, 0]]);
  expect(filling([[0, 0], [1, 0], [0, 1]])).toEqual([["hull_slope", 1.5, 1.5, 1]]);
  expect(filling([[0, 0], [1, 0], [1, 1]])).toEqual([["hull_slope", .5, 1.5, 2]]);
  expect(filling([[1, 0], [0, 1], [1, 1]])).toEqual([["hull_slope", .5, .5, 3]]);
  expect(filling([[0, 0], [0, 1], [1, 1], [2, 1], [2, 0]])).toEqual([["hull_notch", 1.5, .5, 0]]);
  // Never where a nozzle blows, nor right in front of a gun.
  for (const what of ["thruster", "aim"]) expect(filling([[0, 0], [1, 0], [0, 1]], new Map([["1,1", what]]))).toEqual([]);
});

test("a new tile only changes the hull next to it", () => {
  const box: Position[] = Array.from({ length: 40 }, (_, i) => [i % 10, Math.floor(i / 10)]);
  const far = (tiles: Position[]) => hullAround(tiles, none).filter((p) => p.x > 4).map((p) => JSON.stringify(p)).sort();
  expect(far([...box, [0, -1]])).toEqual(far(box));
  expect(far([...box, [0, 4]])).toEqual(far(box));
});

test("the hull stops on each side of a nozzle", () => {
  const pieces = names(hullAround([[0, 0], [1, 0], [2, 0]], new Map([["1,1", "thruster"]])));
  expect(pieces.filter((p) => p === "hull_lip")).toHaveLength(1);
  expect(pieces.filter((p) => p === "hull_end")).toHaveLength(2);
});

test("the hull has a trench for each gun, whatever its direction", () => {
  const ports = (s: Ship) => hullOf(s, objects).filter((p) => p.id.includes("_port_"));
  const step = [[13, 5], [14, 5], [15, 5], [15, 4]].reduce((s, [x, y]) => addTile(s, [x!, y!]), plain);
  const armed = addComponent(step, put("weapon_laser_v1_t1", 13, 4)); // its tip is at 14,4, in a hollow
  expect(problems(armed, objects)).toEqual([]);
  expect(ports(armed)).toEqual([{ id: "hull_slope_port_t1", x: 14.5, y: 4.5, turn: 0, flip: true }]); // the ship is on its right
  const side = addComponent(plain, put("weapon_laser_v2_t1", 14, 7, 90)); // to the right
  expect(ports(side)).toEqual([{ id: "hull_port_t1", x: 16, y: 7.5, turn: 1 }]);
  const wing = addTile(addTile(side, [16, 8]), [17, 8]); // the ship is now on the right of the gun
  expect(ports(wing)).toEqual([{ id: "hull_slope_port_t1", x: 16.5, y: 7.5, turn: 1, flip: true }]);
});

test("a better hull is the same hull in another color", () => {
  const plainIds = hullOf(setHull(ship, 1), objects).map((p) => p.id);
  expect(plainIds.every((id) => id.endsWith("_t1"))).toBe(true);
  expect(hullOf(setHull(ship, 3), objects).map((p) => p.id)).toEqual(plainIds.map((id) => id.replace("_t1", "_t3")));
  for (const tier of TIERS) for (const { id } of hullOf(setHull(ship, tier), objects)) expect(objects.has(id)).toBe(true);
});

test("effect tiles grow with the tier, up to the whole ship", () => {
  const infirmary = (tier: number) => objectOf(objects, `life_infirmary_v1_t${tier}`);
  const cells = (tier: number) => cellsOf(infirmary(tier), put("", 0, 0));
  const count = (tier: number) => tilesAround(cells(tier), effectOf(infirmary(tier))!.range as number).length;
  expect(count(1)).toBe(16);
  expect([33, 36]).toContain(count(2));
  expect(effectOf(infirmary(4))!.range).toBe("ship");
  expect(effectOf(objectOf(objects, "nerve_storage_v1_t1"))).toBeUndefined();
});

test("the shield has one level per charge of its running generators, four at most", () => {
  const generator = (tier: number, powered = true) => ({
    object: objectOf(objects, `shield_generator_v1_t${tier}`),
    state: stateIn(powered ? "running" : "off", tier),
  });
  expect(shieldLevel([])).toBe(0);
  expect(shieldLevel([generator(2)])).toBe(2);
  expect(shieldLevel([generator(2), generator(1, false)])).toBe(2);
  expect(shieldLevel([generator(3), generator(2)])).toBe(4);
});
