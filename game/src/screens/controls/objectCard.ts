import type { GameObject } from "../../sim/objects";
import { el } from "../../ui";
import { type Picture, tierBadge } from "./controls";
import { factsOf, list } from "./facts";

/** The same scale for all, as large as the largest allows. */
export const scaleFor = (objects: GameObject[]) => Math.min(40, 72 / Math.max(...objects.flatMap((o) => o.size!)));

/** Size of the pictures of a large card, compared with those of the small ones. */
const LARGE = 1.6;

/** What a large card says about a component: its picture, its name and tier, its facts. */
export const aboutObject = (object: GameObject, picture: Picture) => [
  el("div", { className: "shown" }, picture(object, scaleFor([object]) * LARGE)),
  el("header", {}, el("b", {}, object.name), tierBadge(object.tier)), list(factsOf(object)),
];
