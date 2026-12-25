import { beforeEach, expect, test } from "vitest";
import { startBattle, stepBattle } from "../src/sim/battle";
import { canHurt } from "../src/sim/battle/targets";
import {
  cargoOf, crewFor, energyOf, give, hit, jobAt, launch, type LiveShip, type Member, shieldOf, STEP, stockOf, takeEvents,
} from "../src/sim/live";
import type { Position } from "../src/sim/ship";
import { ship, wordsFor } from "./livingShip";
import { objects } from "./objects";

// A damaged machine stops until it is whole again.

let live: LiveShip, ada: Member;
const { the, status, act, wait, tileOf, tileAt } = wordsFor(() => live);
beforeEach(() => {
  live = launch(ship, objects, { rocket: 3 }, 1, crewFor(ship).slice(0, 1));
  ada = live.crew[0]!;
});
const strike = (component: string, damage = 1) => hit(live, { look: "laser", damage, ignoresShield: true }, tileOf(the(component)));
const send = (to: Position) => give(live, { do: "walk", member: 0, to });

test("the smallest damage stops a machine and frees its energy; it is told once", () => {
  const { used } = energyOf(live), laser = the("weapon_laser");
  strike("weapon_laser");
  expect(status("weapon_laser")).toBe("damaged");
  expect(energyOf(live).used).toBe(used - laser.spec.needs!);
  expect(act("weapon_laser")).toBe("Laser: damaged");
  strike("weapon_laser");
  expect(takeEvents(live).filter((e) => e.type === "damaged")).toHaveLength(1);
  strike("shield_generator");
  expect(shieldOf(live).level).toBe(0);
});

test("the crew repairs it, then it starts again by itself, but not before it is whole", () => {
  const shield = the("shield_generator");
  strike("shield_generator", 2);
  ada.state.position = [6, 7];
  send(tileOf(shield));
  wait(3);
  expect(shield.state.structure).toBeGreaterThan(shield.spec.structure - 1);
  expect([ada.state.task, status("shield_generator")]).toEqual(["repairs", "damaged"]);
  wait(2);
  expect([shield.state.structure, status("shield_generator")]).toEqual([shield.spec.structure, "running"]);
});

test("a machine that burns stops, and its fire is put out before it is repaired", () => {
  const oxygen = the("life_oxygen"), at = tileOf(oxygen);
  tileAt(...at).fire = 1;
  wait(.1);
  expect(status("life_oxygen")).toBe("damaged");
  expect(jobAt(live, ada, at)).toBe("fights a fire");
  // A fire on another of its tiles: nothing to repair yet.
  tileAt(...at).fire = 0;
  tileAt(...oxygen.tiles.at(-1)!.position).fire = 1;
  expect(jobAt(live, ada, at)).not.toBe("repairs");
});

test("a damaged reactor still gives all its energy", () => {
  const { given } = energyOf(live);
  strike("power_reactor");
  expect([status("power_reactor"), energyOf(live).given]).toEqual(["running", given]);
});

test("a damaged storage keeps what it holds, but gives nothing: its ship is not helpless", () => {
  strike("nerve_storage");
  expect([stockOf(live, "rocket"), cargoOf(live).rocket]).toEqual([0, 3]);
  expect(canHurt(live, the("weapon_rocket"))).toBe(true);
});

test("a captain sends its crew to a damaged machine", () => {
  const battle = startBattle(launch(ship, objects, {}, 1), live, [false, true]);
  strike("shield_generator");
  for (let i = 0; i < 12 / STEP; i++) stepBattle(battle);
  expect(status("shield_generator")).toBe("running");
});
