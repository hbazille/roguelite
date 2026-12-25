import { expect, test } from "vitest";
import { Clock } from "../src/sim/live";

test("the clock follows the screen, whatever its pace", () => {
  let steps = 0;
  const clock = new Clock(() => steps++);
  for (let i = 0; i < 144; i++) clock.pass(1 / 144);
  expect(steps).toBeGreaterThanOrEqual(29);
  expect(steps).toBeLessThanOrEqual(30);
  clock.speed = 0;
  clock.pass(1);
  expect(steps).toBeLessThanOrEqual(30);
});
