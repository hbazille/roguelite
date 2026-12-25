import { hit, isStanding } from "../../../sim/live";
import { type Edge, edgeKey, type Position } from "../../../sim/ship";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { isRunning, sendTo, switchOf } from "./flying";
import { doorOf, placesOf } from "../plans";

export const hazards: Chapter = {
  id: "hazards", name: t("Fire and air"), on: "flight", about: ["life_extinguisher", "life_oxygen"],
  remember: t("A closed room keeps its air, and its troubles, to itself."),
  steps: (helm) => {
    const { live, clock } = helm, edge = doorOf("hazards"), airlock = doorOf("hazards", "airlock"), [hole] = placesOf("hazards", "hole") as [Position];
    const isOpen = (door: Edge) => live.barriers.get(edgeKey(door))!.state.open;
    const burning = () => [...live.tiles.values()].filter((tile) => tile.state.fire > 0).map((tile) => tile.position);
    const ignite = (name: string) => () => {
      for (const tile of placesOf("hazards", name)) hit(live, { look: "laser", beam: true, damage: 1, fire: 1, ignoresShield: true }, tile);
    };
    /** Someone is on the way, but time stands still. */
    const isWaiting = () => !clock.speed && live.crew.some((m) => m.state.path.length);
    return [
      {
        text: t("Fire! Press Space to stop time."), why: t("You can still give orders."),
        begin: ignite("fire"), isDone: () => !clock.speed, show: () => ({ click: ".pause", own: { tiles: burning() } }),
      },
      {
        text: t("Send someone to the flames, then press Space again."), why: t("A fire burns the machines, and spreads."),
        isDone: () => !burning().length, show: () => isWaiting() ? { click: ".pause" } : sendTo(helm, burning()),
      },
      {
        text: t("Two more fires: switch the extinguisher on."), why: t("It puts out the fires around it. A better one reaches further."),
        begin: ignite("fires"), isDone: () => !burning().length,
        show: () => isRunning(live, "life_extinguisher") ? {} : switchOf("life_extinguisher"),
      },
      {
        text: t("Close the inner door of the burning room, then open the one in the hull."),
        why: t("Without air, a fire goes out. The closed door keeps the air of the ship."),
        begin: ignite("room"), isDone: () => !burning().length,
        show: () => isOpen(edge) ? { own: { edge } } : isOpen(airlock) ? {} : { own: { edge: airlock } },
      },
      {
        text: t("A tile is lost: send someone to lay it again."),
        why: t("Without air, the crew gets hurt. The oxygen generator then fills the room."),
        begin: () => hit(live, { look: "rocket", damage: live.tiles.get(hole.join())!.max, breaksFloor: true, ignoresShield: true }, hole),
        isDone: () => isStanding(live, hole), show: () => sendTo(helm, [hole]),
      },
    ];
  },
};
