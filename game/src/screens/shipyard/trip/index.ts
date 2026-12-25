/** The shipyard during a run: the player builds with the storage of the ship, takes the spoils and buys in the shop. */
import type { Picture } from "../../controls/controls";
import type { Carry } from "../panels/partCard";
import type { Depot } from "./depot";
import { shopPanel } from "./shopPanel";
import { storagePanel } from "./storagePanel";
import "./trip.css";

export { Depot } from "./depot";

/** The panels that a run adds: the storage on the left, and the shop in the middle once its button is pressed. */
export const tripPanels = (depot: Depot, shown: { picture: Picture; carry: Carry }) =>
  ({ storage: storagePanel(depot, shown), shop: shopPanel(depot, shown.picture) });
