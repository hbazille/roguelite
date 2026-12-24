import { openRun } from "../../screens/run/run";
import { openSeries, type Screen } from "../../screens/screen";
import type { Objects } from "../../sim/objects";
import { canRunDry, FOES, RANDOM_SHIP, randomShip, slotsOn, startRun, whyGrounded } from "../../sim/run";
import type { Ship } from "../../sim/ship";
import { choice, el } from "../../ui";
import { type Catalog, loadCatalog } from "../../view/objects";
import { Fleet } from "../fleet";
import { replay } from "../replay";
import "../../screens/controls/plates.css";
import "./battle.css";

/** The jump where the next run starts, kept from a run to the next one. */
let first = 0;
/** The last run was made with a random ship. */
let wasRandom = false;

/** A draft of the game: choose a ship of the fleet, or leave it to chance, then a whole run with it. */
export const battle: Screen = async (root) => {
  const catalog = await loadCatalog(), fleet = new Fleet(catalog.objects);
  return replay(root, async (restart) => {
    const series = openSeries(root);
    const start = (ship: Ship) => {
      const run = startRun(ship, catalog.objects, Date.now() % 1e9, first);
      void series.show(() => openRun(root, { catalog, run, exit: { label: "Development", href: "#/dev" }, over: restart }));
    };
    root.append(startPanel(catalog, fleet, start));
    return series.close;
  });
};

/** The value of the random ship in the list. The others are places in the fleet. */
const RANDOM = "random";

/** A list to choose a ship: made by chance, or one of the fleet, as it was saved. Those that cannot leave say why. */
function shipList({ ships, index }: Fleet, objects: Objects) {
  const refusals = ships.map(({ ship }) => whyGrounded(ship, objects));
  const options = ships.map(({ name }, i) => {
    const refused = refusals[i];
    return el("option", { value: String(i), disabled: !!refused }, refused ? `${name} (${refused.toLowerCase()})` : name);
  });
  const list = el("select", {}, el("option", { value: RANDOM }, "Random ship"), ...options);
  list.setAttribute("aria-label", "Ship");
  list.value = wasRandom || refusals[index] ? RANDOM : String(index);
  return list;
}

function factsOf({ ship, draft }: Fleet["chosen"], objects: Objects): string {
  const slots = slotsOn(ship, objects), storage = slots ? `${slots} storage slots` : "no storage: it cannot take anything";
  const advice = canRunDry(ship, objects) ? ". Add a laser: it never lacks missiles" : "", unsaved = draft ? ". Its last changes are not saved" : "";
  return `${ship.tiles.length} tiles, ${ship.components.length} machines, ${storage}${advice}${unsaved}`;
}

/** Before a run: its ship, and its first enemy. */
function startPanel({ objects }: Catalog, fleet: Fleet, start: (ship: Ship) => void) {
  const list = shipList(fleet, objects), facts = el("small"), jumps = el("div", { className: "first" });
  const describe = () => {
    const { size, tier } = RANDOM_SHIP;
    facts.textContent = list.value === RANDOM ? `${size}, tier ${tier}, another one each time` : factsOf(fleet.ships[Number(list.value)]!, objects);
  };
  list.onchange = describe;
  describe();
  const leave = () => {
    wasRandom = list.value === RANDOM;
    if (!wasRandom) fleet.choose(Number(list.value));
    start(wasRandom ? randomShip(objects, Date.now() % 1e9) : fleet.chosen.ship);
  };
  const pick = (i: number) => {
    first = i;
    const { size, tier } = FOES[i]!;
    jumps.replaceChildren(el("span", {}, "First enemy"), choice(FOES.map((_, n) => [n, String(n + 1)]), i, pick), el("small", {}, `${size}, tier ${tier}`));
  };
  pick(first);
  return el("main", { className: "plates takeoff" }, el("div", { className: "plate" },
    el("a", { className: "back", href: "#/dev" }, "← Development"), el("h1", {}, "Choose your ship"),
    el("div", { className: "vessel" }, list, facts), jumps, el("button", { className: "trial", onclick: leave }, "Start")));
}
