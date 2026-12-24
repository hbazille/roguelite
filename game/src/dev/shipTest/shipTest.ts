import { openFlight } from "../../screens/flight/flight";
import type { Cleanup, Screen } from "../../screens/screen";
import { launch } from "../../sim/live";
import { loadCatalog } from "../../view/objects";
import { loadShip } from "../savedShip";
import { attackPanel } from "./attack";

/** Enough rockets to fill every storage. */
const CARGO = Array<string>(200).fill("rocket");

/** The ship of the editor, alive, with an attacker in the hand of the player. */
export const shipTest: Screen = async (root) => {
  const catalog = await loadCatalog(), ship = loadShip(catalog.objects);
  let close: Cleanup | undefined, visit = 0;
  async function start() {
    const current = ++visit;
    close?.();
    close = undefined;
    root.replaceChildren();
    // Each time another chance: a fire does not always start at the same shot.
    const done = await openFlight(root, {
      catalog,
      live: launch(ship, catalog.objects, CARGO, Date.now() % 1e9),
      title: "Ship test",
      exit: { label: "Shipyard", href: "#/dev/ship" },
      restart: () => void start(),
      tools: (helm) => attackPanel(helm),
    });
    if (current === visit) close = done;
    else done();
  }
  await start();
  return () => {
    visit++;
    close?.();
  };
};
