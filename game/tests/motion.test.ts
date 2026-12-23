import { expect, test } from "vitest";
import { pose } from "../src/sim/objects";

const base = { trigger: "always", period: 2 };

test("a loop starts again after its period, shifted by the phase", () => {
  expect(pose({ ...base, type: "spin" }, .5).turn).toBeCloseTo(90);
  expect(pose({ ...base, type: "spin" }, 2.5).turn).toBeCloseTo(90);
  expect(pose({ ...base, type: "spin" }, 0, .25).turn).toBeCloseTo(90);
});

test("sway goes from one side to the other", () => {
  expect(pose({ ...base, type: "sway", angle: 6 }, 0).turn).toBeCloseTo(-6);
  expect(pose({ ...base, type: "sway", angle: 6 }, 1).turn).toBeCloseTo(6);
});

test("opacity stays between its two values", () => {
  for (const type of ["pulse", "chase"] as const) {
    const values = Array.from({ length: 200 }, (_, i) => pose({ ...base, type, opacity: [.2, 1] }, i / 100).alpha);
    expect(Math.min(...values)).toBeCloseTo(.2);
    expect(Math.max(...values)).toBeCloseTo(1);
  }
});

test("frames shows every drawing, and never one more", () => {
  const seen = new Set(Array.from({ length: 200 }, (_, i) => pose({ ...base, type: "frames", count: 4 }, i / 50).frame));
  expect([...seen].sort()).toEqual([0, 1, 2, 3]);
});

test("a piston and a recoil go back and return, never forward", () => {
  for (const type of ["slide", "kick"] as const) {
    const values = Array.from({ length: 401 }, (_, i) => pose({ ...base, type, distance: 10 }, i / 100).up);
    expect(values[0]).toBeCloseTo(0);
    expect(Math.max(...values)).toBeCloseTo(0);
    expect(Math.min(...values)).toBeLessThan(-9);
  }
});

test("rise fades in and out on its way up", () => {
  const rise = { ...base, type: "rise", distance: 40 } as const;
  expect(pose(rise, 0)).toMatchObject({ up: 0, alpha: 0 });
  expect(pose(rise, 1)).toMatchObject({ up: 20, alpha: 1 });
});
