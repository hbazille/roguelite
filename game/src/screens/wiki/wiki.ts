import { type GameObject, isShared } from "../../sim/objects";
import { t } from "../../text";
import { el } from "../../ui";
import { closeCanvas, openCanvas } from "../../view/canvas";
import { type Catalog, loadCatalog, pictureOf } from "../../view/objects";
import { drawSky } from "../../view/sky";
import { brand } from "../controls/controls";
import { painter } from "../controls/painter";
import { sign } from "../controls/signs";
import type { Screen } from "../screen";
import { articleOf, type Entry } from "./article";
import { COMPONENT_PAGES, SHIP_PAGES } from "./pages";
import { tiersOf } from "./tierTable";
import "../controls/plates.css";
import "./wiki.css";

interface Category { name: string; entries: Entry[] }

/** The ship first, then the families of components, as in the shipyard. */
function categoriesOf({ families, objects }: Catalog): Category[] {
  const components = COMPONENT_PAGES.map((page) => ({ page, tiers: tiersOf(objects, page.id) }));
  const entryOf = ({ page, tiers }: typeof components[number]): Entry => ({ page, tiers, name: tiers[0]!.name, image: () => sign(page.id) });
  const isOf = (family: string, [object]: GameObject[]) => object!.family === family && !isShared(object!);
  return [
    { name: t("Ship"), entries: SHIP_PAGES.map((page) => ({ page, name: page.name, image: page.image, tiers: [] })) },
    ...Object.entries(families).map(([id, { name }]) => ({ name, entries: components.filter(({ tiers }) => isOf(id, tiers)).map(entryOf) })),
  ].filter(({ entries }) => entries.length);
}

/** The rules of the game: a menu by category, and the page that was chosen, or the one of the address. */
export const wiki: Screen = async (root, path) => {
  const categories = categoriesOf(await loadCatalog()), all = categories.flatMap(({ entries }) => entries);
  const stage = el("div", { className: "stage" }), article = el("article"), page = el("main", { className: "page" }, article);
  const buttons = new Map(all.map((entry) => [entry, el("button", { onclick: () => open(entry) }, entry.image(), entry.name)]));
  const menu = el("nav", {}, ...categories.map(({ name, entries }) => el("section", {}, el("h2", {}, name), ...entries.map((e) => buttons.get(e)!))));
  root.append(el("div", { className: "plates wiki" }, stage, el("aside", {}, brand(t("Rules"), { label: t("Title"), href: "#/" }), menu), page));
  const app = await openCanvas(stage), paint = painter(root);
  app.stage.addChild(drawSky());

  function open(entry: Entry) {
    const { id } = entry.page, family = categories.find(({ entries }) => entries.includes(entry))!.name;
    for (const [other, button] of buttons) button.ariaCurrent = other === entry ? "page" : null;
    buttons.get(entry)!.scrollIntoView({ block: "nearest" });
    // The address follows, without opening the screen again.
    history.replaceState(null, "", `#/rules/${id}`);
    void paint(id, entry.tiers, () => {
      article.replaceChildren(...articleOf(entry, { family, picture: (object, scale) => pictureOf(app, object, scale), others: all, open }));
      page.scrollTop = 0;
    });
  }

  open(all.find((entry) => entry.page.id === path) ?? all[0]!);
  return () => closeCanvas(app);
};
