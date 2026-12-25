import { Container, Graphics, Text } from "pixi.js";
import { BOARD } from "../../sim/ship";
import { ALERT, DEEP, INK, PAPER } from "../../view/colors";
import { TILE } from "../../view/objects";
import { t } from "../../text";

/** Tiles between two stars of the grid. */
const STEP = 5;

/** The largest ship: a flat grid of thin lines, with a star every few tiles and in the corners. */
export function drawBoard() {
  const [w, h] = BOARD, board = new Container(), ground = new Graphics(), lines = new Graphics(), stars = new Graphics();
  ground.rect(0, 0, w * TILE, h * TILE).fill({ color: DEEP, alpha: .75 });
  for (let x = 1; x < w; x++) lines.moveTo(x * TILE, 0).lineTo(x * TILE, h * TILE);
  for (let y = 1; y < h; y++) lines.moveTo(0, y * TILE).lineTo(w * TILE, y * TILE);
  lines.stroke({ width: 3, color: PAPER, alpha: .09 });
  for (let y = STEP; y < h; y += STEP) for (let x = STEP; x < w; x += STEP) stars.star(x * TILE, y * TILE, 4, 17, 3);
  stars.fill({ color: PAPER, alpha: .4 });
  stars.rect(0, 0, w * TILE, h * TILE).stroke({ width: 5, color: PAPER, alpha: .5 });
  for (const x of [0, w]) for (const y of [0, h]) stars.star(x * TILE, y * TILE, 4, 60, 9);
  stars.fill(PAPER);
  const style = { fontFamily: "Chakra Petch, sans-serif", fontSize: 44, fontWeight: "600", fill: PAPER, letterSpacing: 4 } as const;
  const label = new Text({ text: `${t("YARD")} ${w} × ${h}`, style });
  label.alpha = .6;
  label.position.set(8, h * TILE + 40);
  board.addChild(ground, lines, stars, label);
  return board;
}

/** A small sign: a crew member, crossed out. */
export function drawNoAccess() {
  const sign = new Graphics().circle(0, 0, 40).fill(INK).circle(0, 0, 33).fill(PAPER);
  sign.circle(0, -15, 8).fill(INK);
  sign.moveTo(0, -5).lineTo(0, 7).lineTo(-8, 21).moveTo(0, 7).lineTo(8, 21).moveTo(-12, 1).lineTo(12, 1);
  sign.stroke({ width: 7, color: INK, cap: "round", join: "round" });
  return sign.moveTo(-21, -21).lineTo(21, 21).stroke({ width: 8, color: ALERT }).circle(0, 0, 30).stroke({ width: 8, color: ALERT });
}
