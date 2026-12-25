import { Graphics } from "pixi.js";
import { PAPER } from "./colors";

/** How many stars: small ones, then a few brighter ones. */
const SMALL = 420, BRIGHT = 36;

/** A calm sky: stars alone, always at the same places. */
export function drawSky() {
  const sky = new Graphics();
  let seed = 7;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const stars = (count: number, least: number, more: number) => {
    for (let i = 0; i < count; i++) sky.circle(random() * 3000, random() * 1900, least + random() * more);
  };
  stars(SMALL, .6, 1.3);
  sky.fill({ color: PAPER, alpha: .5 });
  stars(BRIGHT, 1.8, 1.2);
  return sky.fill({ color: PAPER, alpha: .85 });
}
