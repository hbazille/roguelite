import {
  type Barrier, Clock, give, type HackTarget, isAlive, isStanding, type LiveEvent, type LiveShip, type Machine, type Member, memberAt, type Sight, step,
  takeEvents,
} from "../../sim/live";
import { type Aim, type Battle, type BattleOrder, giveIn, stepBattle } from "../../sim/battle";
import { edgeKey, key, type Point, type Position, type Side, tileUnder } from "../../sim/ship";
import { Aiming } from "./aiming";
import { newsOf } from "./news";
import { doorIn, machinesAt } from "./pointing";
import { t } from "../../text";
import type { Hint } from "../../view/ship";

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
  /** The machines whose sign is under the cursor. */
  pointed: readonly Machine[] = [];
  tool?: Tool;
  /** Someone of the crew, waiting for a place to go. */
  member?: Member;
  /** The target that the player is choosing, during a battle. */
  readonly aiming: Aiming;
  /** Where a lesson shows the player what to do, on each ship. */
  hints: { own?: Hint; foe?: Hint } = {};
  /** What happened, the last one first. */
  log: string[] = [];
  readonly clock: Clock;
  private readonly machineAt: ReadonlyMap<string, Machine>;

  /** `battle`: the player is the first of its fighters, and `live` is its ship. */
  constructor(readonly live: LiveShip, readonly battle?: Battle) {
    this.clock = new Clock(() => battle ? stepBattle(battle) : step(live));
    this.machineAt = machinesAt(live);
    this.aiming = new Aiming(battle?.fighters[1].live);
    // The player looks at the enemy and gives the first orders before anything moves.
    if (battle) this.clock.speed = 0;
  }

  /** The machine on a tile, or whose tip is there. */
  machineOn = (position: Position) => {
    const machine = this.machineAt.get(key(...position));
    return machine?.state.aside ? undefined : machine;
  };

  get machine() {
    return this.selected && this.machineOn(this.selected);
  }

  /** Returns if it was accepted. The player reads why it is refused. */
  order(order: BattleOrder): boolean {
    const refused = this.battle ? giveIn(this.battle, 0, order) : order.do !== "aim" && order.do !== "answer" ? give(this.live, order) : undefined;
    this.say(refused);
    return !refused;
  }

  /** What happened to the ship since the last call. */
  news = (): LiveEvent[] => this.battle ? this.battle.fighters[0].events.splice(0) : takeEvents(this.live);

  /** Takes someone of the crew in hand. They stay there until cancel(), whatever they are asked. */
  choose(member: Member) {
    this.tool = undefined;
    this.aiming.drop();
    this.member = member;
  }

  /** Takes someone in hand, or puts them down when they already are. */
  toggle(member: Member) {
    if (this.member === member) this.member = undefined;
    else this.choose(member);
  }

  /** Starts to choose a target, or gives up. */
  aim(machine: Machine) {
    this.tool = undefined;
    this.aiming.take(machine);
  }

  /** A click on the other ship: the target of the weapon in hand, which then shoots by itself. `machine`: the one that is seen there. */
  target(point: Point, machine?: Machine) {
    const { weapon } = this.aiming, at = this.aiming.choose(point, machine);
    if (!weapon) return this.say(t("To attack, click the red target of a weapon first"));
    if (!at) return;
    if ("refused" in at) return this.say(at.refused);
    this.shootAt(weapon, at);
  }

  /** The side a rocket flies to, once its tile is chosen. */
  shootFrom = (toward: Side) => {
    const { weapon, tile } = this.aiming;
    if (weapon && tile) this.shootAt(weapon, { position: tile, toward });
  };

  private shootAt(weapon: Machine, at: Aim | HackTarget) {
    this.order({ do: "aim", machine: weapon.index, at });
    this.order({ do: "auto", machine: weapon.index, on: true });
    this.aiming.drop();
  }

  /** The door that a click there would use. Someone who waits for a place to go comes first. */
  doorAt(point: Point): Barrier | undefined {
    const isBusy = this.member || this.tool && !this.tool.doors;
    return isBusy ? undefined : doorIn(this.live, point);
  }

  click(point: Point) {
    const position = tileUnder(point), barrier = this.doorAt(point), door = barrier && edgeKey(barrier.upgrade);
    if (this.tool) return this.say(this.tool.use(position, door));
    const here = memberAt(this.live, point);
    if (here) this.choose(here);
    else if (this.member) this.send(this.member, position);
    else if (door) this.order({ do: "door", door });
    else this.selected = isStanding(this.live, position) || this.machineOn(position) ? position : undefined;
  }

  /** A click in space asks nothing. */
  private send(member: Member, to: Position) {
    if (this.live.tiles.has(key(...to))) this.order({ do: "walk", member: member.index, to });
  }

  /** Puts down what is in hand, then the selection. */
  cancel = () => {
    if (this.aiming.weapon) this.aiming.back();
    else if (this.member) this.member = undefined;
    else if (this.tool) this.tool = undefined;
    else this.selected = undefined;
  };

  togglePause = () => { this.clock.speed = this.clock.speed ? 0 : 1; };

  say(text?: string) {
    if (text) this.log = [text, ...this.log].slice(0, LOG);
  }

  /** Tells the events that matter. */
  tell(events: LiveEvent[]) {
    if (this.member && !isAlive(this.member)) this.member = undefined;
    for (const event of events) this.say(newsOf(event));
  }
}
