import { beforeEach, expect, test } from "vitest";
import starterShip from "../src/data/starterShip.json";
import {
  defeatOf, driveOf, dronesOf, energyOf, give, hack, hit, lacksOf, landingOf, launch, type LiveShip, remainsOf, repair, shieldOf, shownStates, Sight,
  sightOf, statusOf, stepUp, stockOf, sweepOf, takeEvents, totalOf,
} from "../src/sim/live";
import { objectOf } from "../src/sim/objects";
import { type Position, type Ship, specOf } from "../src/sim/ship";
import { put, ship, split, wordsFor } from "./livingShip";
import { objects } from "./objects";

let live: LiveShip;
beforeEach(() => { live = launch(ship, objects, { rocket: 2 }); });
const { the, status, order, act, wait, tileOf, tileAt, destroy } = wordsFor(() => live);
const shotOf = (id: string) => specOf(objectOf(objects, id)).shot!;
const impacts = () => takeEvents(live).filter((e) => e.type === "impact");

test("a ship starts whole and running, its plan does not change", () => {
  const plan = JSON.stringify(ship);
  expect(live.machines.map((m) => statusOf(live, m))).toEqual(live.machines.map(() => "running"));
  expect(energyOf(live)).toEqual({ given: 10, used: 10 });
  expect(tileAt(5, 5).structure).toBe(4); // inside
  expect(tileAt(4, 5).structure).toBe(8); // with the hull in T2
  destroy(7, 4);
  wait(1);
  expect(JSON.stringify(ship)).toBe(plan);
});

test("a machine only starts with enough energy, and waits when it is gone", () => {
  live = launch({ ...ship, components: [...ship.components, put("life_infirmary_v1_t3", 4, 9)] }, objects);
  expect(status("life_infirmary")).toBe("off");
  expect(order("switch", "life_infirmary", true)).toBe("Infirmary needs 3 energy, 0 left");
  order("switch", "shield_generator", false);
  expect(order("switch", "life_infirmary", true)).toBeUndefined();
  expect(energyOf(live)).toEqual({ given: 10, used: 7 });
  order("switch", "power_reactor", false);
  expect(energyOf(live)).toEqual({ given: 0, used: 0 });
  expect(status("nerve_bridge")).toBe("no energy");
  expect(status("nerve_storage")).toBe("running");
  order("switch", "power_reactor", true);
  expect(status("life_infirmary")).toBe("running");
});

test("a weapon gets ready while it runs, then shoots", () => {
  expect(act("weapon_laser")).toBe("Laser is not ready");
  wait(7.6);
  expect(act("weapon_laser")).toBeUndefined();
  expect(takeEvents(live)).toMatchObject([{ type: "shot", shot: { damage: 1 } }]);
  expect(shownStates(live)[the("weapon_laser").index]).toMatchObject({ active: true });
  wait(1);
  expect(shownStates(live)[the("weapon_laser").index]).toMatchObject({ powered: true, active: false });
  order("switch", "weapon_laser", false);
  wait(5);
  expect(the("weapon_laser").state.charge).toBe(0);
});

test("missiles come from the storage, until there are none", () => {
  order("auto", "weapon_rocket", true);
  expect(stockOf(live, "rocket")).toBe(2);
  wait(55);
  expect(takeEvents(live).filter((e) => e.type === "shot")).toHaveLength(2);
  expect(stockOf(live, "rocket")).toBe(0);
  expect(act("weapon_rocket")).toBe("No rocket left");
});

test("the shield and a laser cancel each other out for a moment, an ion shot turns it off, a rocket ignores it", () => {
  const laser = shotOf("weapon_laser_v1_t3"), empty: Position = [4, 4]; // 3 damage on 3 tiles
  expect(shieldOf(live)).toEqual({ level: 2, full: 2 });
  hit(live, laser, empty);
  // Only a machine suffers from a laser.
  expect(impacts()).toMatchObject([{ damage: 1, dealt: 0 }, { damage: 1, dealt: 0 }, { damage: 1, dealt: 0 }]);
  expect([tileAt(4, 4), tileAt(4, 5), tileAt(5, 4)].map((t) => t.structure)).toEqual([8, 8, 8]);
  // Both levels took one point: nothing is left for the next shot.
  expect(shieldOf(live)).toEqual({ level: 0, full: 2 });
  hit(live, shotOf("weapon_laser_v1_t1"), empty);
  expect(impacts()).toMatchObject([{ damage: 1 }]);
  wait(3.9);
  // One point only turns one level off.
  hit(live, shotOf("weapon_laser_v1_t1"), empty);
  expect([impacts(), shieldOf(live).level]).toMatchObject([[{ damage: 0 }], 1]);
  wait(3.9);
  hit(live, shotOf("weapon_ion_v1_t1"), empty);
  expect(shieldOf(live).level).toBe(1);
  expect(shownStates(live)[the("shield_generator").index]!.level).toBe(1);
  wait(3.9);
  expect(shieldOf(live).level).toBe(2);
  hit(live, shotOf("weapon_rocket_v1_t1"), empty);
  expect(shieldOf(live).level).toBe(2);
  expect(tileAt(4, 4).structure).toBe(5);
});

