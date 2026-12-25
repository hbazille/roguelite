import { cellsOf, type Side, SIDES } from "../../../sim/ship";
import { t } from "../../../text";
import { el, press } from "../../../ui";
import { TILE } from "../../../view/objects";
import { icon } from "../../controls/icons";
import type { Deck } from "../deck";
import type { Aiming } from "./aiming";

/** Where a rocket comes from, for each side it flies to: the bow is at the top. */
const FROM: Record<Side, string> = { south: t("From the front"), west: t("From the right"), north: t("From the back"), east: t("From the left") };
/** Half of a button, and the room around it, in pixels. */
const RADIUS = 21, ROOM = 5;

/** Around the enemy, once a tile is chosen for a rocket: one arrow for each side it can come from. The player clicks one of them. */
export function sidePicker(aiming: Aiming, choose: (toward: Side) => void) {
  const buttons = SIDES.map((side) => {
    const button = el("button", { className: `from ${side}`, title: FROM[side], onclick: () => choose(side) }, icon("arrow"));
    button.setAttribute("aria-label", FROM[side]);
    button.onpointerenter = button.onfocus = () => { aiming.toward = side; };
    button.onpointerleave = () => { aiming.toward = undefined; };
    return { side, button };
  });
  const root = el("div", { className: "from-sides", hidden: true }, ...buttons.map((b) => b.button));
  return {
    root,
    /** Follows the ship on its view. To call at each frame. */
    update({ live: { ship, machines }, world, app }: Deck) {
      const { tile, toward } = aiming;
      root.hidden = !tile;
      if (!tile) return;
      const cells = [...ship.tiles.map((t) => t.position), ...machines.flatMap((m) => cellsOf(m.object, m.placed).map((c) => [c.x, c.y] as const))];
      const size = TILE * world.scale.x, away = RADIUS + ROOM, { width, height } = app.screen;
      const [left, top] = [0, 1].map((axis) => Math.min(...cells.map((c) => c[axis]!)) * size) as [number, number];
      const [right, bottom] = [0, 1].map((axis) => (Math.max(...cells.map((c) => c[axis]!)) + 1) * size) as [number, number];
      const x = (tile[0] + .5) * size, y = (tile[1] + .5) * size;
      const places: Record<Side, [number, number]> = { south: [x, top - away], north: [x, bottom + away], east: [left - away, y], west: [right + away, y] };
      const inside = (at: number, end: number) => Math.min(end - away, Math.max(away, at));
      for (const { side, button } of buttons) {
        const [px, py] = places[side];
        button.style.left = `${inside(px + world.x, width)}px`;
        button.style.top = `${inside(py + world.y, height)}px`;
        press(button, side === toward);
      }
    },
  };
}
