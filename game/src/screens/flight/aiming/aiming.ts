import type { Aim } from "../../../sim/battle";
import { type HackTarget, isStanding, type LiveShip, type Machine, sweepOf } from "../../../sim/live";
import { edgeKey, type Point, type Position, type Side, tileUnder } from "../../../sim/ship";
import { doorIn } from "../pointing";
import { t } from "../../../text";

/** The weapon or the hacking station whose target the player is choosing. No display. */
export class Aiming {
  weapon?: Machine;
  /** The tile already chosen, when a side is still to choose. */
  tile?: Position;
  /** The side the shots would fly to, once the player points at one. */
  toward?: Side;

  /** `foe`: the ship to aim at. */
  constructor(readonly foe?: LiveShip) {}

  /** Starts with this one, or gives up when it was already in hand. */
  take(machine: Machine) {
    this.tile = this.toward = undefined;
    this.weapon = this.weapon === machine ? undefined : machine;
  }

  drop() { this.weapon = this.tile = this.toward = undefined; }

  /** Goes back one step. */
  back() {
    if (this.tile) this.tile = undefined;
    else this.weapon = undefined;
  }

  /**
   * Takes the side of the chosen tile where the player points: rockets come from there.
   * On the tile itself, there is none: the player has to choose.
   */
  lean(point: Point): Side | undefined {
    const { tile } = this;
    if (!tile) return undefined;
    const x = point.x - tile[0] - .5, y = point.y - tile[1] - .5;
    if (Math.max(Math.abs(x), Math.abs(y)) <= .5) this.toward = undefined;
    else if (Math.abs(x) > Math.abs(y)) this.toward = x < 0 ? "east" : "west";
    else this.toward = y < 0 ? "south" : "north";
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
    if (shot && !shot.fromEdge) return { position, toward: sweepOf(foe, shot, position) };
    if (!known) {
      this.tile = position;
      this.toward = undefined;
      return undefined;
    }
    const toward = this.lean(point);
    return toward ? { position: this.tile!, toward } : { refused: t("Click the arrow of the side it comes from") };
  }
}
