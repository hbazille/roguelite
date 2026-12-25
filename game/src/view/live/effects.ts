import { Container, Graphics, Sprite, Text } from "pixi.js";
import { idOf, objectOf, type Objects } from "../../sim/objects";
import { cellsOf, type Point, type Position, type Shot, type Side, turnedBy } from "../../sim/ship";
import { BEAM, type LiveEvent, type Machine, SALVO } from "../../sim/live";
import { ALERT, GLASS, INK, PAPER } from "../colors";
import { texture, TILE } from "../objects";
import { drawBeam, ENDLESS } from "./beam";
import { SPEED } from "./incoming";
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

const BLAST = "impact_explosion";
/** Seconds during which a shot that leaves is seen. */
const LEAVES = 1, FLIGHT = SPEED * LEAVES * TILE;

/** Everything the effects can show. To load before. */
export const effectImages = [BLAST, "impact_ion", "shot_ion", "shot_rocket"].flatMap((name) => [1, 2, 3, 4].map((tier) => idOf(name, tier)));

/** What lasts a moment over the ship: shots that leave, impacts, numbers. */
export class Effects extends Container {
  private running: Effect[] = [];

  /** `shieldAt`: where the shield stops what flies to a tile. */
  constructor(private readonly objects: Objects, private readonly shieldAt: (position: Position, toward: Side) => Point) {
    super();
  }

  show(event: LiveEvent, seconds: number) {
    switch (event.type) {
      case "shot": return this.leave(event.machine, event.shot, event.tier, seconds);
      case "impact":
        this.blast(event.position, event.shot.ion ? "impact_ion" : BLAST, 2, seconds);
        // Nothing to say when a laser only burns bare floor.
        if (event.dealt) this.write(event.position, `-${Math.ceil(event.dealt)}`, ALERT, seconds);
        return undefined;
      case "blocked": {
        const { x, y } = this.shieldAt(event.position, event.toward), place: Position = [x - .5, y - .5];
        this.blast(place, BLAST, 1, seconds);
        return this.write(place, t("Blocked"), GLASS, seconds);
      }
      case "shot down":
        this.blast(event.position, BLAST, 1, seconds);
        return this.write(event.position, t("Shot down"), GLASS, seconds);
      case "resisted": return this.write(event.position, t("Drones −{count}%", { count: Math.round(event.part * 100) }), GLASS, seconds);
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

  private blast([x, y]: Position, name: string, tier: number, seconds: number) {
    const view = this.image(name, tier);
    view.position.set((x + .5) * TILE, (y + .5) * TILE);
    this.add({ view, from: seconds, lasts: .45, draw: (v, t) => {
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
