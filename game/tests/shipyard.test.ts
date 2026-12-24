import { beforeEach, expect, test } from "vitest";
import boxShip from "./boxShip.json";
import { Editor } from "../src/screens/shipyard/editor";
import type { Lock } from "../src/screens/shipyard/target";
import { type Point, problems, type Ship } from "../src/sim/ship";
import { objects } from "./objects";

const start = boxShip as Ship;
let editor: Editor;
beforeEach(() => { editor = new Editor(objects, start, () => {}); });
const click = (point: Point) => editor.apply(editor.intent(point));

test("a component is taken, placed, then undone in one step", () => {
  editor.hold("nerve_storage_v1_t1");
  expect(editor.intent({ x: 11.5, y: 8.5 })!.problems[0]!.rule).toBe("On another machine");
  expect(click({ x: 11.5, y: 8.5 })).toBe(false);
  expect(click({ x: 14.5, y: 9.5 })).toBe(true);
  editor.undo();
  expect(editor.ship).toBe(start);
  editor.redo();
  expect(editor.ship.components).toHaveLength(start.components.length + 1);
});

test("a new component stays in hand for the next one", () => {
  editor.hold("nerve_storage_v1_t1");
  expect(click({ x: 14.5, y: 9.5 })).toBe(true);
  expect(editor.intent({ x: 14.6, y: 9.6 })).toBeUndefined(); // nothing to say about the one just placed
  expect(click({ x: 13.5, y: 9.5 })).toBe(true);
  expect(editor.ship.components).toHaveLength(start.components.length + 2);
  editor.cancel();
  expect(editor.held).toBeUndefined();
  // Not a moved one, nor the bridge, which is unique.
  editor.lift(editor.ship.components.at(-1)!);
  expect(click({ x: 12.5, y: 7.5 })).toBe(true);
  expect(editor.held).toBeUndefined();
  const bridge = editor.ship.components.find((c) => c.id.startsWith("nerve_bridge"))!;
  editor.select({ component: bridge });
  editor.remove();
  editor.hold(bridge.id);
  expect(click({ x: 13.5, y: 8 })).toBe(true);
  expect(editor.held).toBeUndefined();
  expect(editor.selected).toMatchObject({ component: { id: bridge.id } });
});

test("a moved component goes back when it is cancelled, and one undo is enough", () => {
  const storage = start.components.find((c) => c.id.startsWith("nerve_storage"))!;
  editor.lift(storage);
  expect(editor.ship.components).not.toContain(storage);
  editor.cancel();
  expect(editor.ship).toBe(start);
  editor.lift(storage);
  expect(click({ x: 13.5, y: 9.5 })).toBe(true);
  editor.undo();
  expect(editor.ship).toBe(start);
  expect(editor.canUndo).toBe(false);
});

test("a drag is a single step", () => {
  editor.setTool("floor");
  editor.beginStroke();
  for (const x of [16.5, 17.5, 18.5]) expect(click({ x, y: 8.5 })).toBe(true);
  editor.endStroke();
  expect(click({ x: 20.5, y: 8.5 })).toBe(false); // not attached
  editor.undo();
  expect(editor.ship).toBe(start);
});

test("a wall goes to the closest side, a door takes its place", () => {
  editor.setTool("wall");
  expect(editor.intent({ x: 13.5, y: 9.1 })!.target).toMatchObject({ upgrade: { position: [13, 9], side: "north" } });
  // Along a drag, the line stays the same.
  const lock: Lock = { edge: { position: [13, 9], side: "north" } };
  expect(editor.intent({ x: 14.05, y: 9.4 }, lock)!.target).toMatchObject({ upgrade: { position: [14, 9], side: "north" } });
  editor.setTool("door");
  editor.setTier(3);
  expect(click({ x: 12.5, y: 10.05 })).toBe(true);
  expect(editor.ship.upgrades).toHaveLength(start.upgrades.length);
});

test("erasing takes the wall, then the machine, then the floor", () => {
  editor.setTool("erase");
  expect(Object.keys(editor.intent({ x: 13.5, y: 10.05 })!.target)).toEqual(["upgrade"]);
  expect(Object.keys(editor.intent({ x: 11.5, y: 8.5 })!.target)).toEqual(["component"]);
  expect(Object.keys(editor.intent({ x: 13.5, y: 9.5 })!.target)).toEqual(["tile"]);
  expect(editor.intent({ x: 13.5, y: 9.5 }, { kind: "component" })).toBeUndefined();
});

test("turning keeps the ship right: what no longer fits goes in hand", () => {
  const engine = start.components.find((c) => c.id.startsWith("thruster"))!, reactor = start.components.find((c) => c.id.startsWith("power_reactor"))!;
  editor.select({ component: engine });
  editor.turn(1);
  expect(editor.ship).toBe(start);
  editor.select({ component: reactor });
  editor.turn(1);
  expect(editor.selected).toMatchObject({ component: { rotation: 90, position: [11, 8] } });
  const laser = start.components.find((c) => c.id.startsWith("weapon"))!;
  editor.select({ component: laser });
  editor.turn(1);
  expect(editor.held).toMatchObject({ id: laser.id, rotation: 90 });
  expect(problems(editor.ship, objects)).toEqual([]);
});

test("the hull is upgraded in one step", () => {
  editor.setHull(1);
  expect(editor.canUndo).toBe(false);
  editor.setHull(3);
  expect(editor.ship.hull).toBe(3);
  editor.undo();
  expect(editor.ship).toBe(start);
});

test("the tier follows the hand, a door opens", () => {
  editor.hold("weapon_laser_v2_t1");
  editor.setTier(4);
  expect(editor.held!.id).toBe("weapon_laser_v2_t4");
  editor.cancel();
  editor.select({ upgrade: editor.ship.upgrades[1]! });
  editor.toggleDoor();
  expect(editor.ship.upgrades.filter((u) => u.open)).toHaveLength(1);
  editor.remove();
  expect(editor.ship.upgrades).toHaveLength(2);
});
