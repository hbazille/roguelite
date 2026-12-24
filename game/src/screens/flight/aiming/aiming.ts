import type { Aim } from "../../../sim/battle";
import { type HackTarget, isStanding, type LiveShip, type Machine } from "../../../sim/live";
import { edgeKey, type Point, type Position, type Shot, type Side, tileUnder } from "../../../sim/ship";
import { doorIn } from "../pointing";

/** If a shot does not hit the same tiles from every side: the player then chooses a tile, then a side. */
export const asksSide = (shot: Shot) => Boolean(shot.fromEdge) || (shot.tiles ?? 1) > 1;

/** The weapon or the hacking station whose target the player is choosing. No display. */
export class Aiming {
  weapon?: Machine;
  /** The tile already chosen, when a side is still to choose. */
  tile?: Position;
  /** The side the shots fly to. */
  toward: Side = "west";

  /** `foe`: the ship to aim at. */
  constructor(readonly foe?: LiveShip) {}

  /** Starts with this one, or gives up when it was already in hand. */
  take(machine: Machine) {
    this.tile = undefined;
    this.weapon = this.weapon === machine ? undefined : machine;
  }

  drop() { this.weapon = this.tile = undefined; }

  /** Goes back one step. */
  back() {
    if (this.tile) this.tile = undefined;
    else this.weapon = undefined;
  }

  /**
   * Takes the side of the chosen tile where the player points: rockets come from there, a laser goes there.
   * On the tile itself, the last side stays.
   */
  lean(point: Point): Side {
    const { tile, weapon } = this;
    if (!tile || !weapon) return this.toward;
    const x = point.x - tile[0] - .5, y = point.y - tile[1] - .5, away = weapon.spec.shot?.fromEdge ? -1 : 1;
    if (Math.max(Math.abs(x), Math.abs(y)) <= .5) return this.toward;
    if (Math.abs(x) > Math.abs(y)) this.toward = x * away > 0 ? "east" : "west";
    else this.toward = y * away > 0 ? "south" : "north";
    return this.toward;
  }

  /** A click on the enemy. `machine`: the one that is seen there. Returns the target, why it is refused, or nothing when a side is still to choose. */
  choose(point: Point, machine?: Machine): Aim | HackTarget | { refused: string } | undefined {
    const { weapon, foe } = this;
    if (!weapon || !foe) return undefined;
    const { hacks, shot } = weapon.spec, door = doorIn(foe, point), position = tileUnder(point);
    if (hacks) return door ? { door: edgeKey(door.upgrade) } : machine ? { machine: machine.index } : { refused: "Choose a door or a machine" };
    // The chosen tile may have been destroyed in the meantime.
    const known = this.tile && isStanding(foe, this.tile);
    if (!known && !isStanding(foe, position)) return { refused: "Choose a tile of the ship" };
    if (!known) this.tile = position;
    return known || !shot || !asksSide(shot) ? { position: this.tile!, toward: this.lean(point) } : undefined;
  }
}
