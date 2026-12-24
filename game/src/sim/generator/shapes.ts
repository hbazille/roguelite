import { BOARD, key, type Position } from "../ship";
import type { Random } from "./random";

/** Middle column of every generated ship: they are the same on both sides of it. */
export const AXIS = Math.floor((BOARD[0] - 1) / 2);
/** Free tiles kept on each side of the yard, for the guns and the nozzles. */
const MARGIN = 1;
const LONGEST = BOARD[1] - 2 * MARGIN, WIDEST = AXIS - MARGIN;

/** Half of a ship, drawn from its axis (x = 0) to the outside, from the bow (small y) to the stern. */
class Half {
  readonly tiles = new Set<string>();

  private column(x: number, from: number, to: number) {
    for (let y = from; y <= to; y++) this.tiles.add(key(x, y));
  }

  /** The central body: how far it goes on each side of the axis, row by row. */
  body(top: number, widths: number[]) {
    widths.forEach((width, i) => { for (let x = 0; x <= width; x++) this.tiles.add(key(x, top + i)); });
    return this;
  }

  /** A wing from the axis to `span`. `front` and `back`: how much each edge goes back for each tile outward (negative: forward). Never thinner than 2 tiles. */
  wing(top: number, chord: number, span: number, front: number, back: number, from = 0) {
    for (let x = from; x <= span; x++) {
      const start = top + Math.floor((x - from) * front), end = top + chord - 1 + Math.floor((x - from) * back);
      this.column(x, start, Math.max(end, start + 1));
    }
    return this;
  }

  /** A long pod beside the body, with a pointed bow. With 2 tiles, only its outer side is cut. */
  pod(x: number, width: number, top: number, length: number) {
    const middle = (width - 1) / 2;
    for (let i = 0; i < width; i++) this.column(x + i, top + (width === 2 ? i : Math.ceil(Math.abs(i - middle))), top + length - 1);
    return this;
  }
}

/** Widths that go from one value to another, one tile at a time, each kept for `every` rows. */
function slope(from: number, to: number, every = 1): number[] {
  const step = Math.sign(to - from), widths: number[] = [];
  for (let width = from; width !== to; width += step) for (let i = 0; i < every; i++) widths.push(width);
  return widths;
}
const flat = (width: number, rows: number): number[] => Array<number>(Math.max(0, rows)).fill(width);

interface Shape {
  name: string;
  /** Draws the shape. `s` is its general size, about its length in tiles: it grows until the ship has enough floor. */
  draw: (s: number, random: Random) => Half;
}

