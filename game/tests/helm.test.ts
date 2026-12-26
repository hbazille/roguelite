import { beforeEach, expect, test } from "vitest";
import { Helm } from "../src/screens/flight/helm";
import { type Battle, startBattle } from "../src/sim/battle";
import { crewFor, launch } from "../src/sim/live";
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
  battle = startBattle(launch(armed, objects, {}, 1, crewFor(ship).slice(0, 1)), launch(ship, objects));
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

test("each side of the tile is a way, and the tile itself is none", () => {
  take("weapon_rocket");
  helm.target(middle(6, 6));
  expect([middle(20, 7), middle(6, 20), middle(0, 5), middle(6, 6)].map((p) => helm.aiming.lean(p))).toEqual(["west", "north", "east", undefined]);
});

test("the arrow of a side shoots from there; the tile itself is not a side", () => {
  take("weapon_rocket");
  helm.target(middle(6, 6));
  helm.target(middle(6, 6));
  expect([aims(), helm.log[0]]).toEqual([[], "Click the arrow of the side it comes from"]);
  helm.shootFrom("west");
  expect(aims()).toEqual([{ position: [6, 6], toward: "west" }]);
  expect(helm.aiming.weapon).toBeUndefined();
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

test("without a weapon in hand, a click on the enemy says what to do", () => {
  helm.target(middle(6, 6));
  expect(helm.log[0]).toBe("To attack, click the red target of a weapon first");
});

test("someone stays in hand until they are put down, whatever is clicked", () => {
  const ada = helm.live.crew[0]!, click = () => {
    const [x, y] = ada.state.position;
    helm.click(middle(x, y));
  };
  ada.state.position = [4, 4];
  click();
  expect(helm.member).toBe(ada);
  helm.click(middle(6, 4));
  expect([helm.member, ada.state.path.length > 0]).toEqual([ada, true]);
  helm.click(middle(0, 0));
  expect([helm.member, helm.log]).toEqual([ada, []]);
  helm.click(middle(4, 9));
  expect([helm.member, helm.log[0]]).toEqual([ada, "Ada cannot get there"]);
  const { calls } = helm;
  click();
  helm.choose(ada);
  // They stay in hand, and answer each time.
  expect([helm.member, helm.calls]).toEqual([ada, calls + 2]);
  // A weapon that takes its target does not put them down. The first cancel is for the weapon.
  take("weapon_rocket");
  helm.cancel();
  expect([helm.aiming.weapon, helm.member]).toEqual([undefined, ada]);
  helm.cancel();
  expect(helm.member).toBeUndefined();
});