test("without a shield, each ion shot turns off one level of the machine, for a moment", () => {
  const ion = shotOf("weapon_ion_v1_t1"), aim = (component: string) => hit(live, ion, tileOf(the(component)));
  aim("life_oxygen");
  aim("life_oxygen");
  expect(status("life_oxygen")).toBe("running"); // both levels of the shield were still there
  aim("life_oxygen");
  expect(status("life_oxygen")).toBe("ionized");
  expect(totalOf(live, "oxygen")).toBe(0);
  wait(3.9);
  expect(status("life_oxygen")).toBe("running");

  // A better machine only loses a part of what it does.
  live = launch({ ...ship, components: ship.components.map((c) => c.id === "life_oxygen_v1_t1" ? { ...c, id: "life_oxygen_v1_t3" } : c) }, objects);
  order("switch", "shield_generator", false);
  aim("life_oxygen");
  expect([status("life_oxygen"), totalOf(live, "oxygen")]).toEqual(["running", 2]);
});

test("a laser that hits several tiles goes to the side where it finds the most machines", () => {
  // The bridge is right beside, at 7,4.
  expect(sweepOf(live, shotOf("weapon_laser_v1_t2"), [6, 4])).toBe("east");
});

test("engines of any tier share one gauge: each step takes the least energy, then it starts again from none", () => {
  const engines = [["thruster_engine_v1_t1", 4, 8], ["thruster_engine_v1_t2", 6, 8]] as const;
  live = launch({ ...ship, components: [...ship.components.slice(0, 4), ...engines.map(([id, x, y]) => put(id, x, y))] }, objects);
  const kind = live.machines.filter((m) => m.spec.carries), taken = () => kind.reduce((all, m) => all + (m.state.powered ? m.spec.needs! : 0), 0);
  const click = () => {
    const wanted = stepUp(live, kind);
    for (const { index } of kind) give(live, { do: "switch", machine: index, on: false });
    for (const { index } of wanted) give(live, { do: "switch", machine: index, on: true });
    return taken();
  };
  order("switch", "shield_generator", false);
  while (taken()) click();
  expect([click(), click(), click(), click()]).toEqual([1, 2, 3, 0]);
  // One energy left: the second step does not fit.
  live.machines.find((m) => m.spec.gives)!.state.structure = 0;
  expect(click()).toBe(0);
});

test("a rocket flies straight in from the edge, and stops at the first tile on its way", () => {
  const rocket = shotOf("weapon_rocket_v1_t1");
  expect(landingOf(live, rocket, [6, 6], "south")).toEqual([[6, 4]]);
  expect(landingOf(live, rocket, [6, 6], "west")).toEqual([[11, 6]]);
  destroy(6, 4);
  expect(landingOf(live, rocket, [6, 6], "south")).toEqual([[6, 5]]);
  // The next ones go through the hole, even once the chosen tile is gone.
  destroy(6, 5);
  destroy(6, 6);
  expect(landingOf(live, rocket, [6, 6], "south")).toEqual([[6, 7]]);
  repair(live, [6, 6]);
  expect(landingOf(live, shotOf("weapon_laser_v1_t2"), [6, 6], "south")).toEqual([[6, 6], [6, 7]]);
});

