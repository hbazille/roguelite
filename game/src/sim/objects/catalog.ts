/** Content of public/objects/catalog.json: the images. art/build.py writes it, art/publish.py sends it to the game.
 *  Rules are apart, in data/components.json, so that balancing never needs the images to be made again.
 *  One line per object holds everything about its images: never a second file for the animations. */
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
  /** Width and height in tiles, before rotation. Shared objects have no size and no tiles. */
  size?: [number, number];
  /** `ship` needs a floor tile, `space` needs empty space. */
  tiles?: { x: number; y: number; type: "ship" | "space" }[];
  /** What it does at one moment: `shoot`, `launch`, `scan`, `hack`, `extinguish`. `powered` when it only runs. */
  trigger?: string;
  /** Charges or items of a full machine. */
  levels?: number;
  parts?: Part[];
  /** Where the one who works on it sits, in tiles with decimals from the top left corner, and the turn from there: without it, they look up. */
  seat?: Pick<Place, "x" | "y" | "rotation">;
  /** To lay over a tile: `fire`, `breached`, `ionized`. */
  overlay?: string;
}

/** From copper to obsidian. */
export const TIERS = [1, 2, 3, 4];

/** The id of an object that exists in several tiers: `weapon_laser_v2` or `wall`, then its tier. */
export const idOf = (name: string, tier: number) => `${name}_t${tier}`;

/** Hull, walls, doors, shots...: not a component to place on a ship. */
export const isShared = (object: GameObject) => object.component === "shared";

/** Its levels are stored items, not charges. */
export const isStorage = (object: GameObject) => object.component === "nerve_storage";
export const isBridge = (object: GameObject) => object.component === "nerve_bridge";
/** The heart of a ship: it has one, nobody works on it, and the ship is lost with it. */
export const isReactor = (object: GameObject) => object.component === "power_reactor";
export const isInfirmary = (object: GameObject) => object.component === "life_infirmary";
export const isExtinguisher = (object: GameObject) => object.component === "life_extinguisher";
export const isShield = (object: GameObject) => object.component === "shield_generator";

export interface Part {
  kind: string;
  image: string;
  size: [number, number];
  /** `always`, `powered` (while the machine runs), the trigger during which it is there,
   *  or `level`: once the charges or items reach the `level` of the place. */
  visible: string;
  /** Without it, the part never moves. */
  animation?: Animation;
  /** One per copy. Parts are drawn above the object, in the order of the list. */
  at: Place[];
}

export interface Place {
  /** Center, in pixels from the top left corner of the image of the object, before it is turned. */
  x: number;
  y: number;
  /** In degrees, clockwise. */
  rotation: number;
  /** 0 to 1: shifts this copy in the loop. */
  phase?: number;
  level?: number;
}

/** Loops every `period` seconds, once its `trigger` is on: `always` (endless), `powered` (while the machine runs) or the trigger of the machine.
 *  Each type is computed in motion.ts. */
export type Animation = { trigger: string; period: number } & (
  | { type: "spin" }
  | { type: "sway"; angle: number }
  | { type: "pulse" | "chase"; opacity: [number, number] }
  | { type: "blink" }
  | { type: "flicker"; scale: [number, number] }
  | { type: "rise" | "slide" | "kick"; distance: number }
  | { type: "frames"; count: number });
