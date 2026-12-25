import { expect, test } from "vitest";
import { Editor } from "../src/screens/shipyard/editor";
import { Depot } from "../src/screens/shipyard/trip/depot";
import { CHAPTERS } from "../src/screens/tutorial/chapters";
import { Lesson, REST } from "../src/screens/tutorial/lesson";
import { placesOf, shipOf, stopOf } from "../src/screens/tutorial/plans";
import { whyGrounded } from "../src/sim/run";
import type { Position } from "../src/sim/ship";
import { objects } from "./objects";

// The chapters of the tutorial that are played in the shipyard. The others are in tutorial.test.ts.

let lesson: Lesson;
const middle = ([x, y]: Position) => ({ x: x + .5, y: y + .5 });
/** Nothing is done by itself: the step waits for the player. */
const waits = () => {
  lesson.pass(.1);
  expect(lesson.isDone, lesson.step?.text).toBe(false);
};
/** The step is done, and the next one comes. */
const until = () => {
  lesson.pass(.1);
  expect(lesson.isDone, lesson.step?.text).toBe(true);
  lesson.pass(REST);
};
const read = () => {
  waits();
  lesson.understood();
};

test("build", () => {
  const chapter = CHAPTERS.find((c) => c.id === "build")!;
  if (chapter.on !== "yard") throw new Error("Not in the shipyard");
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
  editor.hold(chapter.parts[2]!);
  expect(lesson.step!.show!().click, "to turn, before it is placed").toBe(".tool.turn");
  editor.turn(1);
  expect(lesson.step!.show!()).toEqual({ own: { tiles: placesOf("build", "launcher") } });
  expect(click({ x: 14.5, y: 11.5 })).toBe(true);
  until();
  waits();
  editor.setTool("door");
  expect(click({ x: 13.5, y: 13.02 })).toBe(true);
  until();
  expect(lesson.step).toBeUndefined();
  expect(whyGrounded(editor.ship, objects)).toBeUndefined();
});

test("storage", () => {
  const chapter = CHAPTERS.find((c) => c.id === "storage")!;
  if (chapter.on !== "stop") throw new Error("Not in the shipyard");
  const depot = new Depot(stopOf("storage", objects), () => {}), { editor } = depot;
  lesson = new Lesson(chapter.steps(depot));
  read();
  read();
  waits();
  depot.buy("rocket");
  expect(editor.notice).toBe("The storage is full");
  depot.throw("scrap", 10);
  until();
  waits();
  depot.buy("rocket");
  until();
  waits();
  const [id] = Object.keys(depot.reserve), [[x, y]] = placesOf("storage", "second") as [Position];
  editor.hold(id!);
  expect(editor.apply(editor.intent({ x: x + .5, y: y + 1 }))).toBe(true);
  until();
  read();
  expect(lesson.step).toBeUndefined();
});

test("journey", () => {
  const chapter = CHAPTERS.find((c) => c.id === "journey")!;
  if (chapter.on !== "stop") throw new Error("Not in the shipyard");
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
