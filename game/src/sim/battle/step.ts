import combat from "../../data/combat.json";
import { approach, BEAM, defeatOf, hack, jumpIn, landingOf, SALVO, step, STEP, takeEvents, totalOf } from "../live";
import type { Battle } from "./battle";
import { command } from "./captain";
import { spoilsOf } from "./spoils";
import { t } from "../../text";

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
  if (!battle.end && fled >= 0) battle.end = { fled, reason: t("Jumped away") };
}

/** Reads what a ship did, and sends it to the other one. */
function collect(battle: Battle, by: number) {
  const { live, aims, events } = battle.fighters[by]!, foe = battle.fighters[1 - by]!.live, salvos = new Map<number, number>();
  for (const event of takeEvents(live)) {
    events.push(event);
    if (event.type !== "shot" && event.type !== "hack") continue;
    const { index } = event.machine, at = aims.get(index), before = salvos.get(index) ?? 0;
    if (!at) continue;
    if ("position" in at) {
      if (event.type !== "shot") continue;
      const left = (event.shot.beam ? BEAM : event.shot.flight ?? combat.flightSeconds) + before * SALVO;
      battle.flights.push({ by, shot: event.shot, tier: event.tier, aim: at, left });
      salvos.set(index, before + 1);
    } else if (event.type === "hack") hack(foe, totalOf(live, "hacks"), at);
  }
}

/** Shots move on, until they land or something stops them. A weapon with nothing left to hit on its line waits for another target. */
function land(battle: Battle) {
  battle.flights = battle.flights.filter((flight) => {
    flight.left -= STEP;
    return !approach(battle.fighters[1 - flight.by]!.live, flight);
  });
  battle.fighters.forEach(({ live, aims }, by) => {
    const foe = battle.fighters[1 - by]!.live;
    for (const [index, at] of aims) {
      const machine = live.machines[index]!, { shot } = machine.spec;
      if (!("position" in at) || !shot || landingOf(foe, shot, at.position, at.toward).length) continue;
      aims.delete(index);
      machine.state.auto = false;
    }
  });
}
