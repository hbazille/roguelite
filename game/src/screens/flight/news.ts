import type { LiveEvent } from "../../sim/live";
import { t } from "../../text";

/** What an event tells the player, or nothing when it does not matter. */
export function newsOf(event: LiveEvent): string | undefined {
  switch (event.type) {
    case "shot down": return t("A drone shot down a rocket");
    case "shield ionized": return t("Ions turned off a level of the shield");
    case "immune": return t("The reactor is immune to ions and hacking");
    case "dead": return t("{name} is dead", { name: event.member.name });
    case "dodged": return t("The ship dodged a rocket");
    case "grounded": return t("The ship can no longer jump");
    case "hacked": return t("{name} hacked", { name: event.machine.object.name });
    case "fire": return t("Fire on board");
    case "breach": return t("Breach: the air is leaking");
    case "damaged": return t("{name} damaged: repair it", { name: event.machine.object.name });
    case "broken": return t("{name} broken", { name: event.machine.object.name });
    case "set aside": return t("{name}: no floor left, in the reserve", { name: event.machine.object.name });
    case "resisted": return t("A rocket got through the drones");
    case "lost": return t("A tile is lost");
    default: return undefined;
  }
}
