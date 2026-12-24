import { type Objects, objectOf } from "../objects";
import { around, cellsOf, type Edge, groupsOf, key, type PlacedComponent, type Position, tilesOf, type Upgrade } from "../ship";
import type { Random } from "../random";
import { AXIS } from "./shapes";

/** Rooms smaller than this join the one next to them. */
const SMALLEST = 4;

/** Floor tiles of each machine. */
type Machines = Position[][];
/** The name of the room of each tile. */
type Rooms = Map<string, string>;

const nameOf = (tile: Position) => key(...tile);
/** Columns from the axis. */
const out = ([x]: Position) => Math.abs(x - AXIS);

/**
 * Walls and doors that cut a ship in rooms: decks across the ship, then a middle and two sides in the wide ones.
 * A machine is always in a single room, with a free tile to use it: walls go around it. Doors only open on free tiles, and lead everywhere.
 */
export function roomsOf(tiles: Position[], components: PlacedComponent[], objects: Objects, tier: number, random: Random): Upgrade[] {
  const machines: Machines = components.map((c) => cellsOf(objectOf(objects, c.id), c).filter((cell) => cell.type === "ship").map((cell) => [cell.x, cell.y]));
  const rooms = cutRooms(tiles, machines, random);
  gather(rooms, machines);
  const taken = new Set(machines.flat().map(nameOf)), free = tiles.filter((t) => !taken.has(nameOf(t)));
  tidy(rooms, tiles, machines, taken);
  const borders = bordersOf(rooms, tiles), doors = doorsOf(rooms, borders, free);
  return borders.flat().map((edge): Upgrade => ({ type: doors.has(edge) ? "door" : "wall", tier, ...edge }));
}

/** Decks across the ship, then the sides of the wide ones. */
function cutRooms(tiles: Position[], machines: Machines, random: Random): Rooms {
  /** Where to cut, between two limits: where the fewest machines are in the way. The cut is after the number returned. */
  const cut = (from: number, to: number, place: (tile: Position) => number, among: Machines) => {
    let best = from, least = Infinity;
    for (let i = from; i <= to; i++) {
      const cost = among.filter((cells) => cells.some((c) => place(c) <= i) && cells.some((c) => place(c) > i)).length + random.next() * .5;
      if (cost < least) [best, least] = [i, cost];
    }
    return best;
  };

  const rows = tiles.map(([, y]) => y), bottom = Math.max(...rows), rooms: Rooms = new Map();
  for (let top = Math.min(...rows); top <= bottom;) {
    const end = bottom - top < 6 ? bottom : cut(top + 2, Math.min(top + 4, bottom - 3), ([, y]) => y, machines);
    const isHere = ([, y]: Position) => y >= top && y <= end;
    const deck = tiles.filter(isHere), here = machines.filter((cells) => cells.some(isHere)), width = Math.max(...deck.map(out));
    const cuts: number[] = [];
    for (let from = 1; width - from >= 3; from = cuts.at(-1)! + 3) cuts.push(cut(from, Math.min(from + 2, width - 2), out, here));
    for (const tile of deck) {
      const zone = cuts.filter((c) => out(tile) > c).length;
      rooms.set(nameOf(tile), [top, zone, zone && Math.sign(tile[0] - AXIS)].join());
    }
    top = end + 1;
  }
  return rooms;
}

/** Puts each machine in a single room: where most of it is; closer to the axis when it hesitates. */
function gather(rooms: Rooms, machines: Machines) {
  const zone = (room: string) => Number(room.split(",")[1]);
  for (const cells of machines) {
    const [first] = [...countRooms(rooms, cells)].sort(([a, n], [b, m]) => m - n || zone(a) - zone(b))[0]!;
    move(rooms, cells, first);
  }
}

