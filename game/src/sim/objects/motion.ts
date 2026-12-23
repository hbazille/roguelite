import type { Animation } from "./catalog";

/** How a part differs from its drawing at one moment. */
export interface Pose {
  /** In degrees, clockwise. */
  turn: number;
  alpha: number;
  scaleX: number;
  /** From the top edge. */
  scaleY: number;
  /** In pixels, toward the top of the part. */
  up: number;
  frame: number;
}

export const REST: Readonly<Pose> = { turn: 0, alpha: 1, scaleX: 1, scaleY: 1, up: 0, frame: 0 };

/** Value at `t` on a line that goes through [time, value] points. */
function along(points: [number, number][], t: number) {
  for (let i = 1; i < points.length; i++) {
    const [from, a] = points[i - 1]!, [to, b] = points[i]!;
    if (t <= to) return a + (b - a) * (t - from) / (to - from);
  }
  return points.at(-1)![1];
}

/** Pose of a part, `seconds` after the start. The types are described in docs/tiles.md, section 7. */
export function pose(animation: Animation, seconds: number, phase = 0): Pose {
  const t = (seconds / animation.period + phase) % 1;
  const wave = Math.cos(t * 2 * Math.PI); // 1 at the start of the loop, -1 in the middle
  switch (animation.type) {
    case "spin":
      return { ...REST, turn: 360 * t };
    case "sway":
      return { ...REST, turn: -animation.angle * wave };
    case "pulse": {
      const [low, high] = animation.opacity;
      return { ...REST, alpha: low + (high - low) * (1 + wave) / 2 };
    }
    case "chase": {
      const [low, high] = animation.opacity;
      return { ...REST, alpha: along([[0, low], [.15, high], [.7, low], [1, low]], t) };
    }
    case "blink":
      return { ...REST, alpha: t < .22 || t >= .34 && t < .58 ? 1 : 0, scaleX: t < .34 ? 1 : -1 };
    case "flicker": {
      const [low, high] = animation.scale;
      return { ...REST, scaleY: along([[0, high], [.2, low], [.45, 1], [.7, (1 + low) / 2], [1, high]], t) };
    }
    case "rise":
      return { ...REST, up: animation.distance * t, alpha: along([[0, 0], [.12, 1], [.85, 1], [1, 0]], t) };
    case "slide":
      return { ...REST, up: animation.distance * (wave - 1) / 2 };
    case "kick":
      return { ...REST, up: -animation.distance * along([[0, 0], [.07, 1], [.6, 0], [1, 0]], t) };
    case "frames":
      return { ...REST, frame: Math.floor(t * animation.count) };
  }
}
