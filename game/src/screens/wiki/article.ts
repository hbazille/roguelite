import type { GameObject } from "../../sim/objects";
import { t } from "../../text";
import { el } from "../../ui";
import type { Picture } from "../controls/controls";
import type { Page, Section, Table } from "./pages";
import { tierTable } from "./tierTable";

/** A page in the menu, with what the catalog says about it. */
export interface Entry {
  page: Page;
  name: string;
  image: () => SVGSVGElement;
  /** The component of the page in each tier. Empty for the other subjects. */
  tiers: GameObject[];
}

const tableOf = ({ head, rows }: Table) => el("table", {},
  el("thead", {}, el("tr", {}, ...head.map((name) => el("th", {}, name)))),
  el("tbody", {}, ...rows.map(([name, ...values]) => el("tr", {}, el("th", {}, name!), ...values.map((value) => el("td", {}, value))))));

const linesOf = (lines: string[]) => el("ul", {}, ...lines.map((line) => el("li", {}, line)));

function sectionOf({ title, lines, table }: Section) {
  const root = el("section", {}, el("h2", {}, title));
  if (lines) root.append(linesOf(lines));
  if (table) root.append(tableOf(table));
  return root;
}

/** Everything about a subject, then where to read more. `open` goes to another page. */
export function articleOf({ page, name, image, tiers }: Entry, { family, picture, others, open }: {
  family: string; picture: Picture; others: Entry[]; open: (entry: Entry) => void;
}): HTMLElement[] {
  const { about, sections, tips, see } = page, parts: HTMLElement[] = [
    el("header", {}, image(), el("div", {}, el("small", {}, family), el("h1", {}, name))),
    el("p", { className: "about-it" }, about),
  ];
  if (tiers.length) parts.push(tierTable(tiers, picture));
  parts.push(...sections.map(sectionOf));
  if (tips) parts.push(el("section", { className: "tips" }, el("h2", {}, t("Tips")), linesOf(tips)));
  const links = see.flatMap((id) => others.filter((entry) => entry.page.id === id))
    .map((entry) => el("button", { className: "plain", onclick: () => open(entry) }, entry.image(), entry.name));
  return [...parts, el("section", { className: "see" }, el("h2", {}, t("See also")), el("div", {}, ...links))];
}
