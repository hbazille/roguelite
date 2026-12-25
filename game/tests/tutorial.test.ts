import { beforeEach, expect, test } from "vitest";
import { Helm } from "../src/screens/flight/helm";
import { Editor } from "../src/screens/shipyard/editor";
import { Depot } from "../src/screens/shipyard/trip/depot";
import { type Chapter, CHAPTERS } from "../src/screens/tutorial/chapters";
import { Lesson, REST } from "../src/screens/tutorial/lesson";
import { launchLesson, LESSON_IDS, placesOf, shipOf, stopOf } from "../src/screens/tutorial/plans";
import { step, STEP } from "../src/sim/live";
import { stepBattle } from "../src/sim/battle";
import { whyGrounded } from "../src/sim/run";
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

test("a step is short to read, in each language", () => {
  const LONGEST = 82;
  const texts = CHAPTERS.flatMap((chapter) => {
    const own = start(chapter.id);
    if (own.on === "flight") return lesson.steps;
    if (own.on === "yard") return own.steps(new Editor(objects, shipOf(own.id), () => {}));
    return own.steps(new Depot(stopOf(own.id, objects), () => {}));
  }).flatMap((s) => [s.text, s.why ?? ""]);
  const long = texts.flatMap((text) => [text, (fr as Record<string, string>)[text] ?? ""]).filter((text) => text.length > LONGEST);
  expect(long).toEqual([]);
});

test("build", () => {
  const chapter = start("build");
  if (chapter.on !== "yard") throw new Error("Not in the yard");
  const editor = new Editor(objects, shipOf("build"), () => {}), click = (at: { x: number; y: number }) => editor.apply(editor.intent(at));
  lesson = new Lesson(chapter.steps(editor));
  waits();
  expect(lesson.step!.show!().click).toBe(".tool.floor");
  editor.setTool("floor");
  for (const tile of placesOf("build", "engine")) expect(click(middle(tile))).toBe(true);
  until();
  waits();
  const place = (id: string, name: string, top: number) => {
    editor.hold(id);
    const [x, y] = placesOf("build", name)[0]!, height = objects.get(id)!.size![1];
    expect(click({ x: x + .5, y: y - top + height / 2 }), id).toBe(true);
    until();
  };
  place(chapter.parts[0]!, "engine", 0);
  place(chapter.parts[1]!, "laser", 1);
  waits();
  editor.setTool("door");
  expect(click({ x: 13.5, y: 13.02 })).toBe(true);
  until();
  expect(lesson.step).toBeUndefined();
  expect(whyGrounded(editor.ship, objects)).toBeUndefined();
});

test("time", () => {
  start("time");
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
  waits();
  send("shield_generator");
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
  waits();
  expect(helm.clock.speed, "time to read, before the doors").toBe(0);
  helm.cancel();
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

test("attack: the battle is won in a short time, without danger", () => {
  start("attack");
  read();
  waits();
  aimAt("weapon_laser", "power_reactor");
  until();
  pass(20);
  expect(helm.battle!.end, "the laser alone is not enough").toBeUndefined();
  aimAt("weapon_ion", "power_reactor");
  until();
  send(0, tileOf("weapon_laser"));
  pass(25);
  expect(helm.battle!.end).toMatchObject({ winner: 0 });
});

test("missiles", () => {
  start("missiles");
  read();
  waits();
  aimAt("weapon_rocket", "weapon_rocket");
  waits();
  helm.shootFrom("east");
  until();
  waits();
  helm.togglePause();
  until();
  waits();
  helm.order({ do: "act", machine: the("weapon_drone_bay").index });
  until();
  waits();
  turn("thruster_engine", true);
  until();
  waits();
  helm.order({ do: "jump", on: true });
  until();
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
});

test("journey", () => {
  const chapter = start("journey");
  if (chapter.on !== "stop") throw new Error("Not at a stop");
  const depot = new Depot(stopOf("journey", objects), () => {}), { editor } = depot, machine = depot.run.shop![0]!.id;
  lesson = new Lesson(chapter.steps(depot));
  waits();
  // Whatever else is bought first, there is enough for the machine.
  for (let i = 0; i < 9; i++) depot.buy("rocket");
  depot.buy(machine);
  until();
  until();
  waits();
  editor.hold(machine);
  const [[x, y]] = placesOf("journey", "machine") as [Position];
  expect(editor.apply(editor.intent({ x: x + .5, y: y + 1 }))).toBe(true);
  until();
  waits();
  editor.setTool("floor");
  for (const tile of placesOf("journey", "floor")) expect(editor.apply(editor.intent(middle(tile)))).toBe(true);
  until();
  waits();
  expect(depot.whyNotLeave()).toBeUndefined();
});
