import rules from "../../data/run.json";
import normalShip from "../../data/starterShip.json";
import easyShip from "../../data/starterShipEasy.json";
import hardShip from "../../data/starterShipHard.json";
import type { Cargo } from "../live";
import type { Ship } from "../ship";

/** What a run starts with. The enemies are the same for all. */
export interface Difficulty {
  id: string;
  name: string;
  about: string;
  ship: Ship;
  /** Money and scrap. The ammunition is the same for all. */
  goods: Cargo;
}

const { easy, normal, hard } = rules.difficulties;

/** The one of everything that does not choose. */
export const NORMAL: Difficulty = { id: "normal", ...normal, ship: normalShip as Ship };

/** From the easiest to the hardest. */
export const DIFFICULTIES: readonly Difficulty[] = [
  { id: "easy", ...easy, ship: easyShip as Ship },
  NORMAL,
  { id: "hard", ...hard, ship: hardShip as Ship },
];
