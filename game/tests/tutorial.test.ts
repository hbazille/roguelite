import { beforeEach, expect, test } from "vitest";
import { Helm } from "../src/screens/flight/helm";
import { Editor } from "../src/screens/shipyard/editor";
import { Depot } from "../src/screens/shipyard/trip/depot";
import { type Chapter, CHAPTERS } from "../src/screens/tutorial/chapters";
import { Lesson, REST } from "../src/screens/tutorial/lesson";
import { doorOf, launchLesson, LESSON_IDS, placesOf, shipOf, stopOf } from "../src/screens/tutorial/plans";
import { isWorking, Sight, sightOf, step, STEP, stockOf } from "../src/sim/live";
import { stepBattle } from "../src/sim/battle";
import type { Position } from "../src/sim/ship";
import fr from "../src/text/fr.json";
import { objects } from "./objects";

let lesson: Lesson, helm: Helm;
const middle = ([x, y]: Position) => ({ x: x + .5, y: y + .5 });

function start(id: string): Chapter {
  const chapter = CHAPTERS.find((c) => c.id === id)!;
  if (chapter.on !== "flight") return chapter;
  const { live, battle } = launchLesson(chapter.id, objects);
  helm = new Helm(live, battle);
  // As on the screen: the player has the time to read.
  helm.clock.speed = 0;
  lesson = new Lesson(chapter.steps(helm));
  return chapter;
}

/** Time passes, unless the player has stopped it, until the current step is done. Returns the seconds it took. */
function until(limit = 40): number {
  const { index } = lesson;
  for (let seconds = 0; seconds < limit; seconds += STEP) {
    if (lesson.index > index || lesson.isDone) {
      lesson.pass(REST);
      expect(lesson.index, "one step at a time").toBe(index + 1);
      return seconds;
    }
    if (helm?.clock.speed) helm.battle ? stepBattle(helm.battle) : step(helm.live);
    lesson.pass(STEP);
  }
  throw new Error(`Step ${index + 1} is not done: ${lesson.step?.text}`);
}

const the = (component: string, live = helm.live) => live.machines.find((m) => m.object.component === component)!;
const tileOf = (component: string, live = helm.live) => the(component, live).tiles[0]!.position;
const turn = (component: string, on: boolean) => {
  for (const { index } of helm.live.machines.filter((m) => m.object.component === component)) helm.order({ do: "switch", machine: index, on });
};
/** Nothing is done by itself: the step waits for the player. */
const waits = () => {
  lesson.pass(STEP);
  expect(lesson.isDone, lesson.step?.text).toBe(false);
};

/** A step where there is only something to understand. */
const read = () => {
  const { index } = lesson;
  waits();
  lesson.understood();
  expect(lesson.index).toBe(index + 1);
};
const send = (who: number, to: Position) => {
  helm.choose(helm.live.crew[who]!);
  helm.click(middle(to));
};
const pass = (seconds: number) => { for (let i = 0; i < seconds / STEP; i++) stepBattle(helm.battle!); };

beforeEach(() => { helm = undefined!; });

test("every lesson has a chapter, and every component is presented", () => {
  expect(CHAPTERS.map((c) => c.id).sort()).toEqual([...LESSON_IDS].sort());
  const parts = new Set([...objects.values()].map((o) => o.component).filter((c) => c !== "shared"));
  expect([...parts].filter((c) => !CHAPTERS.some((chapter) => chapter.about.includes(c)))).toEqual([]);
});

test("a step fits in its panel, in each language, and a chapter sums up in a few sentences", () => {
  // Two lines each, in the panel of a small screen.
  const LONGEST = { text: 118, why: 160 };
  const inBoth = (text: string) => [text, (fr as Record<string, string>)[text] ?? ""];
  const steps = CHAPTERS.flatMap((chapter) => {
    const own = start(chapter.id);
    if (own.on === "flight") return lesson.steps;
    if (own.on === "yard") return own.steps(new Editor(objects, shipOf(own.id), () => {}));
    return own.steps(new Depot(stopOf(own.id, objects), () => {}));
  });
  expect(steps.flatMap((s) => inBoth(s.text)).filter((text) => text.length > LONGEST.text)).toEqual([]);
  expect(steps.flatMap((s) => inBoth(s.why ?? "")).filter((text) => text.length > LONGEST.why)).toEqual([]);
  for (const { id, learned } of CHAPTERS) expect(learned.length >= 4 && learned.length <= 5, id).toBe(true);
});

test("time", () => {
  start("time");
  read();
  waits();
  helm.togglePause();
  until();
  waits();
  until();
  waits();
  helm.togglePause();
  until();
  expect(lesson.step!.show!().click).toContain(".now");
  helm.order({ do: "act", machine: the("weapon_laser").index });
  until();
  waits();
  helm.clock.speed = 2;
  until();
  expect(lesson.step).toBeUndefined();
});

test("levels: the shield stops the laser, until someone works on it", () => {
  start("levels");
  waits();
  aimAt("weapon_laser", "power_reactor");
  until();
  waits();
  expect(lesson.isDone).toBe(false);
  helm.togglePause();
  until();
  pass(30);
  expect(helm.battle!.fighters[1].live.machines.every((m) => m.state.structure === m.spec.structure), "never without help").toBe(true);
  waits();
  send(0, tileOf("weapon_laser"));
  until();
  until();
  expect(lesson.step).toBeUndefined();
});

