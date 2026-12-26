import { hit, ignite, isStanding } from "../../../sim/live";
import { type Edge, edgeKey, type Position } from "../../../sim/ship";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { freeHand, isRunning, machineOf, sendTo, switchOf } from "./flying";
import { doorOf, placesOf } from "../plans";

export const hazards: Chapter = {
  id: "hazards", name: t("Fire and air"), on: "flight", about: ["life_extinguisher", "life_oxygen"],
  goal: t("Fire damages the machines, and a hole in the floor lets the air out. This chapter shows how to put out a fire and how to repair a hole."),
  learned: [
    t("Someone without a machine puts out a fire beside them. An extinguisher does it on the tiles around it."),
    t("Walls and closed doors slow down fire, and keep the air in."),
    t("Without air, a fire goes out: close the inner door of the room, then open its door to space."),
    t("When a floor tile is destroyed, the air escapes. The crew can repair the tile."),
  ],
  steps: (helm) => {
    const { live, clock } = helm, edge = doorOf("hazards"), airlock = doorOf("hazards", "airlock"), [hole] = placesOf("hazards", "hole") as [Position];
    const isOpen = (door: Edge) => live.barriers.get(edgeKey(door))!.state.open;
    // The one to click now: the inner one is closed first, or the whole ship would lose its air.
    const nextDoor = () => isOpen(edge) ? edge : isOpen(airlock) ? undefined : airlock;
    const burning = () => [...live.tiles.values()].filter((tile) => tile.state.fire > 0).map((tile) => tile.position);
    // Without a shot, which would also damage the machine.
    const burn = (name: string) => placesOf("hazards", name).forEach((tile) => ignite(live, tile));
    return [
      {
        text: t("The laser is on fire: send someone to put it out, then press the space bar to start time."),
        why: t("Fire damages the machines, hurts the crew, and spreads to the tiles beside it."),
        begin: () => burn("fire"), isDone: () => !burning().length, show: () => sendTo(helm, burning()),
      },
      {
        text: t("Two more fires have started: switch the extinguisher on to put them out."),
        why: t("It puts out all the fires within {count} tiles, without hurting anyone.", { count: machineOf(live, "life_extinguisher").spec.effect!.range }),
        begin: () => burn("fires"), isDone: () => !burning().length,
        show: () => isRunning(live, "life_extinguisher") ? {} : switchOf("life_extinguisher"),
      },
      {
        text: t("Walls and closed doors keep the air in, and slow down fire."),
        why: t("An open door, like the one that is marked, stops neither fire nor the loss of air."), show: () => ({ own: { edge } }),
      },
      {
        text: t("A room is on fire: click its inner door to close it, then its door to space to open it."),
        why: t("Without air, the fire goes out. The closed inner door keeps the air in the rest of the ship."),
        // Two doors in the right order: the player has the time to read.
        begin() {
          burn("room");
          clock.speed = 0;
        },
        isDone: () => !burning().length,
        show: () => nextDoor() ? freeHand(helm) ?? { own: { edge: nextDoor()! } } : {},
      },
      {
        text: t("A missile has destroyed a floor tile, and the air escapes: send someone to repair the tile."),
        why: t("Only missiles destroy the floor. Without air, whoever is in the room gets hurt."),
        begin: () => hit(live, { look: "rocket", damage: 6, breaksFloor: live.ship.hull + 1, ignoresShield: true }, hole),
        isDone: () => isStanding(live, hole), show: () => sendTo(helm, [hole]),
      },
    ];
  },
};
