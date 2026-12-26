/**
 * A run: battle, spoils, building, shop, jump, then another battle. Each function gives a new run and leaves the old one as it is.
 * startRun(), then nextBattle(), afterBattle(), what the player does at the stop, and leave(), again and again.
 */
export type { Offer, Run } from "./run";
export { DIFFICULTIES, type Difficulty, NORMAL } from "./difficulty";
export { afterBattle, FOES, nextBattle, FIRST_SHIP, type Start, startRun } from "./trip";
export { claim, type Reward } from "./spoils";
export { build, PRICES, stockAfter, whyNotBuild } from "./build";
export { abandon, isFull, RESERVE_SIZE, slotsOn, stockUp, surplusOf, takenIn, throwAway } from "./hold";
export { buy, whyNotBuy } from "./shop";
export { pack, type Packed, type Stop, unpack } from "./save";
export { canRunDry, castOff, leave, whyGrounded, whyNotLeave } from "./jump";
