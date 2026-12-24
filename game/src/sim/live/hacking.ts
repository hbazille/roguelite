import combat from "../../data/combat.json";
import { totalOf } from "./energy";
import type { LiveShip } from "./live";
import { isHeld } from "./tiles";

/** What a hacker takes control of: a door, by edgeKey(), or a machine, by index. */
export type HackTarget = { door: string } | { machine: number };

/** How far a hacker goes in a ship: its strength, without that of the ship. At 1, the doors; at 2, also one machine; at 3, two machines... */
export const hackReach = (live: LiveShip, strength: number) => Math.max(0, strength - totalOf(live, "hacks"));

/** One action of the hacking station of another ship. Returns why it is refused, or nothing. */
export function hack(live: LiveShip, strength: number, target: HackTarget): string | undefined {
  const reach = hackReach(live, strength);
  if (reach < 1) return "Its hacking station holds";
  if ("door" in target) return turnDoor(live, target.door);
  const machine = live.machines[target.machine]!, held = live.machines.filter((m) => m.state.hacked > 0 && m !== machine).length;
  if (reach < 2) return "Only strong enough for the doors";
  if (held >= reach - 1) return `Cannot hold more than ${reach - 1} ${reach === 2 ? "machine" : "machines"}`;
  if (machine.state.structure <= 0) return `${machine.object.name}: broken`;
  machine.state.hacked = combat.hackSeconds;
  live.events.push({ type: "hacked", machine });
  return undefined;
}

/** Opens a door, or closes it. Returns why it is refused, or nothing. */
export function turnDoor(live: LiveShip, name: string): string | undefined {
  const barrier = live.barriers.get(name);
  if (barrier?.upgrade.type !== "door") return "Not a door";
  if (!isHeld(live, barrier)) return "Nothing left here";
  barrier.state.open = !barrier.state.open;
  live.events.push({ type: "door", barrier });
  return undefined;
}