/** What is cut from its room is another room, unless it is too small. A machine that has no free tile in its room goes to the next one. */
function tidy(rooms: Rooms, tiles: Position[], machines: Machines, taken: ReadonlySet<string>) {
  const roomOf = (tile: Position) => rooms.get(nameOf(tile));
  const beside = (tile: Position) => around(tile).filter((t) => rooms.has(nameOf(t)));
  for (;;) {
    const groups = groupsOf(tiles, (a, b) => roomOf(a) === roomOf(b));
    groups.forEach((group, i) => move(rooms, group, `${roomOf(group[0]!)!.split("#")[0]}#${i}`));
    const small = groups.sort((a, b) => a.length - b.length)[0]!;
    if (small.length < SMALLEST && groups.length > 1) {
      // It joins the room it touches the most.
      const next = small.flatMap(beside).filter((t) => roomOf(t) !== roomOf(small[0]!));
      const [host] = [...countRooms(rooms, next)].sort((a, b) => b[1] - a[1])[0]!;
      move(rooms, small, host);
      continue;
    }
    const reachable = (cells: Position[]) => cells.flatMap(beside).filter((t) => !taken.has(nameOf(t))).map((t) => roomOf(t)!);
    const stuck = machines.find((cells) => !reachable(cells).includes(roomOf(cells[0]!)!));
    if (!stuck) return;
    move(rooms, stuck, reachable(stuck)[0]!);
  }
}

/** How many of these tiles are in each room. */
function countRooms(rooms: Rooms, tiles: Position[]) {
  const count = new Map<string, number>();
  for (const tile of tiles) {
    const room = rooms.get(nameOf(tile))!;
    count.set(room, (count.get(room) ?? 0) + 1);
  }
  return count;
}

function move(rooms: Rooms, tiles: Position[], room: string) {
  for (const tile of tiles) rooms.set(nameOf(tile), room);
}

/** The edges where two rooms meet, for each pair of rooms. */
function bordersOf(rooms: Rooms, tiles: Position[]): Edge[][] {
  const borders = new Map<string, Edge[]>();
  for (const position of tiles) for (const side of ["north", "west"] as const) {
    const edge: Edge = { position, side }, [a, b] = tilesOf(edge).map((t) => rooms.get(nameOf(t)));
    if (!a || !b || a === b) continue;
    const pair = [a, b].sort().join(" ");
    borders.set(pair, [...borders.get(pair) ?? [], edge]);
  }
  return [...borders.values()];
}

/** The edges that open: one between two rooms, or two, the same on both sides of the axis. Then more, until one can walk everywhere. */
function doorsOf(rooms: Rooms, borders: Edge[][], free: Position[]): Set<Edge> {
  // Free tiles that lead to each other, by the first one of each group.
  const leader = new Map(free.map((t) => [nameOf(t), nameOf(t)]));
  const lead = (tile: string): string => leader.get(tile) === tile ? tile : lead(leader.get(tile)!);
  const join = (a: string, b: string) => { leader.set(lead(a), lead(b)); };
  const isFree = (tile: Position) => leader.has(nameOf(tile));
  for (const tile of free) for (const next of around(tile).filter(isFree)) {
    if (rooms.get(nameOf(tile)) === rooms.get(nameOf(next))) join(nameOf(tile), nameOf(next));
  }

  const doors = new Set<Edge>(), rest: Edge[] = [];
  const ends = (edge: Edge) => tilesOf(edge).map(nameOf) as [string, string];
  const open = (edge: Edge) => {
    doors.add(edge);
    join(...ends(edge));
  };
  for (const edges of borders) {
    // Close to the axis, or in the middle of a side.
    const middle = edges.reduce((sum, e) => sum + e.position[1], 0) / edges.length, cost = (e: Edge) => off(e) + Math.abs(e.position[1] - middle);
    const possible = edges.filter((e) => tilesOf(e).every(isFree)).sort((a, b) => cost(a) - cost(b)), [door] = possible;
    if (!door) continue;
    const isTwin = (e: Edge) => e.side === door.side && e.position[1] === door.position[1] && off(e) === off(door);
    for (const e of possible) if (isTwin(e)) open(e);
      else rest.push(e);
  }
  // A room can be cut in two by its machines.
  for (const e of rest) {
    const [a, b] = ends(e);
    if (lead(a) !== lead(b)) open(e);
  }
  return doors;
}

/** From the axis to the middle of an edge. */
const off = ({ position: [x], side }: Edge) => Math.abs(x - AXIS - (side === "west" ? .5 : 0));
