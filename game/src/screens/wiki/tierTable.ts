import run from "../../data/run.json";
import { type GameObject, idOf, type Objects, objectOf, TIERS } from "../../sim/objects";
import { t } from "../../text";
import { el } from "../../ui";
import { type Picture, tierBadge } from "../controls/controls";
import { factsOf } from "../controls/facts";
import { scaleFor } from "../controls/objectCard";
import { shapeOf } from "../controls/shape";

/** One shape of a component in its four tiers: at the same tier, the others are worth the same. */
export const tiersOf = (objects: Objects, component: string) => TIERS.map((tier) => objectOf(objects, idOf(`${component}_v1`, tier)));

/** The facts that every tier has, with their values. One whose name changes with the tier cannot be compared: the page explains it. */
export function comparedFacts(tiers: GameObject[]): string[][] {
  const facts = tiers.map((tier) => new Map(factsOf(tier)));
  return [...facts[0]!.keys()].filter((name) => facts.every((list) => list.has(name))).map((name) => [name, ...facts.map((list) => list.get(name)!)]);
}

/** What each tier of a component looks like, takes and does: a column for each. Their images must be loaded. */
export function tierTable(tiers: GameObject[], picture: Picture): HTMLTableElement {
  const count = ({ tiles = [] }: GameObject, type: string) => tiles.filter((tile) => tile.type === type).length;
  const rows = comparedFacts(tiers);
  rows.push([t("Tiles taken"), ...tiers.map((tier) => String(count(tier, "ship")))]);
  if (tiers.some((tier) => count(tier, "space"))) rows.push([t("In space"), ...tiers.map((tier) => String(count(tier, "space")))]);
  rows.push([t("Price in the shop"), ...tiers.map(({ tier = 1 }) => String(run.shop.components.pricePerTier * tier))]);
  const scale = scaleFor(tiers) * 1.5;
  return el("table", { className: "by-tier" },
    el("thead", {}, el("tr", {}, el("td"), ...tiers.map((object) =>
      el("th", {}, el("div", {}, picture(object, scale), el("span", {}, tierBadge(object.tier), shapeOf(object))))))),
    el("tbody", {}, ...rows.map(([name, ...values]) => el("tr", {}, el("th", {}, name!), ...values.map((value) => el("td", {}, value))))));
}
