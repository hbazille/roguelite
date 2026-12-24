import { Container, Graphics, Text } from "pixi.js";
import { BOARD } from "../../sim/ship";
import { ALERT, COPPER, GLASS, INK, PAPER } from "../../view/colors";
import { TILE } from "../../view/objects";

/** The largest ship, as a checkerboard of dark glass. */
export function drawBoard() {
  const [w, h] = BOARD, board = new Container(), dark = new Graphics(), light = new Graphics(), lines = new Graphics();
  dark.rect(0, 0, w * TILE, h * TILE).fill({ color: "#211D38", alpha: .92 });
  for (let y = 0; y < h; y++) for (let x = y % 2; x < w; x += 2) light.rect(x * TILE, y * TILE, TILE, TILE);
  light.fill("#292444");
  for (let x = 1; x < w; x++) lines.moveTo(x * TILE, 0).lineTo(x * TILE, h * TILE);
  for (let y = 1; y < h; y++) lines.moveTo(0, y * TILE).lineTo(w * TILE, y * TILE);
  lines.stroke({ width: 2, color: GLASS, alpha: .1 });
  // Edge of the yard: ink, copper, and glass in the corners.
  const rim = new Graphics().roundRect(-14, -14, w * TILE + 28, h * TILE + 28, 26).stroke({ width: 34, color: INK });
  rim.roundRect(-14, -14, w * TILE + 28, h * TILE + 28, 26).stroke({ width: 18, color: COPPER });
  rim.roundRect(-18, -18, w * TILE + 36, h * TILE + 36, 28).stroke({ width: 4, color: "#F2A06F" });
  for (const [x, y] of [[-14, -14], [w * TILE + 14, -14], [-14, h * TILE + 14], [w * TILE + 14, h * TILE + 14]] as const) {
    rim.circle(x, y, 30).fill(INK).circle(x, y, 23).fill(COPPER).circle(x, y, 13).fill(INK).circle(x, y, 9).fill(GLASS);
  }
  const style = { fontFamily: "Chakra Petch, sans-serif", fontSize: 44, fontWeight: "600", fill: PAPER, letterSpacing: 4 } as const;
  const label = new Text({ text: `YARD ${w} × ${h}`, style });
  label.alpha = .6;
  label.position.set(8, h * TILE + 40);
  board.addChild(dark, light, lines, rim, label);
  return board;
}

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

/** A small sign: a crew member, crossed out. */
export function drawNoAccess() {
  const sign = new Graphics().circle(0, 0, 40).fill(INK).circle(0, 0, 33).fill(PAPER);
  sign.circle(0, -15, 8).fill(INK);
  sign.moveTo(0, -5).lineTo(0, 7).lineTo(-8, 21).moveTo(0, 7).lineTo(8, 21).moveTo(-12, 1).lineTo(12, 1);
  sign.stroke({ width: 7, color: INK, cap: "round", join: "round" });
  return sign.moveTo(-21, -21).lineTo(21, 21).stroke({ width: 8, color: ALERT }).circle(0, 0, 30).stroke({ width: 8, color: ALERT });
}
