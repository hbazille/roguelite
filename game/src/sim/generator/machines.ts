import generation from "../../data/generation.json";
import { type GameObject, isBridge, type Objects } from "../objects";
import { around, cellsOf, groupsOf, isOnBoard, key, type PlacedComponent, type Position, type Rotation, sizeOf, turnedBy } from "../ship";
import type { Random } from "../random";
import { AXIS } from "./shapes";

/** Where a machine likes to be: `at` from the bow (0) to the stern (1), `out` from the axis (0) to the sides (1).
 *  `most`: how many of them, for each size of ship. One when missing. */
export interface Taste { at: number; out: number; most?: number[] }
export const MACHINES: Record<string, Taste> = generation.machines;

/** One way to place a machine: several versions can have the same shape. */
interface Form {
  versions: GameObject[];
  rotation: Rotation;
  size: [width: number, height: number];
  floor: Position[];
  space: Position[];
  /** Where the gun or the nozzles point. */
  aim: Position;
  /** The same form, seen in a mirror. */
  mirror?: Form;
}

/** On the axis, on both sides at once, or on one side only. The number is how much it is liked. */
export type Ways = Partial<Record<"axis" | "pair" | "side", number>>;

/** Places the machines of one ship, always where the building rules allow it, and where the crew can still go everywhere. */
export class Machines {
  readonly placed: PlacedComponent[] = [];
  /** Floor tiles that hold a machine. */
  used = 0;
  private readonly floor: Set<string>;
  /** Tiles with a machine, those in space included. */
  private readonly taken = new Set<string>();
  /** Tiles in space that must stay free: in front of a gun, behind a nozzle. */
  private readonly clear = new Set<string>();
  /** Floor tiles of each machine. */
  private readonly machines: Position[][] = [];
  private readonly top: number;
  private readonly length: number;
  private readonly reach: number;

  constructor(private readonly tiles: Position[], private readonly objects: Objects, private readonly random: Random) {
    const ys = tiles.map(([, y]) => y);
    this.floor = new Set(tiles.map((t) => key(...t)));
    this.top = Math.min(...ys);
    this.length = Math.max(1, Math.max(...ys) - this.top);
    this.reach = Math.max(1, ...tiles.map(([x]) => x - AXIS));
  }

  /** Place a machine in the best of the allowed ways, in a lower tier when there is no room. Returns what was added. */
  add(component: string, tier: number, ways: Ways): PlacedComponent[] {
    for (let t = tier; t > 0; t--) {
      const found = this.best(component, t, ways);
      if (!found) continue;
      const { form, x, y, pair } = found, first = this.random.pick(form.versions), added = [this.put(form, first, x, y)];
      if (!pair) return added;
      // The same version on both sides, when it has this shape too.
      const { versions } = form.mirror!, twin = versions.find((v) => v.geometry === first.geometry) ?? this.random.pick(versions);
      return [...added, this.put(form.mirror!, twin, flip(x, form), y)];
    }
    return [];
  }

  private put(form: Form, object: GameObject, x: number, y: number): PlacedComponent {
    for (const [a, b] of [...form.floor, ...form.space]) this.taken.add(key(x + a, y + b));
    for (const [a, b] of form.space) this.clear.add(key(x + a + form.aim[0], y + b + form.aim[1]));
    this.machines.push(standing(form, x, y));
    this.used += form.floor.length;
    const component = { id: object.id, position: [x, y] as Position, rotation: form.rotation };
    this.placed.push(component);
    return component;
  }

  private best(component: string, tier: number, ways: Ways) {
    let best: { form: Form; x: number; y: number; pair: boolean } | undefined, most = -Infinity;
    const taste = MACHINES[component]!;
    for (const form of formsOf(this.objects, component, tier)) for (const [tx, ty] of this.tiles) {
      // Its first floor tile goes on each tile of the ship.
      const [a, b] = form.floor[0]!, x = tx - a, y = ty - b;
      if (!this.fits(form, x, y)) continue;
      /** The tile on the other side of the axis is in the form too. */
      const isMirrored = (cells: Position[]) => ([p, q]: Position) => cells.some(([m, n]) => n === q && x + m === 2 * AXIS - x - p);
      const mirrored = form.floor.filter(isMirrored(form.floor)).length;
      const way = mirrored === form.floor.length && form.space.every(isMirrored(form.space)) ? "axis"
        : ways.pair !== undefined && !mirrored && form.mirror && this.fits(form.mirror, flip(x, form), y) ? "pair" : "side";
      if (ways[way] === undefined) continue;
      const score = ways[way] + this.score(form, x, y, taste, way === "side");
      if (score <= most) continue;
      // The longest check goes last.
      const pair = way === "pair", added = [standing(form, x, y), ...(pair ? [standing(form.mirror!, flip(x, form), y)] : [])];
      if (this.leavesPaths(added)) [best, most] = [{ form, x, y, pair }, score];
    }
    return best;
  }

