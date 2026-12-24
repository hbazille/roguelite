import { Graphics } from "pixi.js";
import { PAPER } from "./colors";

/** Stars, always at the same places. */
export function drawSky() {
  const sky = new Graphics();
  let seed = 7;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 420; i++) sky.circle(random() * 3000, random() * 1900, .6 + random() * 1.3);
  sky.fill({ color: PAPER, alpha: .55 });
  for (let i = 0; i < 16; i++) sky.star(random() * 3000, random() * 1900, 4, 7 + random() * 6, 1.6);
  sky.fill({ color: "#C9F6FF", alpha: .8 });
  return sky;
}