/** The silhouettes. Slopes of one tile per row (or every two rows) are joined by the hull in clean lines: draw with them. To add a silhouette, add an entry. */
export const SHAPES: Record<string, Shape> = {
  arrow: {
    name: "Arrow",
    draw(s, r) {
      const nose = r.whole(1, 2), span = Math.round(s * r.between(.42, .55)), notch = r.pick([0, .5, .5]), waist = r.whole(1, 2);
      const body = [...slope(0, waist, nose), ...flat(waist, Math.round(s * .9) - waist * nose)];
      return new Half().body(0, body).wing(Math.round(s * r.between(.2, .3)), Math.round(s * .55), span, 1, notch);
    },
  },
  cruiser: {
    name: "Cruiser",
    draw(s, r) {
      const width = Math.max(1, Math.round(s * r.between(.1, .15))), neck = Math.max(1, width - r.whole(0, 1)), length = Math.min(LONGEST, Math.round(s * 1.15));
      const nose = slope(0, width, r.whole(1, 2)), front = Math.round(length * r.between(.25, .35)), middle = Math.round(length * .2);
      const half = new Half().body(0, [...nose, ...flat(width, front), ...flat(neck, middle), ...flat(width, length - nose.length - front - middle)]);
      const wing = Math.max(3, Math.round(s * r.between(.22, .3)));
      return half.wing(length - wing - r.whole(0, 1) - 1, wing, width + Math.max(2, Math.round(s * r.between(.14, .24))), r.pick([.5, 1]), r.pick([0, .5]));
    },
  },
  hammerhead: {
    name: "Hammerhead",
    draw(s, r) {
      const head = Math.max(2, Math.round(s * r.between(.26, .36))), neck = Math.max(1, Math.round(s * r.between(.09, .14))), stern = Math.max(2, Math.round(s * r.between(.18, .28)));
      const bow = Math.max(0, head - r.whole(1, 2)), deep = Math.max(2, Math.round(s * .14)), back = r.chance(.6) ? Math.min(head, neck + 1) : head;
      return new Half().body(0, [...slope(bow, head), ...flat(head, deep), ...slope(back, neck), ...flat(neck, Math.round(s * r.between(.22, .36))), ...slope(neck, stern), ...flat(stern, Math.max(2, Math.round(s * .26)))]);
    },
  },
  fork: {
    name: "Fork",
    draw(s, r) {
      const gap = Math.max(1, Math.round(s * r.between(.08, .14))), arm = Math.max(2, Math.round(s * r.between(.13, .18))), length = Math.round(s * .95);
      const bridge = Math.round(length * r.between(.25, .4)), waist = Math.max(0, gap - 1);
      const half = new Half().pod(gap + 1, arm, 0, length - r.whole(0, 2)).body(bridge, [...slope(0, gap), ...flat(gap + 1, length - bridge - gap - r.whole(0, 2))]);
      if (r.chance(.6)) half.wing(Math.round(length * .55), Math.max(3, Math.round(length * .3)), gap + arm + Math.max(1, Math.round(s * .15)), 1, 0, gap + arm);
      return waist > 1 && r.chance(.5) ? half.body(bridge - 2, [0, 0]) : half;
    },
  },
  trident: {
    name: "Trident",
    draw(s, r) {
      const width = Math.max(1, Math.round(s * r.between(.07, .1))), pod = s > 13 ? r.whole(2, 3) : 2, far = width + Math.max(2, Math.round(s * r.between(.12, .2))), length = Math.round(s * 1.05);
      const podTop = Math.round(length * r.between(.25, .42)), podLength = Math.round(length * r.between(.5, .6)), strut = Math.max(2, Math.round(length * .2));
      const half = new Half().body(0, [...slope(0, width, 2), ...flat(width, length - width * 2)]).pod(far + 1, pod, podTop, podLength);
      return half.wing(podTop + Math.round(podLength * r.between(.3, .5)), strut, far + 1, r.pick([0, -.5, .5]), r.pick([0, .5]));
    },
  },
  saucer: {
    name: "Saucer",
    draw(s, r) {
      const radius = Math.max(2, Math.round(s * r.between(.29, .35))), flatSide = Math.max(1, Math.round(radius * .7)), tail = Math.max(1, Math.round(radius * r.between(.3, .55)));
      const disk = [...slope(radius - Math.ceil(radius * .6), radius), ...flat(radius, flatSide), ...slope(radius, tail)];
      const half = new Half().body(0, [...disk, ...flat(tail, Math.max(2, Math.round(s * r.between(.12, .3))))]);
      // Two mandibles at the bow, two engine arms at the stern when there is room, or a plain disk.
      const extra = r.whole(0, 2);
      if (extra === 0) return half.pod(2, Math.max(1, Math.round(radius * .3)), -Math.max(1, Math.round(radius * .4)), radius);
      return extra === 1 && radius - tail >= 4 ? half.pod(tail + 2, 2, disk.length - 3, Math.max(4, Math.round(radius * .8))) : half;
    },
  },
  manta: {
    name: "Manta",
    draw(s, r) {
      const span = Math.min(WIDEST, Math.round(s * r.between(.58, .68))), chord = Math.round(s * r.between(.42, .5)), tail = Math.max(1, Math.round(s * .1));
      const half = new Half().wing(2, chord, span, .5, r.pick([0, -.5]));
      half.body(0, [...slope(0, 2), ...flat(2, 2)]).body(chord, flat(tail, r.whole(2, 4)));
      // The tips bend, forward or back.
      return r.chance(.6) ? half.pod(span - 1, 2, 2 + Math.floor(span * .5) - r.whole(0, 2), Math.max(3, Math.round(chord * r.between(.6, .9)))) : half;
    },
  },
  crab: {
    name: "Crab",
    draw(s, r) {
      const span = Math.round(s * r.between(.42, .52)), top = Math.round(s * .3), chord = Math.max(3, Math.round(s * r.between(.36, .44))), claw = Math.max(2, Math.round(s * .14));
      const half = new Half().wing(top, chord, span, -.5, -.5).body(top - 1, [...slope(0, 2), ...flat(2, chord + r.whole(1, 3))]);
      return half.pod(span - claw + 1, claw, top - Math.floor(span * .5) - Math.max(2, Math.round(s * .1)), Math.round(chord * .9));
    },
  },
  falcon: {
    name: "Falcon",
    draw(s, r) {
      const width = Math.max(1, Math.round(s * .1)), length = Math.min(LONGEST, Math.round(s * 1.05)), canard = Math.max(2, Math.round(s * .14)), wing = Math.max(3, Math.round(s * r.between(.28, .36)));
      const half = new Half().body(0, [...slope(0, width, 2), ...flat(width, length - width * 2)]);
      half.wing(Math.round(length * r.between(.18, .26)), canard, width + Math.max(1, Math.round(s * r.between(.1, .16))), 1, .5);
      return half.wing(Math.round(length * r.between(.5, .58)), wing, Math.round(s * r.between(.36, .46)), r.pick([.5, 1]), r.pick([.5, 0]));
    },
  },
};

