import { beforeEach, expect, test } from "vitest";
import { Helm } from "../src/screens/flight/helm";
import { Editor } from "../src/screens/shipyard/editor";
import { Depot } from "../src/screens/shipyard/trip/depot";
import { type Chapter, CHAPTERS } from "../src/screens/tutorial/chapters";
import { Lesson, REST } from "../src/screens/tutorial/lesson";
import { foeOf, launchLesson, LESSON_IDS, placesOf, shipOf, stopOf } from "../src/screens/tutorial/plans";
import { step, STEP } from "../src/sim/live";
import { stepBattle } from "../src/sim/battle";
import { whyGrounded } from "../src/sim/run";
import { type Position, problems } from "../src/sim/ship";
import fr from "../src/text/fr.json";
import { objects } from "./objects";

let lesson: Lesson, helm: Helm;
const middle = ([x, y]: Position) => ({ x: x + .5, y: y + .5 });

function start(id: string): Chapter {
  const chapter = CHAPTERS.find((c) => c.id === id)!;
  if (chapter.on !== "flight") return chapter;
  const { live, battle } = launchLesson(chapter.id, objects);
  helm = new Helm(live, battle);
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

beforeEach(() => { helm = undefined!; });

test("every lesson has a chapter, and every component is presented", () => {
  expect(CHAPTERS.map((c) => c.id).sort()).toEqual([...LESSON_IDS].sort());
  const parts = new Set([...objects.values()].map((o) => o.component).filter((c) => c !== "shared"));
  expect([...parts].filter((c) => !CHAPTERS.some((chapter) => chapter.about.includes(c)))).toEqual([]);
});

test.for(LESSON_IDS)("the ships of %s follow the building rules", (id) => {
  for (const ship of [shipOf(id), foeOf(id)]) if (ship) {
    expect(problems(ship, objects).map((p) => p.rule)).toEqual([]);
    if (id !== "build") expect(whyGrounded(ship, objects)).toBeUndefined();
  }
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
  helm.togglePause();
  until();
  helm.choose(helm.live.crew[1]!);
  helm.click(middle(placesOf("hazards", "fire")[0]!));
  waits();
  helm.togglePause();
  until();
  waits();
  turn("life_extinguisher", true);
  until();
  waits();
  helm.cancel();
  helm.click({ x: 13.02, y: 10.5 });
  helm.click({ x: 13.98, y: 9.5 });
  until();
  waits();
  helm.choose(helm.live.crew[1]!);
  helm.click(middle(placesOf("hazards", "hole")[0]!));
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
  waits();
  aimAt("weapon_laser", "power_reactor");
  until();
  for (let i = 0; i < 20 / STEP; i++) stepBattle(helm.battle!);
  expect(helm.battle!.end, "the laser alone is not enough").toBeUndefined();
  aimAt("weapon_ion", "power_reactor");
  until();
  helm.choose(helm.live.crew[0]!);
  helm.click(middle(tileOf("weapon_laser")));
  for (let i = 0; i < 25 / STEP; i++) stepBattle(helm.battle!);
  expect(helm.battle!.end).toMatchObject({ winner: 0 });
});

test("missiles", () => {
  start("missiles");
  waits();
  aimAt("weapon_rocket", "weapon_rocket");
  waits();
  helm.shootFrom("east");
  until();
  waits();
  for (let i = 0; i < 6 / STEP; i++) stepBattle(helm.battle!);
  helm.order({ do: "act", machine: the("weapon_drone_bay").index });
  until();
  until();
  waits();
  helm.order({ do: "jump", on: true });
  until();
});

test("the ship survives a player who takes a long time to read", () => {
  for (const id of ["attack", "missiles", "spying"]) {
    start(id);
    for (let i = 0; i < 180 / STEP; i++) stepBattle(helm.battle!);
    expect(helm.battle!.end, id).toBeUndefined();
  }
});

test("spying", () => {
  start("spying");
  waits();
  turn("nerve_sensors", true);
  until();
  waits();
  helm.choose(helm.live.crew[0]!);
  helm.click(middle(tileOf("nerve_sensors")));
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
