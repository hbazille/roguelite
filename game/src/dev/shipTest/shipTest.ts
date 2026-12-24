import { openFlight } from "../../screens/flight/flight";
import type { Screen } from "../../screens/screen";
import { crewFor, launch } from "../../sim/live";
import { loadCatalog } from "../../view/objects";
import { Fleet, shipPicker } from "../fleet";
import { CARGO, replay } from "../replay";
import { attackPanel } from "./attack";

/** A ship of the fleet, alive, with an attacker in the hand of the player. */
export const shipTest: Screen = async (root) => {
  const catalog = await loadCatalog(), fleet = new Fleet(catalog.objects);
  return replay(root, (restart) => openFlight(root, {
    catalog, restart,
    // Each time another chance: a fire does not always start at the same shot.
    live: launch(fleet.chosen.ship, catalog.objects, CARGO, Date.now() % 1e9, crewFor(fleet.chosen.ship)),
    title: shipPicker(fleet, restart),
    exit: { label: "Shipyard", href: "#/dev/ship" },
    tools: attackPanel, canFill: true,
  }));
};
