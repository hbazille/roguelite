/** The shipyard during a run: the player builds with scrap and the components of the reserve, and buys in the shop. */
import type { Picture } from "../../controls/controls";
import type { Depot } from "./depot";
import { reservePanel } from "./reservePanel";
import { shopPanel } from "./shopPanel";
import { storagePanel } from "./storagePanel";
import "./trip.css";

export { Depot } from "./depot";

/** The panels that a run adds: the storage on the left, then the reserve and the shop, in the middle once their button is pressed. */
export const tripPanels = (depot: Depot, picture: Picture) =>
  ({ storage: storagePanel(depot), reserve: reservePanel(depot, picture), shop: shopPanel(depot, picture) });
