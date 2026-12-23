import { expect, test } from "vitest";
import type { Part } from "../src/sim/catalog";
import { isVisible } from "../src/sim/machine";

const place = { x: 0, y: 0, rotation: 0, level: 2 };
const part = (visible: string): Part => ({ kind: "", image: "", size: [1, 1], visible, at: [place] });

test("a charge appears when its level is reached", () => {
  expect(isVisible(part("level"), place, { active: true, level: 1 })).toBe(false);
  expect(isVisible(part("level"), place, { active: false, level: 2 })).toBe(true);
});

test("a flame is only there while the engine thrusts", () => {
  expect(isVisible(part("thrust"), place, { active: false, level: 0 })).toBe(false);
  expect(isVisible(part("thrust"), place, { active: true, level: 0 })).toBe(true);
  expect(isVisible(part("always"), place, { active: false, level: 0 })).toBe(true);
});
