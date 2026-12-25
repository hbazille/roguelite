import { idOf, type Objects, objectOf } from "../objects";
import { around, DIRECTIONS, edgeKey, key, type Position, SIDES, tilesOf, turnedBy } from "./grid";
import { cellsOf, type Ship } from "./ship";

/** One image of the plain hull. `x`, `y` is its center, in tiles. The top of the image faces space before the turn. */
export interface HullPiece {
  id: string;
  x: number;
  y: number;
  /** Quarter turns, clockwise. */
  turn: number;
  /** Mirrored, left and right. */
  flip?: boolean;
}

/** Indexes of DIRECTIONS. */
const [NORTH, EAST, SOUTH, WEST] = [0, 1, 2, 3];
const FLANK = ["hull_flank", "hull_window", "hull_flank", "hull_vent"];
/** What a straight side looks like, in turn along the ship. The front, the flanks and the stern do not look the same: the ship has a direction. */
const LOOKS = [["hull_front", "hull_window"], FLANK, ["hull_back"], FLANK];
const modulo = (a: number, b: number) => ((a % b) + b) % b;

/**
 * The hull around a ship, from bottom to top, in the color of its tier. There is none in front of the nozzles of an engine, and a trench for each gun
 * and each door.
 * `holes`: where tiles were lost. The sides that face them are bare.
 */
export function hullOf(ship: Ship, objects: Objects, holes: Position[] = []): HullPiece[] {
  const outside = new Map(holes.map((t) => [key(...t), "hole"])), guns = new Map<string, number>();
  for (const component of ship.components) {
    const object = objectOf(objects, component.id);
    for (const { x, y, type } of cellsOf(object, component)) if (type === "space") outside.set(key(x, y), object.family);
  }
  // Where each gun points, and nothing sticks out right in front of it.
  for (const component of ship.components) {
    const object = objectOf(objects, component.id), [dx, dy] = turnedBy([0, -1], component.rotation);
    if (object.family === "weapon") for (const { x, y, type } of cellsOf(object, component)) {
      if (type !== "space") continue;
      guns.set(key(x, y), component.rotation / 90);
      if (!outside.has(key(x + dx, y + dy))) outside.set(key(x + dx, y + dy), "aim");
    }
  }
  const floor = new Set(ship.tiles.map((t) => key(...t.position))), doors = ship.upgrades.filter((u) => u.type === "door");
  for (const tile of doors.flatMap(tilesOf)) if (!floor.has(key(...tile)) && !outside.has(key(...tile))) outside.set(key(...tile), "aim");
  const pieces = hullAround(ship.tiles.map((t) => t.position), outside, guns, new Set(doors.map(edgeKey)));
  return pieces.map((piece) => ({ ...piece, id: idOf(piece.id, ship.hull) }));
}

/**
 * Each piece only depends on the tiles next to it: a new tile changes nothing further away. The hull takes no tile, and gives way to what is built.
 * `outside`: family of the component on each used tile in space, `hole` for a lost tile, or `aim` for a tile to leave open, in front of a gun
 * or a door.
 * `guns`: where the gun points on its tile in space, in quarter turns. `doors`: the sides with a door.
 */
