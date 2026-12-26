import type { GameObject, Objects } from "../objects";
import type { PlacedComponent, Position, Ship, Shot, Side, Spec, Upgrade } from "../ship";

/**
 * A ship that lives: it flies, fights and breaks. What never changes comes from its plan (`ship`) and from the rules (`spec`).
 * What changes is only in `state`, at each level, as plain data.
 */
export interface LiveShip {
  readonly ship: Ship;
  readonly objects: Objects;
  /** By key(x, y). */
  readonly tiles: ReadonlyMap<string, Tile>;
  /** In the order of the plan: the index of a machine is its name in the orders. */
  readonly machines: readonly Machine[];
  /** The machine of each tile in the plan, by key(x, y). To know what is there now: machineAt(). */
  readonly machineOn: ReadonlyMap<string, Machine>;
  /** Its walls and doors, by edgeKey(). */
  readonly barriers: ReadonlyMap<string, Barrier>;
  readonly crew: readonly Member[];
  readonly state: {
    seconds: number;
    /** Where chance is, see Random: the same seed and the same orders give the same battle. */
    seed: number;
    /** What takes no slot, by item: money, scrap. Never lost with a storage. */
    purse: Record<string, number>;
    /** Machines switched on, by index. The first ones get their energy first. */
    queue: number[];
    /** One entry per level of shield turned off: the seconds before it comes back. */
    shieldOff: number[];
    /** Seconds spent to get ready to jump. Nothing when the ship stays. */
    jump?: number;
  };
  /** What happened since the last takeEvents(), for those who show it or answer to it. */
  events: LiveEvent[];
}

export interface Tile {
  readonly position: Position;
  /** Points of structure of a new tile, with those of the hull for an outer one. */
  readonly max: number;
  readonly state: {
    /** At zero, the tile is gone. */
    structure: number;
    /** It still holds to the part of the ship with the bridge. */
    linked: boolean;
    /** Strength of its fire, from 0 to 1. */
    fire: number;
    /** Oxygen, from 0 to 1. */
    air: number;
    /** A hole that lets the air out. */
    breached: boolean;
  };
}

/** A wall or a door. */
export interface Barrier {
  readonly upgrade: Upgrade;
  readonly state: {
    open: boolean;
    /** Seconds spent beside a fire. After a time, the fire goes through. */
    heat: number;
  };
}

export interface Machine {
  readonly index: number;
  readonly placed: PlacedComponent;
  readonly object: GameObject;
  readonly spec: Spec;
  /** Those under it, in the ship. */
  readonly tiles: readonly Tile[];
  readonly state: {
    structure: number;
    /** It lost all its floor: it is in the reserve, out of the battle until its end. */
    aside: boolean;
    /** It gets the energy it needs. */
    powered: boolean;
    /** One entry per level turned off by an ion shot: the seconds before it comes back. */
    ionized: number[];
    /** Drones taken from the storage, that guard the ship until the bay is off or broken. */
    launched: number;
    /** One entry per drone that has just shot: the seconds before it can do it again. */
    busy: number[];
    /** One entry per level taken by the hacking of another ship: the seconds before it comes back. */
    hacked: number[];
    /** Someone of the crew works on it: one more level. */
    manned: boolean;
    /** Seconds of reload already done. */
    charge: number;
    /** Seconds left in its action. */
    acting: number;
    /** It acts by itself as soon as it is ready. */
    auto: boolean;
    /** What a storage holds: a slot only has one kind of item. */
    slots: { item: string; count: number }[];
  };
}

/** Someone of the crew. */
export interface Member {
  readonly index: number;
  readonly name: string;
  readonly state: {
    health: number;
    position: Position;
    /** The tiles to go through, and the part of the way to the first one, from 0 to 1. */
    path: Position[];
    moved: number;
    /** The machine to work on, by index. */
    station?: number;
    /** Seconds spent on what takes a moment: a breach, a lost floor. */
    work: number;
    task: Task;
    /** The tile that the task is about: its own one, or one beside it. */
    at?: Position;
    /** In the seat of its machine, no longer on its tile. */
    seated: boolean;
  };
}

export type Task = "idle" | "walks" | "fights a fire" | "closes a breach" | "lays the floor" | "repairs" | "works" | "dead";

export type LiveEvent =
  /** `tier`: of its image, the level that the weapon had. */
  | { type: "shot"; machine: Machine; shot: Shot; tier: number }
  | { type: "hack"; machine: Machine }
  /** `damage`: what passed the shield. `dealt`: what the machine or the floor lost, nothing for a laser on bare floor. */
  | { type: "impact"; position: Position; shot: Shot; damage: number; dealt: number }
  /** The shield stopped a shot that was going there, `toward` a side. An ion shot turns off one of its levels. */
  | { type: "blocked" | "shield ionized"; position: Position; toward: Side; shot: Shot }
  /** An ion shot or a hacker reached a machine that they do nothing to. */
  | { type: "immune"; position: Position }
  /** Drones, by their number, shoot at what comes to a tile. They reach it after some `seconds`, `left` seconds before it lands. */
  | { type: "guarded"; position: Position; toward: Side; drones: number[]; seconds: number; left: number }
  /** They destroyed it there. */
  | { type: "shot down"; position: Position; toward: Side; shot: Shot; left: number }
  /** They did not destroy it, and it goes on. `part`: what they destroyed of it, from 0 to 1. */
  | { type: "resisted"; position: Position; toward: Side; shot: Shot; part: number; left: number }
  /** The ship avoided a shot that was going there. */
  | { type: "dodged"; position: Position; shot: Shot }
  | { type: "fire" | "breach"; tile: Tile }
  /** The ship was getting ready to jump, and no longer can. */
  | { type: "grounded" }
  | { type: "door"; barrier: Barrier }
  | { type: "hacked"; machine: Machine }
  | { type: "dead"; member: Member }
  /** `damaged`: it was whole, and stops. `broken`: nothing is left of its structure. */
  | { type: "damaged" | "broken"; machine: Machine }
  /** It lost all its floor, and went to the reserve. */
  | { type: "set aside"; machine: Machine }
  | { type: "lost" | "rebuilt"; tile: Tile };

/** Reads what happened, once. */
export const takeEvents = (live: LiveShip): LiveEvent[] => live.events.splice(0);
