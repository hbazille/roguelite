import { expect, test } from "vitest";
import testShip from "../src/data/testShip.json";
import { objectOf } from "../src/sim/objects";
import { cellsOf, effectOf, hullAround, type PlacedComponent, problems, type Rotation, type Ship, tilesAround } from "../src/sim/ship";
import { objects } from "./objects";

const ship = testShip as Ship;
const names = (pieces: { id: string }[]) => pieces.map((p) => p.id).sort();

test("the test ship follows the building rules", () => {
  expect(problems(ship, objects)).toEqual([]);
});

test("a badly placed component is refused", () => {
  const check = (...components: PlacedComponent[]) => problems({ ...ship, components }, objects);
  const battery: PlacedComponent = { id: "power_battery_v1_t1", rotation: 0, position: [5, 7] }, lost: PlacedComponent = { ...battery, position: [-5, -5] };
  expect(check(battery)).toEqual([]);
  expect(check(battery, battery)).toEqual([{ rule: "on another component", component: battery, tile: [5, 7] }]);
  expect(check(lost)).toEqual([{ rule: "needs a tile", component: lost, tile: [-5, -5] }]);
  expect(check({ id: "weapon_laser_v1_t1", rotation: 0, position: [5, 7] }).map((p) => p.rule)).toEqual(["needs empty space"]);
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
