import type { LiveEvent } from "../../sim/live";

/** What an event tells the player, or nothing when it does not matter. */
export function newsOf(event: LiveEvent): string | undefined {
  switch (event.type) {
    case "shot down": return "A drone shot down a rocket";
    case "dead": return `${event.member.name} is dead`;
    case "dodged": return "The ship dodged a rocket";
    case "grounded": return "The ship can no longer jump";
    case "hacked": return `${event.machine.object.name} hacked`;
    case "fire": return "Fire on board";
    case "breach": return "Breach: the air is leaking";
    case "broken": return `${event.machine.object.name} broken`;
    case "lost": return "A tile is lost";
    default: return undefined;
  }
}
