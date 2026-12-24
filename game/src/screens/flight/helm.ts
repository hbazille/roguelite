import {
  type Barrier, Clock, give, isHeld, isStanding, type LiveEvent, type LiveShip, type Machine, type Order, type Sight, step,
} from "../../sim/live";
import { cellsOf, edgeKey, edgeNear, key, type Point, type Position } from "../../sim/ship";

/** What a click on the ship does, instead of selecting. */
export interface Tool {
  /** The tiles it would touch. */
  aim: (position: Position) => Position[];
  /** Returns why it is refused, or nothing. `door`: the one under the cursor, by edgeKey(), for a tool of the doors. */
  use: (position: Position, door?: string) => string | undefined;
  doors?: boolean;
  /** Shows the ship as sensors would, while the tool is in hand. */
  sight?: () => Sight;
}

/** Lines kept in the log. */
const LOG = 5;

/** What the player does on a ship that lives: orders, selection, time. No display. */
export class Helm {
  selected?: Position;
  tool?: Tool;
  /** What happened, the last one first. */
  log: string[] = [];
  readonly clock: Clock;
  /** The machine of each tile, those in space included. */
  private readonly machineAt: ReadonlyMap<string, Machine>;

  constructor(readonly live: LiveShip) {
    this.clock = new Clock(() => step(live));
    this.machineAt = new Map(live.machines.flatMap((m) => cellsOf(m.object, m.placed).map((c): [string, Machine] => [key(c.x, c.y), m])));
  }

  /** The machine on a tile, or whose tip is there. */
  machineOn = (position: Position) => this.machineAt.get(key(...position));

  get machine() {
    return this.selected && this.machineOn(this.selected);
  }

  order(order: Order) {
    this.say(give(this.live, order));
  }

  /** The door that a click there would use. */
  doorAt(point: Point): Barrier | undefined {
    const edge = !this.tool || this.tool.doors ? edgeNear(point) : undefined, barrier = edge && this.live.barriers.get(edgeKey(edge));
    return barrier?.upgrade.type === "door" && isHeld(this.live, barrier) ? barrier : undefined;
  }

  click(point: Point) {
    const position: Position = [Math.floor(point.x), Math.floor(point.y)], barrier = this.doorAt(point), door = barrier && edgeKey(barrier.upgrade);
    if (this.tool) this.say(this.tool.use(position, door));
    else if (door) this.order({ do: "door", door });
    else this.selected = isStanding(this.live, position) || this.machineOn(position) ? position : undefined;
  }

  /** Puts the tool down, then the selection. */
  cancel = () => {
    if (this.tool) this.tool = undefined;
    else this.selected = undefined;
  };

  togglePause = () => { this.clock.speed = this.clock.speed ? 0 : 1; };

  say(text?: string) {
    if (text) this.log = [text, ...this.log].slice(0, LOG);
  }

  /** Tells the events that matter. */
  tell(events: LiveEvent[]) {
    for (const event of events) switch (event.type) {
      case "shot down": this.say("A drone shot down a rocket"); break;
      case "dodged": this.say("The ship dodged a rocket"); break;
      case "hacked": this.say(`${event.machine.object.name} hacked`); break;
      case "fire": this.say("Fire on board"); break;
      case "breach": this.say("Breach: the air is leaking"); break;
      case "broken": this.say(`${event.machine.object.name} broken`); break;
      case "lost": this.say("A tile is lost");
    }
  }
}
