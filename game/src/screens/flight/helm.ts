import {
  type Barrier, Clock, give, isAlive, isStanding, type LiveEvent, type LiveShip, type Machine, type Member, type Sight, step, takeEvents,
} from "../../sim/live";
import { type Battle, type BattleOrder, giveIn, stepBattle } from "../../sim/battle";
import { edgeKey, key, type Point, type Position, tileUnder } from "../../sim/ship";
import { Aiming } from "./aiming";
import { newsOf } from "./news";
import { doorIn, machinesAt } from "./pointing";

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
  /** The place of the machine whose sign is under the cursor. */
  pointed?: Position;
  tool?: Tool;
  /** Someone of the crew, waiting for a place to go. */
  member?: Member;
  /** The target that the player is choosing, during a battle. */
  readonly aiming: Aiming;
  /** What happened, the last one first. */
  log: string[] = [];
  readonly clock: Clock;
  private readonly machineAt: ReadonlyMap<string, Machine>;

  /** `battle`: the player is the first of its fighters, and `live` is its ship. */
  constructor(readonly live: LiveShip, readonly battle?: Battle) {
    this.clock = new Clock(() => battle ? stepBattle(battle) : step(live));
    this.machineAt = machinesAt(live);
    this.aiming = new Aiming(battle?.fighters[1].live);
  }

  /** The machine on a tile, or whose tip is there. */
  machineOn = (position: Position) => this.machineAt.get(key(...position));

  get machine() {
    return this.selected && this.machineOn(this.selected);
  }

  order(order: BattleOrder) {
    if (this.battle) this.say(giveIn(this.battle, 0, order));
    else if (order.do !== "aim" && order.do !== "answer") this.say(give(this.live, order));
  }

  /** What happened to the ship since the last call. */
  news = (): LiveEvent[] => this.battle ? this.battle.fighters[0].events.splice(0) : takeEvents(this.live);

  /** Takes someone of the crew in hand, or leaves them. */
  choose(member: Member) {
    this.tool = undefined;
    this.aiming.drop();
    this.member = this.member === member ? undefined : member;
  }

  /** Starts to choose a target, or gives up. */
  aim(machine: Machine) {
    this.tool = this.member = undefined;
    this.aiming.take(machine);
  }

  /** A click on the other ship: the target of the weapon in hand, which then shoots by itself. `machine`: the one that is seen there. */
  target(point: Point, machine?: Machine) {
    const { weapon } = this.aiming, at = this.aiming.choose(point, machine);
    if (!weapon || !at) return;
    if ("refused" in at) return this.say(at.refused);
    this.order({ do: "aim", machine: weapon.index, at });
    this.order({ do: "auto", machine: weapon.index, on: true });
    this.aiming.drop();
  }

  /** The door that a click there would use. */
  doorAt(point: Point): Barrier | undefined {
    return !this.tool || this.tool.doors ? doorIn(this.live, point) : undefined;
  }

  click(point: Point) {
    const position = tileUnder(point), barrier = this.doorAt(point), door = barrier && edgeKey(barrier.upgrade);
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
    else if (this.aiming.weapon) this.aiming.back();
    else if (this.tool) this.tool = undefined;
    else this.selected = undefined;
  };

  togglePause = () => { this.clock.speed = this.clock.speed ? 0 : 1; };

  say(text?: string) {
    if (text) this.log = [text, ...this.log].slice(0, LOG);
  }

  /** Tells the events that matter. */
  tell(events: LiveEvent[]) {
    for (const event of events) this.say(newsOf(event));
  }
}
