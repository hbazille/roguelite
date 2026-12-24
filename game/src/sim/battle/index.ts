/**
 * Two living ships that fight: aims, shots on their way, victory. The game commands a ship with the same orders as the player.
 * startBattle(), then only stepBattle() and giveIn(). Each ship lives by the rules of sim/live.
 */
export {
  type Aim, type Battle, type BattleOrder, type End, type Fighter, type Flight, giveIn, needsAim, type Ransom, type Spoils, startBattle,
} from "./battle";
export { gainsOf, isBeaten, spoilsOf } from "./spoils";
export { stepBattle } from "./step";