  private fits(form: Form, x: number, y: number) {
    const { floor, taken, clear } = this, [dx, dy] = form.aim;
    if (!form.floor.every(([a, b]) => floor.has(key(x + a, y + b)) && !taken.has(key(x + a, y + b)))) return false;
    return form.space.every(([a, b]) => {
      let px = x + a, py = y + b;
      const tile = key(px, py);
      if (!isOnBoard([px, py]) || floor.has(tile) || taken.has(tile) || clear.has(tile)) return false;
      // Guns on the sides look outside.
      if (dx && dx !== Math.sign(px - AXIS)) return false;
      // Nothing of the ship in the line of fire, nor in the flames.
      for (px += dx, py += dy; isOnBoard([px, py]); px += dx, py += dy) if (floor.has(key(px, py)) || taken.has(key(px, py))) return false;
      return true;
    });
  }

  /** With these machines too, the free tiles hold together, and each machine is beside one of them: the crew is never stuck. */
  private leavesPaths(added: Position[][]) {
    const blocked = new Set(added.flat().map((t) => key(...t)));
    const free = this.tiles.filter((t) => !this.taken.has(key(...t)) && !blocked.has(key(...t))), names = new Set(free.map((t) => key(...t)));
    const isUsable = (cells: Position[]) => cells.some((c) => around(c).some((t) => names.has(key(...t))));
    return [...this.machines, ...added].every(isUsable) && groupsOf(free).length === 1;
  }

  private score(form: Form, x: number, y: number, { at, out }: Taste, lonely: boolean) {
    const { floor: cells } = form, count = cells.length;
    const row = cells.reduce((sum, [, b]) => sum + y + b - this.top, 0) / count / this.length;
    const side = cells.reduce((sum, [a]) => sum + Math.abs(x + a - AXIS), 0) / count / this.reach;
    const turned = { 0: 0, 90: .25, 180: .6, 270: .25 }[form.rotation];
    let score = -3 * Math.abs(row - at) - 1.5 * Math.abs(side - out) - turned + this.random.next() * .5;
    // Alone on its side: better in front of another machine, to keep the balance.
    if (lonely) for (const [a, b] of cells) score += this.taken.has(key(2 * AXIS - x - a, y + b)) ? .8 / count : -.4 / count;
    return score;
  }
}

/** Floor tiles of a form, once placed. */
const standing = (form: Form, x: number, y: number) => form.floor.map(([a, b]): Position => [x + a, y + b]);
/** Left column of the mirrored form. */
const flip = (x: number, form: Form) => 2 * AXIS - x - form.size[0] + 1;

const known = new WeakMap<Objects, Map<string, Form[]>>();

/** Every way to place a component of a tier, each shape once. */
function formsOf(objects: Objects, component: string, tier: number): Form[] {
  if (!known.has(objects)) known.set(objects, new Map());
  const cache = known.get(objects)!, name = `${component} ${tier}`;
  if (!cache.has(name)) cache.set(name, prepare([...objects.values()].filter((o) => o.component === component && o.tier === tier)));
  return cache.get(name)!;
}

function prepare(versions: GameObject[]): Form[] {
  const forms = new Map<string, Form>();
  const nameOf = (floor: Position[], space: Position[], aim: Position) =>
    [floor, space, [aim]].map((cells) => cells.map((c) => key(...c)).sort().join(" ")).join("/");
  for (const object of versions) for (const rotation of rotationsOf(object)) {
    const cells = cellsOf(object, { id: object.id, position: [0, 0], rotation });
    const tilesIn = (type: "ship" | "space") => cells.filter((c) => c.type === type).map((c): Position => [c.x, c.y]);
    const floor = tilesIn("ship"), space = tilesIn("space");
    const ahead: Position = object.family === "weapon" ? [0, -1] : object.family === "thruster" ? [0, 1] : [0, 0];
    const aim = turnedBy(ahead, rotation).map((v) => v || 0) as Position; // no -0
    const form = forms.get(nameOf(floor, space, aim));
    // A machine is shown upright when it can be.
    if (form && form.rotation === rotation) form.versions.push(object);
    else if (!form) forms.set(nameOf(floor, space, aim), { versions: [object], rotation, size: sizeOf(object, rotation), floor, space, aim });
  }
  for (const form of forms.values()) {
    const turned = (cells: Position[]) => cells.map(([x, y]): Position => [form.size[0] - 1 - x, y]);
    form.mirror = forms.get(nameOf(turned(form.floor), turned(form.space), [-form.aim[0] || 0, form.aim[1]]));
  }
  return [...forms.values()];
}

/** Engines face the stern. No gun looks back, and the pilot looks ahead. */
function rotationsOf(object: GameObject): Rotation[] {
  if (object.family === "thruster" || isBridge(object)) return [0];
  return object.family === "weapon" ? [0, 90, 270] : [0, 90, 270, 180];
}
