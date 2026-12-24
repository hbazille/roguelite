import { Graphics } from "pixi.js";
import { PAPER } from "./colors";

/** Constellations: the stars of each one, in pixels, linked one after the other. */
const FIGURES = [
  [[420, 180], [560, 120], [690, 210], [840, 170], [930, 300], [800, 380]],
  [[1250, 640], [1390, 560], [1500, 690], [1660, 650], [1730, 520]],
  [[260, 760], [370, 900], [540, 860], [610, 1010], [480, 1110]],
  [[1050, 1180], [1210, 1240], [1290, 1390], [1460, 1350]],
  [[1980, 260], [2120, 340], [2240, 240], [2400, 330], [2360, 500], [2200, 560]],
  [[2050, 980], [2230, 930], [2350, 1070], [2520, 1010]],
];

/** Stars and faint constellations, always at the same places. */
export function drawSky() {
  const sky = new Graphics();
  let seed = 7;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 420; i++) sky.circle(random() * 3000, random() * 1900, .6 + random() * 1.3);
  sky.fill({ color: PAPER, alpha: .55 });
  for (const [first, ...others] of FIGURES) {
    sky.moveTo(first![0]!, first![1]!);
    for (const [x, y] of others) sky.lineTo(x!, y!);
  }
  sky.stroke({ width: 1, color: PAPER, alpha: .16 });
  for (const [x, y] of FIGURES.flat()) sky.star(x!, y!, 4, 6 + random() * 5, 1.4);
  sky.fill({ color: PAPER, alpha: .7 });
  return sky;
}
