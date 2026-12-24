import { Container, Graphics } from "pixi.js";
import { isAlive, type LiveShip, placeOf } from "../../sim/live";
import { ALERT, DEEP, GOLD, INK, PAPER } from "../colors";
import { TILE } from "../objects";

/** One color of suit each. Provisional: they have no image yet. */
const SUITS = ["#35C9EE", "#F5B92E", "#EE5FA0", "#4CCB5A", "#FF7A2E", "#8E5BEF", "#E0393E", "#BEC8D9"];

/** The crew, seen from above, with their health when they are hurt. */
export class People extends Container {
  private readonly bodies: { body: Container; health: Graphics }[];

  constructor(private readonly live: LiveShip) {
    super();
    this.bodies = live.crew.map((_, i) => {
      const body = new Container(), health = new Graphics(), figure = new Graphics();
      figure.ellipse(0, 4, 34, 25).fill(SUITS[i % SUITS.length]!).stroke({ width: 7, color: INK });
      figure.circle(0, -2, 18).fill(PAPER).stroke({ width: 6, color: INK });
      figure.roundRect(-11, -14, 22, 10, 5).fill(DEEP);
      body.addChild(figure, health);
      this.addChild(body);
      return { body, health };
    });
  }

  update(seconds: number) {
    this.live.crew.forEach((member, i) => {
      const { body, health } = this.bodies[i]!, [x, y] = placeOf(member), { health: points, task } = member.state;
      body.visible = isAlive(member);
      // They bounce while they are busy.
      const bounce = task === "idle" ? 0 : Math.sin(seconds * 9 + i) * 4;
      body.position.set((x + .5) * TILE, (y + .5) * TILE + bounce);
      health.clear();
      if (points < 100) {
        health.roundRect(-32, -48, 64, 11, 5).fill(INK);
        health.roundRect(-29, -45, 58 * points / 100, 5, 2).fill(points < 35 ? ALERT : GOLD);
      }
    });
  }
}
