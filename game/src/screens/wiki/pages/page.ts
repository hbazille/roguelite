import { TIERS } from "../../../sim/objects";

/** The first column says what each row is about. */
export interface Table { head: string[]; rows: string[][] }

export interface Section {
  title: string;
  /** One rule in each. */
  lines?: string[];
  table?: Table;
}

/** A subject of the rules. Its numbers always come from the data: nothing to change here when the balance does. */
export interface Page {
  /** The component it is about, or the name of the subject. Also its address. */
  id: string;
  /** In one or two sentences. */
  about: string;
  sections: Section[];
  /** How to play it well. */
  tips?: string[];
  /** Other pages to read with this one, by id. */
  see: string[];
}

/** A subject that is not a component: it has no name in the catalog. */
export interface ShipPage extends Page {
  name: string;
  image: () => SVGSVGElement;
}

/** T1 to T4, as the names of the columns or of the rows. */
export const TIER_NAMES = TIERS.map((tier) => `T${tier}`);

/** One value for each tier, in a row. */
export const row = (name: string, valueOf: (tier: number) => string | number) => [name, ...TIERS.map((tier) => String(valueOf(tier)))];
