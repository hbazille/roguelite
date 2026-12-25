/** The shipyard during a run: the player builds with the storage of the ship, and buys in the shop. */
import type { Picture } from "../../controls/controls";
import type { Carry } from "../panels/partCard";
import type { Depot } from "./depot";
import { reservePanel } from "./reservePanel";
import { shopPanel } from "./shopPanel";
import { storagePanel } from "./storagePanel";
import "./trip.css";

export { Depot } from "./depot";

/** The panels that a run adds: the storage on the left, then the reserve and the shop, in the middle once their button is pressed. */
export const tripPanels = (depot: Depot, shown: { picture: Picture; carry: Carry }, depart: () => void) =>
  ({ storage: storagePanel(depot, shown), reserve: reservePanel(depot, shown.picture, depart), shop: shopPanel(depot, shown.picture) });
