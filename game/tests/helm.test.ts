import { beforeEach, expect, test } from "vitest";
import { Helm } from "../src/screens/flight/helm";
import { type Battle, startBattle } from "../src/sim/battle";
import { launch } from "../src/sim/live";
import { objectOf } from "../src/sim/objects";
import type { Point } from "../src/sim/ship";
import { put, ship } from "./livingShip";
import { objects } from "./objects";

let battle: Battle, helm: Helm;
const take = (component: string) => helm.aim(helm.live.machines.find((m) => m.object.component === component)!);
const middle = (x: number, y: number): Point => ({ x: x + .5, y: y + .5 });
const aims = () => [...battle.fighters[0].aims.values()];

beforeEach(() => {
  const armed = { ...ship, components: [...ship.components, put("weapon_ion_v1_t1", 4, 8)] };
  battle = startBattle(launch(armed, objects), launch(ship, objects));
  helm = new Helm(battle.fighters[0].live, battle);
});

test("a rocket asks a tile, then the side it comes from", () => {
  take("weapon_rocket");
  helm.target(middle(6, 6));
  expect(helm.aiming.tile).toEqual([6, 6]);
  expect(aims()).toEqual([]);
  // The second click may be anywhere around the tile, even in space.
  helm.target(middle(6, -3));
  expect(aims()).toEqual([{ position: [6, 6], toward: "south" }]);
  expect(helm.aiming.weapon).toBeUndefined();
  expect(helm.aiming.tile).toBeUndefined();
});

test("each side of the tile is a way, and the tile itself keeps the last one", () => {
  take("weapon_rocket");
  helm.target(middle(6, 6));
  expect([middle(20, 7), middle(6, 20), middle(0, 5), middle(6, 6)].map((p) => helm.aiming.lean(p))).toEqual(["west", "north", "east", "east"]);
});

test("a shot on a single tile needs one click", () => {
  expect(objectOf(objects, "weapon_laser_v2_t1").tier).toBe(1);
  for (const weapon of ["weapon_laser", "weapon_ion"]) {
    take(weapon);
    helm.target(middle(6, 6));
    expect(helm.aiming.weapon).toBeUndefined();
  }
  expect(aims()).toHaveLength(2);
});

test("giving up goes back one step at a time", () => {
  take("weapon_rocket");
  helm.target(middle(6, 6));
  helm.cancel();
  expect([helm.aiming.tile, Boolean(helm.aiming.weapon)]).toEqual([undefined, true]);
  helm.cancel();
  expect(helm.aiming.weapon).toBeUndefined();
});
