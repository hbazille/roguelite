import { openFlight } from "../../screens/flight/flight";
import type { Screen } from "../../screens/screen";
import { crewFor, launch } from "../../sim/live";
import { loadCatalog } from "../../view/objects";
import { CARGO, replay } from "../replay";
import { loadShip } from "../savedShip";
import { attackPanel } from "./attack";

/** The ship of the editor, alive, with an attacker in the hand of the player. */
export const shipTest: Screen = async (root) => {
  const catalog = await loadCatalog(), ship = loadShip(catalog.objects);
  return replay(root, (restart) => openFlight(root, {
    catalog, restart,
    // Each time another chance: a fire does not always start at the same shot.
    live: launch(ship, catalog.objects, CARGO, Date.now() % 1e9, crewFor(ship)),
    title: "Ship test",
    exit: { label: "Shipyard", href: "#/dev/ship" },
    tools: attackPanel, canFill: true,
  }));
};
