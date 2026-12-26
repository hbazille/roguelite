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

test("with nothing to do, someone repairs the machine beside them; at their own, they do not leave it", () => {
  const shield = the("shield_generator"), [{ position: [x, y] }] = shield.tiles as [LiveShip["machines"][number]["tiles"][number]];
  send(tileOf(the("weapon_laser")));
  wait(8);
  strike("shield_generator", 2);
  wait(1);
  expect(ada.state.task).toBe("works");
  Object.assign(ada.state, { station: undefined, position: [x, y - 1] });
  wait(1);
  expect(ada.state.task).toBe("repairs");
});

test("someone at their machine does not leave it for a fire beside them", () => {
  const shield = the("shield_generator");
  send(tileOf(shield));
  wait(8);
  const [x, y] = ada.state.position;
  tileAt(x + 1, y).fire = 1;
  wait(.2);
  expect(ada.state.task).toBe("works");
  // Under their own feet, it comes first.
  tileAt(x, y).fire = 1;
  wait(.2);
  expect(ada.state.task).toBe("fights a fire");
});

test("the crew mends the floor under a machine before the machine, even the part that is out of hand", () => {
  const shield = the("shield_generator"), [near, far] = [...shield.tiles].sort((a, b) => a.position[1] - b.position[1] || a.position[0] - b.position[0]);
  ada.state.position = [near!.position[0], near!.position[1] - 1];
  hit(live, { look: "rocket", damage: 3, breaksFloor: 9, ignoresShield: true }, far!.position);
  expect(jobAt(live, ada, near!.position)).toBe("lays the floor");
  send(near!.position);
  const order: string[] = [];
  for (let i = 0; i < 60; i++) {
    wait(1);
    const { structure } = tileAt(...far!.position), isWhole = shield.state.structure === shield.spec.structure;
    const now = !structure ? "hole" : structure < far!.max ? "floor" : isWhole ? "done" : "machine";
    if (now !== "done" && now !== "machine") expect(shield.state.structure, now).toBe(0);
    if (order.at(-1) !== now) order.push(now);
  }
  expect(order).toEqual(["hole", "floor", "machine", "done"]);
  expect([ada.state.task, status("shield_generator")]).toEqual(["works", "running"]);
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
