import { expect, test } from "vitest";
import { generateShip, SHAPES } from "../src/sim/generator";
import { objectOf } from "../src/sim/objects";
import { DIFFICULTIES } from "../src/sim/run";
import { cellsOf, hullOf } from "../src/sim/ship";
import { edgeOf, entryOf, envelopeOf, outlineOf, reach } from "../src/view/ship/envelope";
import { objects } from "./objects";

const generated = ["small", "huge"].flatMap((size) => Object.keys(SHAPES).map((shape, seed) => generateShip({ seed, size, tier: 1, shape }, objects).ship));
const outlines = [...DIFFICULTIES.map((d) => d.ship), ...generated].map((ship) => {
  const cells = [...ship.tiles.map(({ position: [x, y] }) => ({ x, y })), ...ship.components.flatMap((c) => cellsOf(objectOf(objects, c.id), c))];
  return outlineOf(cells, hullOf(ship, objects));
});

test("a shield holds the whole ship, its nose and its fins", () => {
  for (const outline of outlines) {
    const { x, y, rx, up, down } = envelopeOf(outline);
    const far = outline.map((p) => {
      const { height, roundness } = p.y < y ? up : down;
      return reach((p.x - x) / rx, (p.y - y) / height, roundness);
    });
    expect(Math.max(...far)).toBeLessThan(1.0001);
  }
});

const heights = (points: { y: number }[]) => points.map((p) => p.y);
/** The room that a shield leaves behind a ship, for a height of 1. */
const behind = (outline: { x: number; y: number }[]) => {
  const { y, down } = envelopeOf(outline), stern = Math.max(...heights(outline));
  return (y + down.height - stern) / (stern - Math.min(...heights(outline)));
};

test("a shield does not trail behind a ship, even in V", () => {
  for (const outline of outlines) expect(behind(outline)).toBeLessThan(.15);
  expect(behind([{ x: 5, y: 0 }, { x: 0, y: 10 }, { x: 10, y: 10 }])).toBeLessThan(.15);
});

test("the edge is where the envelope ends", () => {
  const shape = { x: 3, y: 2, rx: 4, up: { height: 6, roundness: 2 }, down: { height: 3, roundness: 3 } };
  for (const p of edgeOf(shape)) {
    const { height, roundness } = p.y < 2 ? shape.up : shape.down;
    expect(reach((p.x - 3) / 4, (p.y - 2) / height, roundness)).toBeCloseTo(1, 5);
  }
});

test("a beam meets the edge on the side it comes from, and nothing when it passes beside", () => {
  const edge = edgeOf({ x: 3, y: 2, rx: 4, up: { height: 6, roundness: 2 }, down: { height: 3, roundness: 2 } });
  const meets = (x: number, y: number, toward: [number, number]) => entryOf(edge, { x, y }, toward);
  expect(meets(3, 2, [0, 1])).toMatchObject({ x: expect.closeTo(3, 1), y: expect.closeTo(-4, 1) });
  expect(meets(3, 2, [0, -1])).toMatchObject({ x: expect.closeTo(3, 1), y: expect.closeTo(5, 1) });
  expect(meets(5, 2, [1, 0])).toMatchObject({ x: expect.closeTo(-1, 1), y: expect.closeTo(2, 1) });
  expect(meets(9, 2, [0, 1])).toBeUndefined();
});
