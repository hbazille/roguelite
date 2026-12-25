import type { HullPiece, Point } from "../../sim/ship";

/** One end of an envelope, from its widest line. `roundness`: 2 is an ellipse, more has fuller corners and a flatter end. */
export interface End { height: number; roundness: number }

/**
 * A round shape in two halves, that meet on its widest line: `x`, `y` is the middle of this line, `rx` half of it. The two ends differ, as those
 * of a ship: a ship in V has a long front, and a stern that must not trail far behind its wings.
 */
export interface Envelope extends Point { rx: number; up: End; down: End }

/** The shortest end, for a line of 1: less looks cut. So does a roundness of more than 2.6. */
const SHORTEST = .35;

/** What sticks out of the tiles, from the middle of its image, in tiles. The rest of the hull is thin. */
const TIPS: Record<string, Point> = { hull_fin: { x: .67, y: .72 }, hull_nose: { x: 0, y: -.7 } };

/** How far a point is from the middle, for an end of one by one: 1 on its edge, whatever the direction. */
export const reach = (x: number, y: number, roundness: number) => (Math.abs(x) ** roundness + Math.abs(y) ** roundness) ** (1 / roundness);

/** How high the edge is at a distance from the middle, for an end of one by one. */
const heightAt = (x: number, roundness: number) => (1 - Math.min(1, Math.abs(x)) ** roundness) ** (1 / roundness);

function fillOf(roundness: number) {
  const steps = 200;
  return Array.from({ length: steps }, (_, i) => heightAt((i + .5) / steps, roundness)).reduce((sum, h) => sum + h / steps, 0);
}

/** Only a few, so that the glow of each one is drawn once. With each, the part of its rectangle that an end fills. */
const ROUNDNESS = [1.8, 2, 2.3, 2.6].map((roundness) => ({ roundness, fill: fillOf(roundness) }));

/** The edge, point by point, clockwise from the right. */
export const edgeOf = ({ x, y, rx, up, down }: Envelope, count = 160): Point[] => Array.from({ length: count }, (_, i) => {
  const turn = i / count * 2 * Math.PI, [cos, sin] = [Math.cos(turn), Math.sin(turn)], { height, roundness } = sin < 0 ? up : down;
  const along = (part: number) => Math.sign(part) * Math.abs(part) ** (2 / roundness);
  return { x: x + rx * along(cos), y: y + height * along(sin) };
});

/** Where a line that goes through a point first meets an edge, when it is followed in this direction. Nothing when it passes beside. */
export function entryOf(edge: Point[], { x, y }: Point, [dx, dy]: readonly [x: number, y: number]): Point | undefined {
  const beside = (p: Point) => (p.x - x) * dy - (p.y - y) * dx, along = (p: Point) => (p.x - x) * dx + (p.y - y) * dy;
  const crossed = edge.flatMap((from, i) => {
    const to = edge[(i + 1) % edge.length]!, [a, b] = [beside(from), beside(to)], part = a / (a - b);
    return a * b > 0 || a === b ? [] : [{ x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part }];
  });
  return crossed.sort((a, b) => along(a) - along(b))[0];
}

/** Everything that an envelope must hold: the corners of the tiles that the ship takes, and the tips of its hull. In tiles. */
export function outlineOf(cells: Point[], hull: HullPiece[]): Point[] {
  const corners = cells.flatMap(({ x, y }) => [0, 1].flatMap((a) => [0, 1].map((b) => ({ x: x + a, y: y + b }))));
  const tips = hull.flatMap(({ id, x, y, flip }) => {
    const tip = TIPS[id.replace(/_t\d$/, "")];
    return tip ? [{ x: x + (flip ? -tip.x : tip.x), y: y + tip.y }] : [];
  });
  return [...corners, ...tips];
}

/** The envelope that fits these points best: small, without trailing behind them. */
export function envelopeOf(points: Point[]): Envelope {
  // In each row, what is between the two ends is inside with them.
  const rows = new Map<number, [number, number]>();
  for (const { x, y } of points) {
    const [left, right] = rows.get(y) ?? [x, x];
    rows.set(y, [Math.min(left, x), Math.max(right, x)]);
  }
  const ends = [...rows].flatMap(([y, row]) => row.map((x) => ({ x, y })));
  const xs = ends.map((p) => p.x), ys = ends.map((p) => p.y), left = Math.min(...xs), top = Math.min(...ys);
  const w = (Math.max(...xs) - left) / 2, h = Math.max(...ys) - top;
  // The widest line can be anywhere: the search starts from several places.
  const tries = [.25, .5, .75].map((part) => smallest(ends, [left + w, top + h * part, w * 1.2], [w, h / 2, w]));
  return tries.reduce((best, next) => next.cost < best.cost ? next : best).shape;
}

/** Its middle, then half of its width. */
type Line = [x: number, y: number, rx: number];
/** `cost`: what must be the least, its area and the empty room that it leaves in front of the ship or behind it. */
interface Found { shape: Envelope; cost: number }

/** From a first line, step by step toward a better envelope, with smaller and smaller steps. */
function smallest(points: Point[], first: Line, scale: Line): Found {
  let line = first, best = around(points, line);
  for (let step = .16; step > .004; step /= 2) for (let isBetter = true; isBetter;) {
    isBetter = false;
    for (const [dx, dy, dr] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]] as const) {
      const next: Line = [line[0] + dx * step * scale[0], line[1] + dy * step * scale[1], line[2] + dr * step * scale[2]];
      const found = around(points, next);
      if (found.cost < best.cost * .9995) [line, best, isBetter] = [next, found, true];
    }
  }
  return best;
}

/** The best envelope on this line. */
function around(points: Point[], [x, y, rx]: Line): Found {
  const endOf = (side: 1 | -1) => {
    const beyond = points.map((p) => ({ x: (p.x - x) / rx, height: (p.y - y) * side })).filter((p) => p.height > 0 || Math.abs(p.x) >= 1);
    const last = Math.max(0, ...beyond.map((p) => p.height));
    return ROUNDNESS.map(({ roundness, fill }) => {
      const height = Math.max(rx * SHORTEST, ...beyond.map((p) => Math.abs(p.x) < 1 ? p.height / heightAt(p.x, roundness) : Infinity));
      return { end: { height, roundness }, area: height * fill * rx, empty: height - last };
    }).reduce((best, next) => next.area < best.area ? next : best);
  };
  const up = endOf(-1), down = endOf(1);
  return { shape: { x, y, rx, up: up.end, down: down.end }, cost: up.area + down.area + rx * Math.max(up.empty, down.empty) };
}
