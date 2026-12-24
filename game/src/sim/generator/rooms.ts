import { type Objects, objectOf } from "../objects";
import { cellsOf, type Edge, key, type PlacedComponent, type Position, tilesOf, type Upgrade } from "../ship";
import type { Random } from "./random";
import { AXIS } from "./shapes";

/** Rooms smaller than this join the one next to them. */
const SMALLEST = 4;

/**
 * Walls and doors that cut a ship in rooms: decks across the ship, then a middle and two sides in the wide ones.
 * A machine is always in a single room, with a free tile to use it: walls go around it. Doors only open on free tiles, and lead everywhere.
 */
export function roomsOf(tiles: Position[], components: PlacedComponent[], objects: Objects, tier: number, random: Random): Upgrade[] {
  const machines = components.map((c) => cellsOf(objectOf(objects, c.id), c).filter((cell) => cell.type === "ship").map((cell): Position => [cell.x, cell.y]));
  const machineAt = new Map(machines.flatMap((cells, i) => cells.map((c) => [key(...c), i] as const)));
  /** Where to cut, between two limits: where the fewest machines are in the way. The cut is after the number returned. */
  const cut = (from: number, to: number, place: (tile: Position) => number, among = machines) => {
    let best = from, least = Infinity;
    for (let i = from; i <= to; i++) {
      const cost = among.filter((cells) => cells.some((c) => place(c) <= i) && cells.some((c) => place(c) > i)).length + random.next() * .5;
      if (cost < least) [best, least] = [i, cost];
    }
    return best;
  };

  // Decks.
  const out = ([x]: Position) => Math.abs(x - AXIS), bottom = Math.max(...tiles.map(([, y]) => y)), room = new Map<string, string>();
  for (let top = Math.min(...tiles.map(([, y]) => y)); top <= bottom;) {
    const end = bottom - top < 6 ? bottom : cut(top + 2, Math.min(top + 4, bottom - 3), ([, y]) => y);
    const deck = tiles.filter(([, y]) => y >= top && y <= end), here = machines.filter((cells) => cells.some(([, y]) => y >= top && y <= end)), width = Math.max(...deck.map(out));
    // Then the sides.
    const cuts: number[] = [];
    for (let from = 1; width - from >= 3; from = cuts.at(-1)! + 3) cuts.push(cut(from, Math.min(from + 2, width - 2), out, here));
    for (const tile of deck) {
      const zone = cuts.filter((c) => out(tile) > c).length;
      room.set(key(...tile), [top, zone, zone && Math.sign(tile[0] - AXIS)].join());
    }
    top = end + 1;
  }

  // A machine goes where most of it is; closer to the axis when it hesitates.
  for (const cells of machines) {
    const count = new Map<string, number>();
    for (const c of cells) count.set(room.get(key(...c))!, (count.get(room.get(key(...c))!) ?? 0) + 1);
    const [first] = [...count].sort(([a, n], [b, m]) => m - n || Number(a.split(",")[1]) - Number(b.split(",")[1]))[0]!;
    for (const c of cells) room.set(key(...c), first);
  }

  // What is cut from its room is another room, unless it is too small. A machine that has no free tile in its room goes to the next one.
  const around = ([x, y]: Position): Position[] => ([[x, y - 1], [x + 1, y], [x, y + 1], [x - 1, y]] as Position[]).filter((t) => room.has(key(...t)));
  for (;;) {
    const groups: Position[][] = [], seen = new Set<string>();
    for (const tile of tiles) {
      if (seen.has(key(...tile))) continue;
      const group: Position[] = [], todo = [tile], name = room.get(key(...tile));
      while (todo.length) {
        const next = todo.pop()!;
        if (seen.has(key(...next)) || room.get(key(...next)) !== name) continue;
        seen.add(key(...next));
        group.push(next);
        todo.push(...around(next));
      }
      groups.push(group);
    }
    groups.forEach((group, i) => group.forEach((t) => room.set(key(...t), `${room.get(key(...t))!.split("#")[0]}#${i}`)));
    const small = groups.sort((a, b) => a.length - b.length)[0]!;
    if (small.length >= SMALLEST || groups.length === 1) {
      const free = (cells: Position[]) => cells.flatMap(around).filter((t) => !machineAt.has(key(...t))).map((t) => room.get(key(...t))!);
      const stuck = machines.find((cells) => !free(cells).includes(room.get(key(...cells[0]!))!));
      if (!stuck) break;
      const [host] = free(stuck);
      for (const t of stuck) room.set(key(...t), host!);
      continue;
    }
    const own = room.get(key(...small[0]!)), sides = new Map<string, number>();
    for (const t of small) for (const n of around(t)) if (room.get(key(...n)) !== own) sides.set(room.get(key(...n))!, (sides.get(room.get(key(...n))!) ?? 0) + 1);
    const [host] = [...sides].sort((a, b) => b[1] - a[1])[0]!;
    for (const t of small) room.set(key(...t), host);
  }

  // Walls where two rooms meet.
  const borders = new Map<string, Edge[]>();
  for (const position of tiles) for (const side of ["north", "west"] as const) {
    const edge: Edge = { position, side }, [a, b] = tilesOf(edge).map((t) => room.get(key(...t)));
    if (!a || !b || a === b) continue;
    const name = [a, b].sort().join(" ");
    borders.set(name, [...borders.get(name) ?? [], edge]);
  }
  // Free tiles that lead to each other, by the first one of each group.
  const leader = new Map(tiles.filter((t) => !machineAt.has(key(...t))).map((t) => [key(...t), key(...t)]));
  const lead = (tile: string): string => leader.get(tile) === tile ? tile : lead(leader.get(tile)!);
  const join = (a: string, b: string) => { leader.set(lead(a), lead(b)); };
  for (const t of tiles) for (const n of around(t)) if (leader.has(key(...t)) && leader.has(key(...n)) && room.get(key(...t)) === room.get(key(...n))) join(key(...t), key(...n));

  const doors = new Set<Edge>(), rest: Edge[] = [];
  const open = (edge: Edge) => {
    const [a, b] = tilesOf(edge).map((t) => key(...t)) as [string, string];
    doors.add(edge);
    join(a, b);
  };
  for (const edges of borders.values()) {
    // Close to the axis, or in the middle of a side.
    const middle = edges.reduce((sum, e) => sum + e.position[1], 0) / edges.length, cost = (e: Edge) => off(e) + Math.abs(e.position[1] - middle);
    const possible = edges.filter((e) => tilesOf(e).every((t) => leader.has(key(...t)))).sort((a, b) => cost(a) - cost(b)), [door] = possible;
    if (!door) continue;
    // The same on both sides of the axis.
    for (const e of possible) if (e.side === door.side && e.position[1] === door.position[1] && off(e) === off(door)) open(e);
      else rest.push(e);
  }
  // A room can be cut in two by its machines: more doors, until one can walk everywhere.
  for (const e of rest) {
    const [a, b] = tilesOf(e).map((t) => key(...t)) as [string, string];
    if (lead(a) !== lead(b)) open(e);
  }
  return [...borders.values()].flat().map((e): Upgrade => ({ type: doors.has(e) ? "door" : "wall", tier, ...e }));
}

/** From the axis to the middle of an edge. */
const off = ({ position: [x], side }: Edge) => Math.abs(x - AXIS - (side === "west" ? .5 : 0));
