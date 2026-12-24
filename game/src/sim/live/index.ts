/**
 * How a ship lives: energy, actions, shield, damage. The plan of the ship (sim/ship) never changes here.
 * launch() brings it to life; then it only changes by step(), give(), hit() and repair(). Drawn by view/live.
 */
export { hasAction, isReady, stockOf } from "./action";
export { Clock } from "./clock";
export { hit, landingOf, repair } from "./damage";
export { type Drive, driveOf } from "./drive";
export { dronesOf } from "./drones";
export { energyOf, hasSwitch, isSwitchedOn, isWorking, levelOf, type Status, statusOf, totalOf } from "./energy";
export { hack, hackReach, type HackTarget } from "./hacking";
export { holdOf } from "./hazards";
export { launch } from "./launch";
export { type Barrier, type LiveEvent, type LiveShip, type Machine, takeEvents, type Tile } from "./live";
export { shieldOf } from "./shield";
export { lacksOf, shownStates } from "./show";
export { Sight, sightOf } from "./sight";
export { give, type Order, STEP, step } from "./step";
export { isHeld, isStanding, remainsOf } from "./tiles";