test("each drone shoots down one rocket, then needs a moment", () => {
  live = launch({ ...ship, components: [...ship.components, put("weapon_drone_bay_v1_t1", 4, 8, 270)] }, objects, { drone: 1 });
  order("switch", "weapon_laser", false);
  order("switch", "weapon_drone_bay", true);
  const { shot, shots } = specOf(objectOf(objects, "weapon_rocket_v1_t2")), salvo = () => {
    tileAt(6, 4).structure = 1000;
    for (let i = 0; i < shots!; i++) hit(live, shot!, [6, 4]);
    return takeEvents(live).map((e) => e.type).filter((type) => type === "impact" || type === "shot down");
  };
  expect(salvo()).toEqual(["impact", "impact"]);
  wait(6.1);
  expect(act("weapon_drone_bay")).toBeUndefined();
  expect(dronesOf(live)).toEqual({ ready: 1, all: 1 });
  expect(salvo()).toEqual(["shot down", "impact"]);
  expect(salvo()).toEqual(["impact", "impact"]);
  wait(6.1);
  expect(salvo()).toEqual(["shot down", "impact"]);
  hit(live, shotOf("weapon_laser_v1_t4"), [6, 5]);
  expect(takeEvents(live)[0]!.type).toBe("impact");
});

test("a bay takes its drones from the storage, one per level, and loses them when it stops", () => {
  live = launch({ ...ship, components: [...ship.components, put("weapon_drone_bay_v1_t2", 4, 8)] }, objects, { drone: 4 });
  for (const name of ["weapon_laser", "weapon_rocket"]) order("switch", name, false);
  order("switch", "weapon_drone_bay", true);
  wait(6.1);
  act("weapon_drone_bay");
  expect([dronesOf(live).all, stockOf(live, "drone")]).toEqual([2, 2]);
  wait(6.1);
  expect(act("weapon_drone_bay")).toBe("Every drone is already out");
  order("switch", "weapon_drone_bay", false);
  expect([dronesOf(live).all, stockOf(live, "drone")]).toEqual([0, 2]);
  order("switch", "weapon_drone_bay", true);
  wait(6.1);
  act("weapon_drone_bay");
  order("switch", "weapon_drone_bay", false);
  order("switch", "weapon_drone_bay", true);
  wait(6.1);
  expect(act("weapon_drone_bay")).toBe("No drone left");
});

test("what remains of a ship has no hole in its plan", () => {
  destroy(...tileOf(the("nerve_storage")));
  const left = remainsOf(live);
  expect(left.tiles).toHaveLength(ship.tiles.length - 1);
  expect(left.components.map((c) => c.id)).not.toContain("nerve_storage_v1_t1");
  expect(left.components).toHaveLength(ship.components.length - 1);
});

test("engines carry the ship; what they have left helps to dodge, with a bridge", () => {
  expect(driveOf(live)).toMatchObject({ carried: 0, tiles: 48, grounded: "No engine", evasion: 0 });
  const with_ = (id: string) => launch({ ...ship, components: [...ship.components, put(id, 4, 9)] }, objects);
  expect(driveOf(live = with_("thruster_engine_v1_t1"))).toMatchObject({ carried: 30, grounded: "Too heavy", evasion: 0 });
  live = with_("thruster_engine_v1_t3");
  order("switch", "weapon_rocket", false);
  order("switch", "weapon_laser", false);
  order("switch", "thruster_engine", true);
  expect(driveOf(live)).toMatchObject({ carried: 90, grounded: undefined, evasion: expect.closeTo((90 / 48 - 1) * .1) });
  let dodged = 0;
  for (let i = 0; i < 400; i++) hit(live, { look: "rocket", canBeDodged: true }, [4, 4]);
  for (const event of takeEvents(live)) if (event.type === "dodged") dodged++;
  expect(dodged / 400).toBeCloseTo(.0875, 1);
  order("switch", "nerve_bridge", false);
  expect(driveOf(live)).toMatchObject({ grounded: "No bridge", evasion: 0 });
});

test("hacking goes as far as the difference: the doors, then one level of a machine, then two", () => {
  live = launch({ ...split("door"), components: [...split("door").components, put("nerve_hacking_v1_t1", 4, 8)] }, objects);
  const [door] = [...live.barriers.keys()] as [string], own = totalOf(live, "hacks") + totalOf(live, "firewall");
  const laser = the("weapon_laser").index, oxygen = the("life_oxygen").index;
  expect(own).toBe(1);
  expect(hack(live, own, { door })).toBe("Its defense holds");
  expect(hack(live, own + 1, { door })).toBeUndefined();
  expect(live.barriers.get(door)!.state.open).toBe(true);
  expect(hack(live, own + 1, { machine: laser })).toBe("Only strong enough for the doors");
  expect(hack(live, own + 2, { machine: laser })).toBeUndefined();
  expect(status("weapon_laser")).toBe("hacked");
  expect(hack(live, own + 2, { machine: oxygen })).toBe("Cannot hold more than 1 level");
  expect(hack(live, own + 3, { machine: oxygen })).toBeUndefined();
  wait(22.6);
  expect([status("weapon_laser"), status("life_oxygen")]).toEqual(["running", "running"]);
});

