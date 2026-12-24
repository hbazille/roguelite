/** The grid of tiles: places, sides, directions, and what holds together. Knows nothing about what is built on it. */

/** In tiles. */
export type Position = [x: number, y: number];
/** In degrees, clockwise. */
export type Rotation = 0 | 90 | 180 | 270;

/** A point between the tiles: a position with decimals. */
export interface Point { x: number; y: number }

/** The tile where a point is. */
export const tileUnder = ({ x, y }: Point): Position => [Math.floor(x), Math.floor(y)];

/** The index is the number of quarter turns, clockwise, here and in DIRECTIONS. */
export const SIDES = ["north", "east", "south", "west"] as const;
export type Side = typeof SIDES[number];
export const DIRECTIONS: readonly Readonly<Position>[] = [[0, -1], [1, 0], [0, 1], [-1, 0]];

/** A side of a tile. The same side has two names: north of a tile is south of the one above. */
export interface Edge {
  position: Position;
  side: Side;
}

/** Name of a tile in a Set or a Map. */
export const key = (x: number, y: number) => `${x},${y}`;
/** The tile of a name. */
export const positionOf = (name: string) => name.split(",").map(Number) as Position;

/** The four tiles beside a tile, in the order of SIDES. */
export const around = ([x, y]: Position) => DIRECTIONS.map(([dx, dy]): Position => [x + dx, y + dy]);

/** A direction, once turned. */
export function turnedBy([x, y]: Position, rotation: Rotation): Position {
  return { 0: [x, y], 90: [-y, x], 180: [-x, -y], 270: [y, -x] }[rotation] as Position;
}

/** The two tiles of an edge. The first one is above, or on the left. */
export function tilesOf({ position: [x, y], side }: Edge): [Position, Position] {
  switch (side) {
    case "north": return [[x, y - 1], [x, y]];
    case "south": return [[x, y], [x, y + 1]];
    case "west": return [[x - 1, y], [x, y]];
    case "east": return [[x, y], [x + 1, y]];
  }
}

/** Name of an edge, the same for its two sides. */
export const edgeKey = (edge: Edge) => tilesOf(edge).map((t) => key(...t)).join("|");

/** The side of a tile closest to a point; with `line`, on the same line as this edge. Always named north or west. */
export function edgeAt({ x, y }: Point, line?: Edge): Edge {
  const row = Math.round(y), column = Math.round(x);
  const flat = line ? line.side === "north" : Math.abs(y - row) < Math.abs(x - column);
  return flat ? { position: [Math.floor(x), line ? line.position[1] : row], side: "north" }
    : { position: [line ? line.position[0] : column, Math.floor(y)], side: "west" };
}

/** How close to a side a point must be to mean its wall or its door, in tiles. */
const NEAR = .16;

/** The side that a point means, when it is close enough. */
export function edgeNear(point: Point): Edge | undefined {
  const edge = edgeAt(point), { position: [x, y], side } = edge;
  return (side === "north" ? Math.abs(point.y - y) : Math.abs(point.x - x)) < NEAR ? edge : undefined;
}

/** Tiles that hold together by their sides, group by group. `joined` can refuse the way from a tile to the next one: a wall, another room... */
export function groupsOf(tiles: Position[], joined?: (from: Position, to: Position, side: Side) => boolean): Position[][] {
  const left = new Set(tiles.map((t) => key(...t))), groups: Position[][] = [];
  for (const start of tiles) {
    const group: Position[] = [], todo = [start];
    while (todo.length) {
      const tile = todo.pop()!;
      if (!left.delete(key(...tile))) continue;
      group.push(tile);
      around(tile).forEach((next, i) => {
        if (left.has(key(...next)) && (!joined || joined(tile, next, SIDES[i]!))) todo.push(next);
      });
    }
    if (group.length) groups.push(group);
  }
  return groups;
}

/** The first of the largest groups. */
export const largestOf = (groups: Position[][]) => groups.reduce((a, b) => b.length > a.length ? b : a, []);
