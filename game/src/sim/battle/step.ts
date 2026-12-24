import combat from "../../data/combat.json";
import { defeatOf, hack, hit, isStanding, jumpIn, step, STEP, takeEvents, totalOf } from "../live";
import type { Battle } from "./battle";
import { command } from "./captain";
import { spoilsOf } from "./spoils";

/** One step of the two ships, always the same time: see STEP. Nothing moves after the end, nor before the answer to an offer. */
export function stepBattle(battle: Battle) {
  if (battle.end || battle.offer) return;
  const { fighters } = battle;
  fighters.forEach((fighter, by) => {
    if (fighter.isCaptain) command(battle, by);
    if (battle.end) return;
    step(fighter.live);
    collect(battle, by);
  });
  land(battle);
  fighters.forEach((_, by) => collect(battle, by));
  const losers = fighters.map((f) => defeatOf(f.live)), loser = losers.findIndex(Boolean);
  if (loser >= 0) battle.end = { winner: 1 - loser, reason: losers[loser]!, spoils: spoilsOf(fighters[loser]!.live) };
  const fled = fighters.findIndex((f) => jumpIn(f.live) === 0);
  if (!battle.end && fled >= 0) battle.end = { fled, reason: "Jumped away" };
}

/** Reads what a ship did, and sends it to the other one. */
function collect(battle: Battle, by: number) {
  const { live, aims, events } = battle.fighters[by]!, foe = battle.fighters[1 - by]!.live;
  for (const event of takeEvents(live)) {
    events.push(event);
    if (event.type !== "shot" && event.type !== "hack") continue;
    const at = aims.get(event.machine.index);
    if (!at) continue;
    if ("position" in at) {
      if (event.type === "shot") battle.flights.push({ by, shot: event.shot, tier: event.machine.object.tier ?? 1, aim: at, left: combat.flightSeconds });
    } else if (event.type === "hack") hack(foe, totalOf(live, "hacks"), at);
  }
}

/** Shots move on, and hit when they arrive. A weapon whose target is gone waits for another one. */
function land(battle: Battle) {
  for (const flight of battle.flights) {
    flight.left -= STEP;
    if (flight.left <= 0) hit(battle.fighters[1 - flight.by]!.live, flight.shot, flight.aim.position, flight.aim.toward);
  }
  battle.flights = battle.flights.filter((f) => f.left > 0);
  battle.fighters.forEach(({ live, aims }, by) => {
    const foe = battle.fighters[1 - by]!.live;
    for (const [index, at] of aims) if ("position" in at && !isStanding(foe, at.position)) {
      aims.delete(index);
      live.machines[index]!.state.auto = false;
    }
  });
}
