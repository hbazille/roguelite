/** Content of public/objects/catalog.json. See docs/tiles.md, section 7. */
export interface CatalogFile {
  families: Record<string, { name: string; color: string }>;
  objects: GameObject[];
}

/** Every object, by id. */
export type Objects = ReadonlyMap<string, GameObject>;

export const byId = (objects: GameObject[]): Objects => new Map(objects.map((o) => [o.id, o]));

export function objectOf(objects: Objects, id: string): GameObject {
  const object = objects.get(id);
  if (!object) throw new Error(`Unknown object: ${id}`);
  return object;
}

export interface GameObject {
  id: string;
  image: string;
  name: string;
  family: string;
  /** Folder of the object: `weapon_laser`, or `shared` for the hull, walls, shots... */
  component: string;
  /** `v1`, `v2`... or the name of a shared object: `door`. */
  geometry: string;
  tier?: number;
  /** Width and height in tiles. Shared objects have no size and no tiles. */
  size?: [number, number];
  tiles?: { x: number; y: number; type: "ship" | "space" }[];
  trigger?: string;
  /** Charges or items of a full machine. */
  levels?: number;
  parts?: Part[];
  /** To lay over a tile. */
  overlay?: string;
}

export interface Part {
  kind: string;
  image: string;
  size: [number, number];
  /** `always`, `level`, or the trigger during which it is there. */
  visible: string;
  animation?: Animation;
  at: Place[];
}

export interface Place {
  /** Center, in pixels from the top left corner of the image of the object. */
  x: number;
  y: number;
  /** In degrees, clockwise. */
  rotation: number;
  phase?: number;
  level?: number;
}

export type Animation = { trigger: string; period: number } & (
  | { type: "spin" }
  | { type: "sway"; angle: number }
  | { type: "pulse" | "chase"; opacity: [number, number] }
  | { type: "blink" }
  | { type: "flicker"; scale: [number, number] }
  | { type: "rise" | "slide" | "kick"; distance: number }
  | { type: "frames"; count: number });