export function hullAround(
  tiles: Position[], outside: ReadonlyMap<string, string>, guns: ReadonlyMap<string, number> = new Map(), doors: ReadonlySet<string> = new Set(),
): HullPiece[] {
  const floor = new Set(tiles.map((t) => key(...t)));
  const sides: HullPiece[] = [], hollows: HullPiece[] = [], corners: HullPiece[] = [], tops: HullPiece[] = [];
  const isFloor = (x: number, y: number) => floor.has(key(x, y)), used = (x: number, y: number) => outside.get(key(x, y));
  const opens = (x: number, y: number) => ["thruster", "hole"].includes(used(x, y) ?? ""); // nothing behind a nozzle
  const free = (...spots: Position[]) => spots.every(([x, y]) => !isFloor(x, y) && !used(x, y));
  const sorted = [...tiles].sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  // A tile in space between two parts of the ship is filled: a slope in the hollow of a step, a plate in a gap.
  const filled = new Set<string>();
  for (const tile of sorted) for (const [x, y] of around(tile)) {
    if (isFloor(x, y) || filled.has(key(x, y)) || opens(x, y) || used(x, y) === "aim") continue;
    const beside = around([x, y]).map((t) => isFloor(...t)), count = beside.filter(Boolean).length;
    if (count < 2 || count === 2 && beside[NORTH] === beside[SOUTH]) continue;
    filled.add(key(x, y));
    // The slope is drawn with the ship on its left and below, the plate with its opening above.
    const turn = modulo(count === 2 ? beside.findIndex((there, i) => there && beside[modulo(i + 1, 4)]) - SOUTH : beside.indexOf(false), 4);
    const id = count === 2 ? "hull_slope" : "hull_notch", gun = guns.get(key(x, y)), middle = { x: x + .5, y: y + .5 };
    // With a gun, the plate has a trench. It is drawn with the gun pointing up and the ship on its left: mirrored when the ship is on its right.
    if (gun === undefined) hollows.push({ id, ...middle, turn });
    else hollows.push({ id: `${id}_port`, ...middle, turn: gun, ...(count === 2 && gun !== turn && { flip: true }) });
  }

  // A front of a single tile is a prow, with its two corners.
  const isNose = ([x, y]: Position) => free([x, y - 1], [x - 1, y - 1], [x + 1, y - 1]) && !isFloor(x, y - 2)
    && [x - 1, x + 1].every((a) => !isFloor(a, y) && !opens(a, y));

  // At each corner of a tile, the sides that start there: those with a hull, and those left open behind a nozzle.
  interface Corner { x: number; y: number; turns: number[] }
  const ends = new Map<string, Corner>(), posts = new Map<string, Corner>();

  for (const [x, y] of sorted) DIRECTIONS.forEach(([dx, dy], turn) => {
    if (isFloor(x + dx, y + dy)) return;
    const neighbor = used(x + dx, y + dy), open = opens(x + dx, y + dy), nose = turn === NORTH && isNose([x, y]);
    const side = { x: x + .5 + dx / 2, y: y + .5 + dy / 2, turn }, looks = LOOKS[turn]!;
    if (nose) tops.push({ id: "hull_nose", ...side });
    else if (!filled.has(key(x + dx, y + dy))) {
      const plain = looks[modulo(turn % 2 ? y : x, looks.length)]!;
      const isCut = neighbor === "weapon" || !open && doors.has(edgeKey({ position: [x, y], side: SIDES[turn]! }));
      sides.push({ id: isCut ? "hull_port" : open ? "hull_lip" : neighbor ? "hull" : plain, ...side });
    }
    for (const end of [-1, 1]) {
      const cx = x + (1 + dx - end * dy) / 2, cy = y + (1 + dy + end * dx) / 2, group = open ? posts : ends;
      const corner = group.get(key(cx, cy)) ?? { x: cx, y: cy, turns: [] };
      corner.turns.push(turn);
      group.set(key(cx, cy), corner);
    }
  });

  for (const { x, y, turns } of posts.values()) if (new Set(turns).size > 1) tops.push({ id: "hull_post", x, y, turn: 0 });
  for (const { x, y, turns } of ends.values()) {
    // The four tiles around the corner, from the bottom left, clockwise.
    const four = [isFloor(x - 1, y), isFloor(x - 1, y - 1), isFloor(x, y - 1), isFloor(x, y)], turn = four.indexOf(true);
    if (four.filter(Boolean).length === 1) {
      const tile: Position = [turn < 2 ? x - 1 : x, turn === 1 || turn === 2 ? y - 1 : y];
      if (turn === 0 && isNose(tile) || turn === 3 && isNose(tile)) continue;
      const out = turn === 1 ? 1 : -1; // toward the outside, for a rear corner
      const rear = (turn === 1 || turn === 2) && turns.includes(out > 0 ? EAST : WEST);
      if (rear && isTail(tile, out)) tops.push({ id: "hull_fin", x, y, turn: 0, ...(out < 0 && { flip: true }) });
      else corners.push(turns.length === 1 ? { id: "hull_end", x, y, turn: turns[0]! } : { id: "hull_corner", x, y, turn });
    } else if (turns.length === 1) corners.push({ id: "hull_end", x, y, turn: turns[0]! });
  }

  /** A rear corner with room for a fin, which is not a step of a staircase. */
  function isTail([x, y]: Position, out: number) {
    const behind = used(x, y + 1);
    return free([x + out, y], [x + out, y + 1]) && (!behind || behind === "thruster")
      && ![[out, -1], [-out, 1], [2 * out, 0], [2 * out, 1], [0, 2], [out, 2]].some(([a, b]) => isFloor(x + a!, y + b!));
  }
  return [...sides, ...hollows, ...corners, ...tops];
}