test("the best sensors that work say what is seen of another ship", () => {
  expect(sightOf(live)).toBe(Sight.Outside);
  live = launch({ ...ship, components: [...ship.components, put("nerve_sensors_v1_t2", 4, 8)] }, objects);
  order("switch", "shield_generator", false);
  order("switch", "nerve_sensors", true);
  expect(sightOf(live)).toBe(Sight.Machines);
  order("switch", "nerve_sensors", false);
  expect(sightOf(live)).toBe(Sight.Outside);
});

test("a machine that breaks protects its tile, and can be repaired", () => {
  const laser = the("weapon_laser"), place = tileOf(laser), full = tileAt(...place).structure;
  hit(live, { look: "rocket", damage: 3, ignoresShield: true }, place);
  expect([laser.state.structure, tileAt(...place).structure]).toEqual([1, full]);
  hit(live, { look: "rocket", damage: 3, ignoresShield: true }, place);
  expect([laser.state.structure, tileAt(...place).structure]).toEqual([0, full]);
  expect(status("weapon_laser")).toBe("broken");
  expect(takeEvents(live).map((e) => e.type)).toEqual(["impact", "damaged", "impact", "broken"]);
  repair(live, place, 3);
  expect([laser.state.structure, tileAt(...place).structure, status("weapon_laser")]).toEqual([3, full, "damaged"]);
  repair(live, place);
  expect(status("weapon_laser")).toBe("running");
});

test("a machine without its floor stops and loses what it holds, but everything can be repaired", () => {
  destroy(...tileOf(the("nerve_storage")));
  expect(status("nerve_storage")).toBe("no floor");
  expect(stockOf(live, "rocket")).toBe(0);
  expect(repair(live, tileOf(the("nerve_storage")))).toBeUndefined();
  expect(status("nerve_storage")).toBe("running");
  expect(remainsOf(live).tiles).toHaveLength(ship.tiles.length);
});

test("a part of the ship cut from the bridge has no energy", () => {
  // Everything below the third row, but the reactor is there: the whole ship stops.
  for (let x = 4; x < 12; x++) destroy(x, 6);
  expect(status("shield_generator")).toBe("cut off");
  expect(status("nerve_bridge")).toBe("no energy");
  expect(energyOf(live)).toEqual({ given: 0, used: 0 });
  expect(lacksOf(live)).toEqual(["Bridge", "Reactor", "Engine", "Oxygen Generator"]);
});

test("the same orders always give the same battle", () => {
  const play = () => {
    live = launch(starterShip as Ship, objects);
    give(live, { do: "auto", machine: the("weapon_laser").index, on: true });
    wait(4);
    hit(live, shotOf("weapon_laser_v1_t4"), tileOf(the("power_reactor")));
    wait(9);
    return JSON.stringify([live.state, live.machines.map((m) => m.state), [...live.tiles.values()].map((t) => t.state)]);
  };
  expect(lacksOf(launch(starterShip as Ship, objects))).toEqual([]);
  expect(play()).toBe(play());
});

test("a rocket breaks the floor under a machine, a laser never does", () => {
  const at = tileOf(the("weapon_laser")), full = tileAt(...at).structure;
  order("switch", "shield_generator", false);
  hit(live, { look: "laser", damage: 3 }, at);
  expect([the("weapon_laser").state.structure, tileAt(...at).structure]).toEqual([1, full]);
  hit(live, { look: "laser", damage: 50 }, at);
  expect([the("weapon_laser").state.structure, tileAt(...at).structure]).toEqual([0, full]);
  hit(live, { look: "rocket", damage: 3, breaksFloor: true }, at);
  expect([the("weapon_laser").state.structure, tileAt(...at).structure]).toEqual([0, full - 3]);
});

test("a ship has lost once its reactor explodes", () => {
  expect(defeatOf(live)).toBeUndefined();
  hit(live, { look: "laser", damage: 20 }, tileOf(the("power_reactor")));
  expect(defeatOf(live)).toBe("Reactor destroyed");
});
