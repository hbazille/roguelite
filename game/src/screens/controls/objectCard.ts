import type { GameObject } from "../../sim/objects";
import { t } from "../../text";
import { el } from "../../ui";
import { type Picture, tierBadge } from "./controls";
import { type Fact, factsOf, list } from "./facts";
import { shapeOf } from "./shape";

/** The same scale for all, as large as the largest allows. */
export const scaleFor = (objects: GameObject[]) => Math.min(40, 72 / Math.max(...objects.flatMap((o) => o.size!)));

/** Size of the pictures of a large card, compared with those of the small ones. */
const LARGE = 1.6;

const headOf = (object: GameObject, picture: Picture) => [
  el("div", { className: "shown" }, picture(object, scaleFor([object]) * LARGE), shapeOf(object)),
  el("header", {}, el("b", {}, object.name), tierBadge(object.tier)),
];

/** What a large card says about a component: its picture, the tiles it takes, its name and tier, its facts. */
export const aboutObject = (object: GameObject, picture: Picture) => [...headOf(object, picture), list(factsOf(object))];

/** The same, beside the one that the player already has: what changes from one to the other. */
export function comparedWith(own: GameObject | undefined, object: GameObject, picture: Picture) {
  if (!own) return [...aboutObject(object, picture), el("div", { className: "yours" }, t("You have none yet"))];
  const before = new Map(factsOf(own));
  const facts = factsOf(object).map(([name, value]): Fact => [name, (before.get(name) ?? value) === value ? value : `${before.get(name)} → ${value}`]);
  return [...headOf(object, picture), list(facts), el("div", { className: "yours" }, t("Yours:"), tierBadge(own.tier), shapeOf(own))];
}
