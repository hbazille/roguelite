import type { CatalogFile } from "../../../sim/objects";
import { el } from "../../../ui";
import type { Helm } from "../helm";
import { hold, people } from "./people";
import { unit } from "./unit";

/** Left side: the crew, what the ship keeps, then every machine by family. */
export function units(helm: Helm, families: CatalogFile["families"], canFill: boolean) {
  const crew = people(helm), stock = hold(helm, canFill);
  const rows = helm.live.machines.map((machine) => ({ machine, ...unit(helm, machine) }));
  const groups = Object.entries(families).flatMap(([id, { name, color }]) => {
    const own = rows.filter((r) => r.machine.object.family === id);
    if (!own.length) return [];
    const group = el("section", {}, el("h2", {}, name), el("ul", {}, ...own.map((r) => r.root)));
    group.style.setProperty("--family", color);
    return [group];
  });
  return {
    root: el("aside", { className: "plate units" }, el("div", { className: "scroll" }, crew.root, stock.root, ...groups)),
    update: () => [crew, stock, ...rows].forEach((r) => r.update()),
  };
}