test("energy", () => {
  start("energy");
  for (let i = 0; i < 3; i++) read();
  waits();
  turn("shield_generator", true);
  until();
  waits();
  turn("thruster_engine", true);
  until();
  // There is really none left: something must stop first.
  turn("weapon_ion", true);
  waits();
  turn("life_infirmary", false);
  turn("weapon_ion", true);
  until();
});

test("crew", () => {
  start("crew");
  waits();
  helm.choose(helm.live.crew[0]!);
  until();
  waits();
  const send = (component: string) => helm.click(middle(tileOf(component)));
  send("weapon_laser");
  helm.togglePause();
  until();
  // It is hit, and time stops.
  expect(helm.clock.speed).toBe(0);
  lesson.understood();
  waits();
  send("shield_generator");
  helm.togglePause();
  until();
  waits();
  turn("life_infirmary", true);
  send("life_infirmary");
  until();
});

test("hazards", () => {
  start("hazards");
  waits();
  expect(lesson.step!.show!().click).toBe(".member");
  send(1, placesOf("hazards", "fire")[0]!);
  waits();
  expect(lesson.step!.show!().click).toBe(".pause");
  helm.togglePause();
  until();
  waits();
  turn("life_extinguisher", true);
  until();
  read();
  waits();
  expect(helm.clock.speed, "time to read, before the doors").toBe(0);
  // Someone in hand would take the clicks: the lesson says so first.
  expect(lesson.step!.show!()).toEqual({ tell: "Deselect Bolt first: press Escape, or right-click." });
  helm.cancel();
  expect(lesson.step!.show!().own?.edge).toEqual(doorOf("hazards"));
  helm.click({ x: 13.02, y: 10.5 });
  helm.click({ x: 13.98, y: 9.5 });
  helm.togglePause();
  until();
  waits();
  send(1, placesOf("hazards", "hole")[0]!);
  until();
  expect(helm.live.crew.every((m) => m.state.health > 40)).toBe(true);
});

const aimAt = (component: string, foe: string) => {
  const enemy = helm.battle!.fighters[1].live;
  helm.aim(the(component));
  helm.target(middle(tileOf(foe, enemy)), the(foe, enemy));
};

test.each(["power_reactor", "nerve_storage", "weapon_laser"])("attack: won in a short time, without danger, with ions on: %s", (hit) => {
  start("attack");
  read();
  waits();
  aimAt("weapon_laser", "power_reactor");
  until();
  pass(20);
  expect(helm.battle!.end, "the laser alone is not enough").toBeUndefined();
  aimAt("weapon_ion", hit);
  until();
  // The reactor is immune to them.
  read();
  send(0, tileOf("weapon_laser"));
  helm.togglePause();
  until();
  expect(helm.battle!.end, "the reactor exploded: nothing to take").toMatchObject({ winner: 0, spoils: undefined });
  // What happened is explained before the window of the victory.
  read();
  expect(lesson.step).toBeUndefined();
});

test("spoils: without its crew, the ship of the enemy can be taken", () => {
  start("spoils");
  read();
  waits();
  const { crew } = helm.battle!.fighters[1].live, [last] = crew;
  expect(sightOf(helm.live), "they are seen").toBe(Sight.All);
  helm.aim(the("weapon_laser"));
  helm.target(middle(last!.state.position));
  until();
  helm.togglePause();
  expect(until()).toBeLessThan(25);
  expect(helm.battle!.end).toMatchObject({ winner: 0, reason: "Crew dead", spoils: { components: expect.arrayContaining(["weapon_laser_v7_t2"]) } });
  read();
});

test("missiles", () => {
  start("missiles");
  const structures = () => [...helm.live.tiles.values()].map((tile) => tile.state.structure), whole = structures();
  for (let i = 0; i < 3; i++) read();
  waits();
  aimAt("weapon_rocket", "shield_generator");
  waits();
  helm.shootFrom("west");
  until();
  waits();
  send(0, tileOf("weapon_rocket"));
  helm.togglePause();
  expect(until(), "before the first shot").toBeLessThan(15);
  waits();
  until();
  const { live } = helm, foe = helm.battle!.fighters[1].live;
  expect(stockOf(live, "rocket")).toBe(0);
  expect([...foe.tiles.values()].filter((t) => !t.state.structure), "one tile torn off").toHaveLength(1);
  expect(isWorking(foe, the("shield_generator", foe)), "what stood on it stops").toBe(false);
  expect(lesson.step!.show!().foe!.tiles).toHaveLength(1);
  read();
  waits();
  helm.order({ do: "act", machine: the("weapon_drone_bay").index });
  helm.clock.speed = 2;
  until();
  expect(helm.clock.speed, "slow enough to be seen").toBe(1);
  waits();
  expect(until(), "a missile comes at once, and is shot down").toBeLessThan(10);
  expect(structures(), "nothing was hit").toEqual(whole);
  waits();
  turn("thruster_engine", true);
  until();
  waits();
  helm.order({ do: "jump", on: true });
  until();
  expect(lesson.step).toBeUndefined();
});

test("spying", () => {
  start("spying");
  waits();
  turn("nerve_sensors", true);
  until();
  waits();
  send(0, tileOf("nerve_sensors"));
  helm.togglePause();
  until();
  waits();
  aimAt("nerve_hacking", "shield_generator");
  until();
  read();
  expect(lesson.step).toBeUndefined();
});
