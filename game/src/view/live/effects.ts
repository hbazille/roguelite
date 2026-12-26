import { Container, Graphics, Sprite, Text } from "pixi.js";
import { idOf, objectOf, type Objects } from "../../sim/objects";
import { cellsOf, type Point, type Position, type Shot, type Side, turnedBy } from "../../sim/ship";
import { BEAM, type LiveEvent, type Machine, SALVO } from "../../sim/live";
import { ALERT, GLASS, GOLD, INK, PAPER } from "../colors";
import { texture, TILE } from "../objects";
import { drawBeam, ENDLESS } from "./beam";
import { onItsWay, SPEED } from "./incoming";
import { ShotView } from "./shotView";
import { t } from "../../text";

interface Effect {
  view: Container;
  /** When it started, and how long it lasts, in seconds. */
  from: number;
  lasts: number;
  /** `t`: 0 at its start, 1 at its end. */
  draw: (view: Container, t: number) => void;
}

const BLAST = "impact_explosion", IONS = "impact_ion", BURST = "rocket_burst";
/** Seconds during which a shot that leaves is seen. */
const LEAVES = 1, FLIGHT = SPEED * LEAVES * TILE;
/** The shortest flight of a shot of a drone, in seconds: it must be seen. */
const ZIP = .15;
/** Its length, in pixels. */
const DART = 70;

/** Everything the effects can show. To load before. */
export const effectImages = [BLAST, IONS, BURST, "shot_ion", "shot_rocket"].flatMap((name) => [1, 2, 3, 4].map((tier) => idOf(name, tier)));

/** The place of a tile whose middle would be at a point. */
const tileOf = ({ x, y }: Point): Position => [x - .5, y - .5];

/** What lasts a moment over the ship: shots that leave, impacts, numbers. */
export class Effects extends Container {
  private running: Effect[] = [];

  /** `shieldAt`: where the shield stops what flies to a tile, in tiles. `droneAt`: where a drone is, in pixels. */
  constructor(private readonly objects: Objects, private readonly shieldAt: (position: Position, toward: Side) => Point,
    private readonly droneAt: (drone: number) => Point) {
    super();
  }

  show(event: LiveEvent, seconds: number) {
    switch (event.type) {
      case "shot": return this.leave(event.machine, event.shot, event.tier, seconds);
      case "impact":
        this.blast(event.position, event.shot.ion ? IONS : BLAST, 2, seconds);
        // Nothing to say when a laser only burns bare floor.
        if (event.dealt) this.write(event.position, `-${Math.ceil(event.dealt)}`, ALERT, seconds);
        return undefined;
      case "blocked": {
        const place = tileOf(this.shieldAt(event.position, event.toward));
        this.blast(place, BLAST, 1, seconds);
        return this.write(place, t("Blocked"), GLASS, seconds);
      }
      case "shield ionized": {
        const place = tileOf(this.shieldAt(event.position, event.toward));
        this.blast(place, IONS, 3, seconds);
        return this.write(place, t("Shield −1"), GLASS, seconds);
      }
      case "immune": return this.write(event.position, t("No effect"), PAPER, seconds);
      case "guarded": return this.defend(event.drones, onItsWay(event.position, event.toward, event.left), event.seconds, seconds);
      case "shot down": {
        const place = tileOf(onItsWay(event.position, event.toward, event.left));
        this.blast(place, BURST, event.shot.canBeShotDown ?? 1, seconds, .8);
        // Over the explosion, which stays in sight.
        return this.write([place[0], place[1] - 1], t("Shot down"), GLASS, seconds);
      }
      case "resisted": {
        const place = tileOf(onItsWay(event.position, event.toward, event.left));
        this.blast(place, BLAST, 1, seconds);
        return this.write(place, t("Drones −{count}%", { count: Math.round(event.part * 100) }), GLASS, seconds);
      }
      case "dead": return this.write(event.member.state.position, t("Dead"), ALERT, seconds);
      case "dodged": return this.write(event.position, t("Dodged"), GLASS, seconds);
      case "hacked": return event.machine.tiles[0] && this.write(event.machine.tiles[0].position, t("Hacked"), "#C79BFF", seconds);
      case "fire": return this.write(event.tile.position, t("Fire"), ALERT, seconds);
      case "breach": return this.write(event.tile.position, t("Breach"), PAPER, seconds);
      case "broken": return event.machine.tiles[0] && this.blast(event.machine.tiles[0].position, BLAST, 3, seconds);
      case "lost": return this.blast(event.tile.position, BLAST, 4, seconds);
    }
  }

