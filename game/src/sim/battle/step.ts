import combat from "../../data/combat.json";
import { BEAM, defeatOf, hack, hit, jumpIn, landingOf, SALVO, step, STEP, takeEvents, totalOf } from "../live";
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
    const { index, object } = event.machine, at = aims.get(index), before = salvos.get(index) ?? 0;
    if (!at) continue;
    if ("position" in at) {
      if (event.type !== "shot") continue;
      const left = (event.shot.beam ? BEAM : event.shot.flight ?? combat.flightSeconds) + before * SALVO;
      battle.flights.push({ by, shot: event.shot, tier: object.tier ?? 1, aim: at, left });
      salvos.set(index, before + 1);
    } else if (event.type === "hack") hack(foe, totalOf(live, "hacks"), at);
  }
}

/** Shots move on, and hit when they arrive. A weapon with nothing left to hit on its line waits for another target. */
function land(battle: Battle) {
  for (const flight of battle.flights) {
    flight.left -= STEP;
    if (flight.left <= 0) hit(battle.fighters[1 - flight.by]!.live, flight.shot, flight.aim.position, flight.aim.toward);
  }
  battle.flights = battle.flights.filter((f) => f.left > 0);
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
