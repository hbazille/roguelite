import combat from "../../data/combat.json";
import { isImmune, levelOf, totalOf } from "./energy";
import type { LiveShip } from "./live";
import { isHeld } from "./tiles";
import { t } from "../../text";

/** What a hacker takes control of: a door, by edgeKey(), or a machine, by index. */
export type HackTarget = { door: string } | { machine: number };

/** How far a hacker goes in a ship: its strength, without the defense of the ship. At 1, the doors; at 2, also one level of a machine; at 3, two levels... */
export const hackReach = (live: LiveShip, strength: number) => Math.max(0, strength - totalOf(live, "hacks") - totalOf(live, "firewall"));

/** One action of the hacking station of another ship. Returns why it is refused, or nothing. */
export function hack(live: LiveShip, strength: number, target: HackTarget): string | undefined {
  const reach = hackReach(live, strength);
  if (reach < 1) return t("Its defense holds");
  if ("door" in target) return turnDoor(live, target.door);
  const machine = live.machines[target.machine]!, held = live.machines.reduce((sum, m) => sum + m.state.hacked.length, 0);
  if (isImmune(machine)) {
    live.events.push({ type: "immune", position: machine.tiles[0]!.position });
    return t("The reactor is immune to ions and hacking");
  }
  if (reach < 2) return t("Only strong enough for the doors");
  if (held >= reach - 1) return reach === 2 ? t("Cannot hold more than 1 level") : t("Cannot hold more than {count} levels", { count: reach - 1 });
  if (machine.state.structure <= 0) return t("{name}: {text}", { name: machine.object.name, text: t("broken") });
  if (levelOf(machine) <= 0) return t("{name} has no level left", { name: machine.object.name });
  machine.state.hacked.push(combat.hackSeconds);
  live.events.push({ type: "hacked", machine });
  return undefined;
}

/** Opens a door, or closes it. Returns why it is refused, or nothing. */
export function turnDoor(live: LiveShip, name: string): string | undefined {
  const barrier = live.barriers.get(name);
  if (barrier?.upgrade.type !== "door") return t("Not a door");
  if (!isHeld(live, barrier)) return t("Nothing left here");
  barrier.state.open = !barrier.state.open;
  live.events.push({ type: "door", barrier });
  return undefined;
}
