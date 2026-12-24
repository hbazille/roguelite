import starterShip from "../data/starterShip.json";
import type { Objects } from "../sim/objects";
import { readShip, type Ship } from "../sim/ship";

const KEY = "last-hope.dev.ship";

/** The ship on which the development modules work, kept in the browser. */
export const loadShip = (objects: Objects): Ship => readShip(localStorage.getItem(KEY) ?? "", objects) ?? starterShip as Ship;
export const saveShip = (ship: Ship) => localStorage.setItem(KEY, JSON.stringify(ship));
