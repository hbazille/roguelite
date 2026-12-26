/**
 * How a ship lives: energy, actions, shield, damage. The plan of the ship (sim/ship) never changes here.
 * launch() brings it to life; then it only changes by step(), give(), hit() and repair(). Drawn by view/live.
 */
export { BEAM, hasAction, SALVO, whyIdle } from "./action";
export { chance, pickOne } from "./chance";
export { Clock } from "./clock";
export { floorShareOf, ignite, landingOf, repair, sweepOf } from "./damage";
export { crewFor, isHealed, NAMES, type Post, postsOf, roomFor } from "./crew";
export { defeatOf, isBlownUp } from "./defeat";
export { approach, type Coming, hit } from "./defense";
export { type Drive, driveOf, jumpIn } from "./drive";
export { droneShareOf, dronesOf } from "./drones";
export { energyOf, hasSwitch, isDamaged, isImmune, isSwitchedOn, isWorking, levelOf, levelsWon, specNow, type Status, statusOf, totalOf } from "./energy";
export { hack, hackReach, type HackTarget } from "./hacking";
export { stepUp } from "./gauge";
export { airOf, holdOf, reachOf } from "./hazards";
export { isAlive } from "./health";
export { type Cargo, cargoOf, fill, ITEMS, slotsFor, slotsOf, stockOf, store, take } from "./hold";
export { launch } from "./launch";
export { type Barrier, type LiveEvent, type LiveShip, type Machine, type Member, takeEvents, type Task, type Tile } from "./live";
export { memberAt, placeOf } from "./place";
export { isBlocked, shieldOf } from "./shield";
export { lacksOf, shownStates } from "./show";
export { Sight, sightOf } from "./sight";
export { give, type Order, STEP, step } from "./step";
export { isHeld, isStanding, machineAt, remainsOf, wreckOf } from "./tiles";
export { doorsInUse } from "./walk";
export { jobAt } from "./work";
