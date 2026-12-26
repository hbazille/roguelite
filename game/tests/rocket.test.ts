import { beforeEach, expect, test } from "vitest";
import combat from "../src/data/combat.json";
import { approach, type Coming, dronesOf, hit, landingOf, launch, type LiveShip, repair, stockOf, takeEvents } from "../src/sim/live";
import { objectOf } from "../src/sim/objects";
import { specOf } from "../src/sim/ship";
import { put, ship, wordsFor } from "./livingShip";
import { objects } from "./objects";

// Rockets: their way, what stops them, and what they do to the floor.

let live: LiveShip;
beforeEach(() => { live = launch(ship, objects, { rocket: 2 }); });
const { the, order, act, wait, tileOf, tileAt, destroy } = wordsFor(() => live);
const shotOf = (id: string) => specOf(objectOf(objects, id)).shot!;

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

test("each drone shoots down one rocket of its tier, then needs a moment", () => {
  live = launch({ ...ship, components: [...ship.components, put("weapon_drone_bay_v1_t1", 4, 8, 270)] }, objects, { drone: 1 });
  order("switch", "weapon_laser", false);
  order("switch", "weapon_drone_bay", true);
  const shot = shotOf("weapon_rocket_v1_t1"), salvo = () => {
    tileAt(6, 4).structure = 1000;
    for (let i = 0; i < 2; i++) hit(live, shot, [6, 4]);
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

test("a drone does half as much to a rocket for each tier above its own", () => {
  /** What the drones of a bay do to one rocket: how many shoot, and the part of the rocket destroyed when it gets through. */
  const defend = (bay: number, rocket: number, drones: number) => {
    live = launch({ ...ship, components: [ship.components[1]!, put(`weapon_drone_bay_v1_t${bay}`, 7, 5)] }, objects);
    const { state } = the("weapon_drone_bay");
    state.launched = drones;
    hit(live, shotOf(`weapon_rocket_v1_t${rocket}`), [4, 9], "north");
    const end = takeEvents(live).find((e) => e.type === "resisted" || e.type === "shot down")!;
    return [state.busy.length, end.type === "resisted" ? end.part : end.type];
  };
  for (const tier of [1, 2, 3, 4]) expect(defend(tier, tier, tier), `T${tier}`).toEqual([1, "shot down"]);
  expect(defend(3, 1, 3), "a weaker one").toEqual([1, "shot down"]);
  expect(defend(1, 2, 1)).toEqual([1, .5]);
  expect([defend(2, 3, 1), defend(2, 3, 2)]).toEqual([[1, .5], [2, "shot down"]]);
  expect([defend(2, 4, 2), defend(3, 4, 3)]).toEqual([[2, .5], [2, "shot down"]]);
});

test("the drones shoot before a rocket lands, and it only goes on when they do not destroy it", () => {
  const { from, to } = combat.interception;
  /** What happens to a rocket on its way, with the seconds left before it lands. */
  const follow = (rocket: number, drones: number) => {
    live = launch({ ...ship, components: [ship.components[1]!, put("weapon_drone_bay_v1_t2", 7, 5)] }, objects);
    the("weapon_drone_bay").state.launched = drones;
    const coming: Coming = { shot: shotOf(`weapon_rocket_v1_t${rocket}`), aim: { position: [4, 9], toward: "north" }, left: 1 }, told: [string, number][] = [];
    for (let isOver = false; !isOver; coming.left -= .01) {
      isOver = approach(live, coming);
      told.push(...takeEvents(live).filter((e) => e.type !== "lost" && e.type !== "breach").map((e): [string, number] => [e.type, coming.left]));
    }
    return told;
  };
  const near = (seconds: number) => expect.closeTo(seconds, 1), full = () => tileAt(4, 9).structure / combat.floor[ship.hull - 1]!;
  expect(follow(2, 2)).toEqual([["guarded", near(from)], ["shot down", near(to)]]);
  expect([full(), dronesOf(live)]).toEqual([1, { ready: 1, all: 2 }]);
  expect(follow(3, 1)).toEqual([["guarded", near(from)], ["resisted", near(to)], ["impact", near(0)]]);
  expect(full()).toBe(0);
  expect(follow(3, 0)).toEqual([["impact", near(0)]]);
});

test("each shot is the one of another drone, the last ones that were ready first", () => {
  live = launch({ ...ship, components: [ship.components[1]!, put("weapon_drone_bay_v1_t3", 7, 5)] }, objects);
  the("weapon_drone_bay").state.launched = 3;
  const shooters = (rocket: number) => {
    hit(live, shotOf(`weapon_rocket_v1_t${rocket}`), [4, 9], "north");
    return takeEvents(live).flatMap((e) => e.type === "guarded" ? e.drones : []);
  };
  expect([shooters(4), shooters(1), shooters(1)]).toEqual([[2, 1], [0], []]);
});

test("a rocket breaks the floor under a machine, a laser never does", () => {
  const at = tileOf(the("weapon_laser")), full = tileAt(...at).structure;
  order("switch", "shield_generator", false);
  hit(live, { look: "laser", damage: 3 }, at);
  expect([the("weapon_laser").state.structure, tileAt(...at).structure]).toEqual([1, full]);
  hit(live, { look: "laser", damage: 50 }, at);
  expect([the("weapon_laser").state.structure, tileAt(...at).structure]).toEqual([0, full]);
  hit(live, { look: "rocket", damage: 3, breaksFloor: 2 }, at);
  expect([the("weapon_laser").state.structure, tileAt(...at).structure]).toEqual([0, full / 2]);
});

test("a rocket takes half of a tile of its tier, the whole tile one tier below, and less above", () => {
  const left = (hull: number, tier: number) => {
    live = launch({ ...ship, hull }, objects);
    const inside = tileAt(6, 6), full = inside.structure;
    expect(tileAt(6, 4).structure, "the same floor everywhere").toBe(full);
    hit(live, shotOf(`weapon_rocket_v1_t${tier}`), [6, 4]);
    return tileAt(6, 4).structure / full;
  };
  for (const tier of [1, 2, 3, 4]) expect(left(tier, tier), `T${tier} on T${tier}`).toBe(.5);
  for (const tier of [2, 3, 4]) expect(left(tier - 1, tier), `T${tier} on T${tier - 1}`).toBe(0);
  expect([left(1, 4), left(2, 1), left(4, 2)]).toEqual([0, .75, .875]);
});

test("a launcher fires one missile and uses one, whatever its tier; with someone at work, a better one", () => {
  for (const tier of [1, 2, 3, 4]) {
    live = launch({ ...ship, components: [ship.components[1]!, ship.components[6]!, put(`weapon_rocket_v2_t${tier}`, 8, 7, 90)] }, objects, { rocket: 3 });
    const fire = () => {
      wait(18.1);
      expect(act("weapon_rocket")).toBeUndefined();
      return takeEvents(live).flatMap((e) => e.type === "shot" ? [[e.tier, e.shot.breaksFloor]] : []);
    };
    expect(fire()).toEqual([[tier, tier]]);
    expect(stockOf(live, "rocket")).toBe(2);
    the("weapon_rocket").state.manned = true;
    the("weapon_rocket").state.charge = 18;
    expect(act("weapon_rocket")).toBeUndefined();
    expect(takeEvents(live).find((e) => e.type === "shot")).toMatchObject({ tier: Math.min(4, tier + 1), shot: { breaksFloor: tier + 1 } });
    expect(stockOf(live, "rocket")).toBe(1);
  }
});
