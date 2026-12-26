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

/** The facts one after the other, on a line: those that change are brighter. */
export const inLine = (facts: Fact[], isChanged: (fact: Fact) => boolean = () => false) =>
  el("dl", {}, ...facts.map((fact) => el("div", { className: isChanged(fact) ? "changed" : "" }, el("dt", {}, fact[0]), el("dd", {}, fact[1]))));

/** The same in two lines, without any picture. `own`: the one that the player already has, or nothing if it has none, to say what changes. */
export function briefOf(object: GameObject, compared?: { own?: GameObject }) {
  const own = compared?.own, before = new Map(own && factsOf(own));
  const isChanged = ([name, value]: Fact) => before.has(name) && before.get(name) !== value;
  const facts = factsOf(object).map((fact): Fact => [fact[0], isChanged(fact) ? `${before.get(fact[0])} → ${fact[1]}` : fact[1]]);
  const yours = own ? [t("Yours:"), tierBadge(own.tier), shapeOf(own)] : [t("You have none yet")];
  return [
    el("header", {}, el("b", {}, object.name), tierBadge(object.tier), shapeOf(object), ...(compared ? [el("span", { className: "yours" }, ...yours)] : [])),
    inLine(facts, ([name, value]) => before.has(name) && before.get(name) !== value),
  ];
}