const SIDES: Position[] = [[0, -1], [1, 0], [0, 1], [-1, 0]];

/** The floor of a ship, in the middle of the yard, with a number of tiles in the range. Nothing when this drawing does not give one. */
export function floorOf(shape: string, [least, most]: [number, number], random: Random): Position[] | undefined {
  const { draw } = SHAPES[shape]!, seed = Math.floor(random.next() * 2 ** 32), wanted = random.whole(least, most);
  // The same drawing, larger and larger.
  for (let s = 6; s <= 34; s += .5) {
    const half = tidy(draw(s, random.again(seed)).tiles), all = whole(half);
    if (all.length < wanted) continue;
    const ys = all.map(([, y]) => y), top = Math.min(...ys), length = Math.max(...ys) - top + 1, width = Math.max(...all.map(([x]) => x));
    if (all.length > most || width > WIDEST || length > LONGEST || !holds(all)) return undefined;
    const down = Math.floor((BOARD[1] - length) / 2) - top;
    return all.map(([x, y]) => [AXIS + x, y + down]);
  }
  return undefined;
}

/** Both sides, from one. */
const whole = (half: Set<string>): Position[] => [...half].flatMap((tile) => {
  const [x, y] = tile.split(",").map(Number) as Position;
  return x ? [[x, y], [-x, y]] as Position[] : [[x, y] as Position];
});

/** Fills the holes, and the slits where nothing fits. */
function tidy(half: Set<string>): Set<string> {
  const has = (x: number, y: number) => half.has(key(Math.abs(x), y));
  for (let again = true; again;) {
    again = false;
    for (const tile of [...half]) {
      const [x, y] = tile.split(",").map(Number) as Position;
      for (const [dx, dy] of SIDES) {
        const a = Math.abs(x + dx), b = y + dy;
        if (has(a, b) || SIDES.filter(([p, q]) => has(a + p, b + q)).length < 3) continue;
        half.add(key(a, b));
        again = true;
      }
    }
  }
  return half;
}

/** True when the tiles hold together, by their sides. */
function holds(tiles: Position[]) {
  const left = new Set(tiles.map((t) => key(...t))), todo = [tiles[0]!];
  while (todo.length) {
    const [x, y] = todo.pop()!;
    if (left.delete(key(x, y))) todo.push(...SIDES.map(([dx, dy]): Position => [x + dx, y + dy]));
  }
  return !left.size;
}
