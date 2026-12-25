import { hit, ignite, isStanding } from "../../../sim/live";
import { type Edge, edgeKey, type Position } from "../../../sim/ship";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { freeHand, isRunning, sendTo, switchOf } from "./flying";
import { doorOf, placesOf } from "../plans";

export const hazards: Chapter = {
  id: "hazards", name: t("Fire and air"), on: "flight", about: ["life_extinguisher", "life_oxygen"],
  goal: t("Put out fires, by hand, with a machine or without air, then close a hole."),
  remember: t("A closed room keeps its air, and its troubles, to itself."),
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
        text: t("Fire! Send someone to the flames, then press Space to start time."),
        why: t("It spreads, damages machines, hurts people. A whole machine is put out at once."),
        begin: () => burn("fire"), isDone: () => !burning().length, show: () => sendTo(helm, burning()),
      },
      {
        text: t("Two more fires: switch the extinguisher on. It puts out those around it."),
        why: t("It hurts nobody. A fire also ends by itself, after a minute."),
        begin: () => burn("fires"), isDone: () => !burning().length,
        show: () => isRunning(live, "life_extinguisher") ? {} : switchOf("life_extinguisher"),
      },
      {
        text: t("Walls and closed doors keep fire and vacuum in one room."),
        why: t("Fire ends up going through them, but late. An open door stops nothing."), show: () => ({ own: { edge } }),
      },
      {
        text: t("Close the inner door of the burning room, then open the one in the hull."),
        why: t("Without air, a fire goes out. The closed door keeps the air of the ship."),
        // Two doors in the right order: the player has the time to read.
        begin() {
          burn("room");
          clock.speed = 0;
        },
        isDone: () => !burning().length,
        show: () => nextDoor() ? freeHand(helm) ?? { own: { edge: nextDoor()! } } : {},
      },
      {
        text: t("A missile tore off a tile: the air leaves. Send someone to lay it again."),
        why: t("Only missiles do this. A machine that loses all its tiles goes to the reserve."),
        begin: () => hit(live, { look: "rocket", damage: 6, breaksFloor: live.ship.hull + 1, ignoresShield: true }, hole),
        isDone: () => isStanding(live, hole), show: () => sendTo(helm, [hole]),
      },
    ];
  },
};