  update(seconds: number) {
    this.running = this.running.filter((effect) => {
      const t = (seconds - effect.from) / effect.lasts;
      if (t >= 1) effect.view.destroy({ children: true });
      else {
        effect.view.visible = t >= 0;
        effect.draw(effect.view, Math.max(0, t));
      }
      return t < 1;
    });
  }

  private add(effect: Effect) {
    this.addChild(effect.view);
    this.running.push(effect);
  }

  private image(name: string, tier: number) {
    return new Sprite({ texture: texture(objectOf(this.objects, idOf(name, tier)).image), anchor: .5 });
  }

  /** From the tip of the gun, straight out. Several shots of one gun follow each other. */
  private leave(machine: Machine, shot: Shot, tier: number, seconds: number) {
    const { placed, object } = machine, tip = cellsOf(object, placed).find((c) => c.type === "space");
    if (!tip) return;
    const [dx, dy] = turnedBy([0, -1], placed.rotation), x = (tip.x + .5) * TILE, y = (tip.y + .5) * TILE;
    if (shot.beam) {
      const from = { x: tip.x + .5, y: tip.y + .5 }, to = { x: from.x + dx * ENDLESS, y: from.y + dy * ENDLESS }, line = new Graphics();
      return this.add({ view: line, from: seconds, lasts: BEAM, draw: (_, t) => drawBeam(line.clear(), from, to, tier, t) });
    }
    const view = new ShotView(this.objects, shot, tier);
    const before = this.running.filter((e) => e.view.label === placed.id && e.from >= seconds).length;
    view.angle = placed.rotation;
    view.label = placed.id;
    this.add({ view, from: seconds + before * SALVO, lasts: LEAVES, draw: (v, t) => {
      view.fly(seconds + t);
      v.position.set(x + dx * t * FLIGHT, y + dy * t * FLIGHT);
      v.alpha = Math.min(1, (1 - t) * 3);
    } });
  }

  /** Drones shoot at a point, one after the other: the last one reaches it after `lasts` seconds. */
  private defend(drones: number[], { x, y }: Point, lasts: number, seconds: number) {
    drones.forEach((drone, i) => {
      const from = this.droneAt(drone), to = { x: x * TILE, y: y * TILE }, far = Math.hypot(to.x - from.x, to.y - from.y) || 1, dart = new Graphics();
      const leaves = lasts / 2 * i / drones.length, flies = Math.max(ZIP, lasts * (1 + (i + 1) / drones.length) / 2 - leaves);
      const at = (length: number) => ({ x: from.x + (to.x - from.x) * length / far, y: from.y + (to.y - from.y) * length / far });
      this.add({ view: dart, from: seconds + leaves, lasts: flies, draw: (_, t) => {
        const nose = at(Math.min(far, t * (far + DART))), tail = at(Math.max(0, t * (far + DART) - DART));
        dart.clear();
        // A flash as it leaves.
        if (t < .4) dart.circle(from.x, from.y, 26 * (1 - t / .4)).fill(PAPER).stroke({ width: 8, color: GOLD });
        for (const [width, color] of [[26, INK], [15, GOLD], [6, PAPER]] as const) {
          dart.moveTo(tail.x, tail.y).lineTo(nose.x, nose.y).stroke({ width, color, cap: "round" });
        }
      } });
    });
  }

  private blast([x, y]: Position, name: string, tier: number, seconds: number, lasts = .45) {
    const view = this.image(name, tier);
    view.position.set((x + .5) * TILE, (y + .5) * TILE);
    this.add({ view, from: seconds, lasts, draw: (v, t) => {
      v.scale.set(.6 + 1.1 * Math.sqrt(t));
      v.alpha = Math.min(1, (1 - t) * 2);
    } });
  }

  private write([x, y]: Position, text: string, color: string, seconds: number) {
    const style = { fontFamily: "Chakra Petch", fontSize: 52, fontWeight: "700", fill: color, stroke: { color: INK, width: 12, join: "round" } } as const;
    // One after the other, when several are written on one tile at once.
    const label = `text ${x},${y}`, before = this.running.filter((e) => e.view.label === label && e.from >= seconds).length;
    const view = new Text({ text, style, anchor: .5, label });
    this.add({ view, from: seconds + before * .3, lasts: 1.1, draw: (v, t) => {
      v.position.set((x + .5) * TILE, (y + .3 - .7 * t) * TILE);
      v.alpha = Math.min(1, (1 - t) * 2.5);
    } });
  }
}
