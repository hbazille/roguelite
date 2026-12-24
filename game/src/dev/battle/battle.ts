import { openRun } from "../../screens/run/run";
import { openSeries, type Screen } from "../../screens/screen";
import { canRunDry, FOES, slotsOn, startRun, whyGrounded } from "../../sim/run";
import { choice, el } from "../../ui";
import { type Catalog, loadCatalog } from "../../view/objects";
import { Fleet } from "../fleet";
import { replay } from "../replay";
import "../../screens/controls/plates.css";
import "./battle.css";

/** The jump where the next run starts, kept from a run to the next one. */
let first = 0;

/** A draft of the game: choose a ship of the fleet, then a whole run with it. */
export const battle: Screen = async (root) => {
  const catalog = await loadCatalog(), fleet = new Fleet(catalog.objects);
  return replay(root, async (restart) => {
    const series = openSeries(root);
    const start = () => {
      const run = startRun(fleet.chosen.ship, catalog.objects, Date.now() % 1e9, first);
      void series.show(() => openRun(root, { catalog, run, exit: { label: "Development", href: "#/dev" }, over: restart }));
    };
    root.append(startPanel(catalog, fleet, start));
    return series.close;
  });
};

/** The ships of the fleet as they were saved, and why some of them cannot leave. */
function startPanel({ objects }: Catalog, fleet: Fleet, start: () => void) {
  const ships = fleet.ships.map(({ name, ship, draft }, i) => {
    const refused = whyGrounded(ship, objects), slots = slotsOn(ship, objects);
    const storage = slots ? `${slots} storage slots` : "no storage: it cannot take anything";
    const advice = canRunDry(ship, objects) ? ". Add a laser: it never lacks missiles" : "";
    const facts = refused ?? `${ship.tiles.length} tiles, ${ship.components.length} machines, ${storage}${advice}`;
    const unsaved = draft ? ". Its last changes are not saved" : "";
    const take = () => {
      fleet.choose(i);
      start();
    };
    return el("button", { className: "vessel", disabled: !!refused, onclick: take }, el("b", {}, name), el("small", {}, facts, unsaved));
  });
  const jumps = el("div", { className: "first" });
  const pick = (i: number) => {
    first = i;
    const { size, tier } = FOES[i]!;
    jumps.replaceChildren(el("span", {}, "First enemy"), choice(FOES.map((_, n) => [n, String(n + 1)]), i, pick), el("small", {}, `${size}, tier ${tier}`));
  };
  pick(first);
  return el("main", { className: "plates takeoff" }, el("div", { className: "plate" },
    el("a", { className: "back", href: "#/dev" }, "← Development"), el("h1", {}, "Choose your ship"),
    el("div", { className: "vessels" }, ...ships), jumps));
}
