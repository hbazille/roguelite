import { COMMAND } from "./command";
import { LIFE } from "./life";
import { MACHINES } from "./machines";
import type { Page, ShipPage } from "./page";
import { SHIP } from "./ship";
import { WEAPONS } from "./weapons";

/** What the player can read. A component without a page is refused by tests/wiki.test.ts. */
export const SHIP_PAGES: readonly ShipPage[] = [...SHIP, ...LIFE];
/** One page for each component, in the order of the menu inside its family. */
export const COMPONENT_PAGES: readonly Page[] = [...WEAPONS, ...MACHINES, ...COMMAND];
export type { Page, Section, ShipPage, Table } from "./page";
