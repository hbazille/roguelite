import { expect, test } from "vitest";
import { isOn, isVisible, type Part } from "../src/sim/objects";
import { objects } from "./objects";

const place = { x: 0, y: 0, rotation: 0, level: 2 };
const part = (visible: string): Part => ({ kind: "", image: "", size: [1, 1], visible, at: [place] });

test("a charge appears when its level is reached", () => {
  expect(isVisible(part("level"), place, { powered: true, active: true, level: 1 })).toBe(false);
  expect(isVisible(part("level"), place, { powered: false, active: false, level: 2 })).toBe(true);
});

test("a flame is only there while the engine is on", () => {
  expect(isVisible(part("powered"), place, { powered: false, active: false, level: 0 })).toBe(false);
  expect(isVisible(part("powered"), place, { powered: true, active: false, level: 0 })).toBe(true);
  expect(isVisible(part("always"), place, { powered: false, active: false, level: 0 })).toBe(true);
});

test("a running machine moves its pumps, and its gun only when it shoots", () => {
  const off = { powered: false, active: false, level: 0 }, running = { ...off, powered: true }, shooting = { ...running, active: true };
  expect([off, running, shooting].map((state) => isOn("powered", state))).toEqual([false, true, true]);
  expect([off, running, shooting].map((state) => isOn("shoot", state))).toEqual([false, false, true]);
  expect(isOn("shoot", { ...shooting, powered: false })).toBe(false);
});

test("the launcher has a part for each condition", () => {
  const triggers = Object.fromEntries(objects.get("weapon_rocket_v2_t2")!.parts!.map((p) => [p.kind, p.animation?.trigger]));
  expect(triggers).toMatchObject({ ram: "powered", recoil: "shoot" });
});
