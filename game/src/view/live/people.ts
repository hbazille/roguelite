import { Container, Graphics } from "pixi.js";
import { isAlive, isHealed, type LiveShip, type Member, placeOf, type Task } from "../../sim/live";
import { objectOf, stateIn } from "../../sim/objects";
import { ALERT, GOLD, GOOD, INK } from "../colors";
import { ObjectView, texture, TILE } from "../objects";

/** One color of suit each. */
const SUITS = ["#35C9EE", "#F5B92E", "#EE5FA0", "#4CCB5A", "#FF7A2E", "#8E5BEF", "#E0393E", "#BEC8D9"];
/** The image of each work. */
const POSES: Record<Task, string> = {
  idle: "crew_idle", dead: "crew_idle", walks: "crew_walk", "fights a fire": "crew_extinguish", "closes a breach": "crew_weld", "lays the floor": "crew_weld",
  repairs: "crew_repair", works: "crew_work",
};
/** Those that a work alone does not give. */
const SITS = "crew_sit", FEEDS_A_GUN = "crew_gun", CHEERS = "crew_cheer";
/** Laid over someone while an infirmary heals them. */
const HEALS = "crew_heal";

/** Everything the crew can show. To load before. */
export const crewImages = [...new Set([...Object.values(POSES), SITS, FEEDS_A_GUN, CHEERS, HEALS])];

/** How long someone is happy to be called, in seconds. */
const JOY = .6;
/** How fast they reach their new place and turn, in parts per second: they never jump from one to the other. */
const EASE = 9;

function poseOf(live: LiveShip, { state: { task, seated, station } }: Member) {
  if (task !== "works") return POSES[task];
  return seated ? SITS : live.machines[station!]?.object.family === "weapon" ? FEEDS_A_GUN : POSES.works;
}

/** Someone of the crew: one image for each pose, their health above the head, and a mark when they are chosen. */
class Person extends Container {
  private readonly body = new Container();
  private readonly health = new Graphics();
  private readonly mark = new Graphics().poly([-17, -14, 17, -14, 0, 8]).fill(GOLD).stroke({ width: 7, color: INK, join: "round" });
  private readonly cure: ObjectView;
  private readonly poses = new Map<string, ObjectView>();
  private place?: { x: number; y: number };

  constructor(private readonly live: LiveShip, readonly member: Member, private readonly suit: string) {
    super();
    const object = objectOf(live.objects, HEALS), { width, height } = texture(object.image);
    this.cure = new ObjectView(object);
    this.cure.pivot.set(width / 2, height / 2);
    this.addChild(this.body, this.cure, this.health, this.mark);
  }

  private pose(name: string): ObjectView {
    const known = this.poses.get(name);
    if (known) return known;
    const object = objectOf(this.live.objects, name), view = new ObjectView(object), middle = object.parts![0]!.at[0]!;
    // They turn around the middle of their shoulders, where their parts are.
    view.pivot.set(middle.x, middle.y);
    view.paint("suit", this.suit);
    this.poses.set(name, view);
    this.body.addChild(view);
    return view;
  }

  /** `passed`: seconds of the ship since the last frame. `joy`: they were just called. `now` never stops, even in a pause. */
  update(seconds: number, passed: number, { isChosen, joy, now }: { isChosen: boolean; joy: boolean; now: number }) {
    this.visible = isAlive(this.member);
    if (!this.visible) return;
    const { x, y, turn } = placeOf(this.live, this.member), at = this.place ??= { x, y }, part = Math.min(1, passed * EASE);
    at.x += (x - at.x) * part;
    at.y += (y - at.y) * part;
    this.position.set(at.x * TILE, at.y * TILE);
    if (turn !== undefined) this.body.angle += (((turn - this.body.angle) % 360 + 540) % 360 - 180) * part;
    const shown = this.pose(joy ? CHEERS : poseOf(this.live, this.member));
    for (const view of this.poses.values()) view.visible = view === shown;
    // A laughing face is always the right way up.
    shown.angle = joy ? -this.body.angle : 0;
    shown.update(stateIn("running", 0), joy ? now : seconds);
    this.cure.visible = isHealed(this.live, this.member);
    this.cure.update(stateIn("running", 0), seconds);
    this.mark.visible = isChosen;
    this.mark.y = -84 + Math.sin(now * 5) * 5;
    this.drawHealth(this.member.state.health);
  }

  private drawHealth(points: number) {
    this.health.clear();
    this.health.roundRect(-32, -62, 64, 14, 7).fill(INK);
    this.health.roundRect(-29, -59, 58 * points / 100, 8, 4).fill(points < 35 ? ALERT : GOOD);
  }
}

/** The crew, seen from above, at work. */
export class People extends Container {
  /** The one that the player holds. `calls`: how many times the player called someone: each time, they are happy again. */
  chosen?: Member;
  calls = 0;
  private called = { calls: 0, at: -Infinity };
  private readonly persons: Person[];
  private last = 0;

  constructor(live: LiveShip) {
    super();
    this.persons = live.crew.map((member, i) => new Person(live, member, SUITS[i % SUITS.length]!));
    if (this.persons.length) this.addChild(...this.persons);
  }

  /** `seconds`: the time of the ship. `now`: the one of the player. */
  update(seconds: number, now: number) {
    const { chosen } = this, passed = seconds - this.last;
    this.last = seconds;
    if (this.calls !== this.called.calls) this.called = { calls: this.calls, at: now };
    this.persons.forEach((person) => {
      const isChosen = person.member === chosen;
      person.update(seconds, passed, { isChosen, joy: isChosen && now - this.called.at < JOY, now });
    });
  }
}
