import type { GameObject } from "../../sim/objects";
import { t } from "../../text";
import { el } from "../../ui";
import { tiles } from "./facts";

/** The tiles that a component takes, to see where it can go: full in the ship, empty in space. All are at the same scale. */
export function shapeOf({ tiles: cells = [] }: GameObject): HTMLElement {
  const count = (type: string) => cells.filter((cell) => cell.type === type).length, outside = count("space");
  const shape = el("div", { className: "shape" }, ...cells.map(({ x, y, type }) => {
    const cell = el("i", { className: type });
    cell.style.gridArea = `${y + 1} / ${x + 1}`;
    return cell;
  }));
  shape.title = t("Takes {tiles} of the ship", { tiles: tiles(count("ship")) });
  if (outside) shape.title += `. ${t("Needs {tiles} of space in front", { tiles: tiles(outside) })}`;
  shape.setAttribute("role", "img");
  shape.setAttribute("aria-label", shape.title);
  return shape;
}
