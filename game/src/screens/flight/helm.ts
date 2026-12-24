import {
  type Barrier, Clock, give, isAlive, isHeld, isStanding, type LiveEvent, type LiveShip, type Machine, type Member, type Sight, step, takeEvents,
} from "../../sim/live";
import { type Battle, type BattleOrder, giveIn, stepBattle } from "../../sim/battle";
import { cellsOf, edgeKey, edgeNear, key, type Point, type Position, type Side } from "../../sim/ship";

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

/** The machine of each tile, those in space included. */
export const machinesAt = (live: LiveShip): ReadonlyMap<string, Machine> =>
  new Map(live.machines.flatMap((m) => cellsOf(m.object, m.placed).map((c): [string, Machine] => [key(c.x, c.y), m])));

/** The door that a point means. */
export function doorIn(live: LiveShip, point: Point): Barrier | undefined {
  const edge = edgeNear(point), barrier = edge && live.barriers.get(edgeKey(edge));
  return barrier?.upgrade.type === "door" && isHeld(live, barrier) ? barrier : undefined;
}

/** What the player does on a ship that lives: orders, selection, time. No display. */
export class Helm {
  selected?: Position;
  tool?: Tool;
  /** Someone of the crew, waiting for a place to go. */
  member?: Member;
  /** The weapon whose target the player is choosing, and the side its shots will fly to. */
  aiming?: Machine;
  toward: Side = "west";
  /** What happened, the last one first. */
  log: string[] = [];
  readonly clock: Clock;
  private readonly machineAt: ReadonlyMap<string, Machine>;

  /** `battle`: the player is the first of its fighters, and `live` is its ship. */
  constructor(readonly live: LiveShip, readonly battle?: Battle) {
    this.clock = new Clock(() => battle ? stepBattle(battle) : step(live));
    this.machineAt = machinesAt(live);
  }

  /** The machine on a tile, or whose tip is there. */
  machineOn = (position: Position) => this.machineAt.get(key(...position));

  get machine() {
    return this.selected && this.machineOn(this.selected);
  }

  order(order: BattleOrder) {
    if (this.battle) this.say(giveIn(this.battle, 0, order));
    else if (order.do !== "aim") this.say(give(this.live, order));
  }

  /** What happened to the ship since the last call. */
  news = (): LiveEvent[] => this.battle ? this.battle.fighters[0].events.splice(0) : takeEvents(this.live);

  /** Takes someone of the crew in hand, or leaves them. */
  choose(member: Member) {
    this.tool = this.aiming = undefined;
    this.member = this.member === member ? undefined : member;
  }

  /** Starts to choose a target, or gives up. */
  aim(machine: Machine) {
    this.tool = this.member = undefined;
    this.aiming = this.aiming === machine ? undefined : machine;
  }

  /** A click on the other ship: the target of the weapon in hand, which then shoots by itself. */
  target(point: Point, machine?: Machine) {
    const { aiming, battle, toward } = this;
    if (!aiming || !battle) return;
    const foe = battle.fighters[1].live, position: Position = [Math.floor(point.x), Math.floor(point.y)], door = doorIn(foe, point);
    if (aiming.spec.hacks) {
      if (!door && !machine) return this.say("Choose a door or a machine");
      this.order({ do: "aim", machine: aiming.index, at: door ? { door: edgeKey(door.upgrade) } : { machine: machine!.index } });
    } else {
      if (!isStanding(foe, position)) return this.say("Choose a tile of the ship");
      this.order({ do: "aim", machine: aiming.index, at: { position, toward } });
    }
    this.order({ do: "auto", machine: aiming.index, on: true });
    this.aiming = undefined;
  }

  /** The door that a click there would use. */
  doorAt(point: Point): Barrier | undefined {
    return !this.tool || this.tool.doors ? doorIn(this.live, point) : undefined;
  }

  click(point: Point) {
    const position: Position = [Math.floor(point.x), Math.floor(point.y)], barrier = this.doorAt(point), door = barrier && edgeKey(barrier.upgrade);
    if (this.tool) return this.say(this.tool.use(position, door));
    const here = this.live.crew.find((m) => isAlive(m) && m.state.position.join() === position.join());
    if (here && !door) this.choose(here);
    else if (this.member && !door) this.order({ do: "walk", member: this.member.index, to: position });
    else if (door) this.order({ do: "door", door });
    else this.selected = isStanding(this.live, position) || this.machineOn(position) ? position : undefined;
  }

  /** Puts down what is in hand, then the selection. */
  cancel = () => {
    if (this.member) this.member = undefined;
    else if (this.aiming) this.aiming = undefined;
    else if (this.tool) this.tool = undefined;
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
      case "dead": this.say(`${event.member.name} is dead`); break;
      case "dodged": this.say("The ship dodged a rocket"); break;
      case "hacked": this.say(`${event.machine.object.name} hacked`); break;
      case "fire": this.say("Fire on board"); break;
      case "breach": this.say("Breach: the air is leaking"); break;
      case "broken": this.say(`${event.machine.object.name} broken`); break;
      case "lost": this.say("A tile is lost");
    }
  }
}
