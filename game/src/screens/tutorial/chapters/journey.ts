import { RESERVE_SIZE } from "../../../sim/run";
import { hasTile } from "../../../sim/ship";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { placesOf } from "../plans";

export const journey: Chapter = {
  id: "journey", name: t("The journey"), on: "stop", about: ["nerve_storage", "money", "scrap"],
  goal: t("Between two battles: buy, build, fill your storage, then jump."),
  remember: t("The shop changes at each jump. Your storage follows you, and your reserve too: {count} components at most.", { count: RESERVE_SIZE }),
  steps: (depot) => {
    const { editor } = depot, machine = depot.run.shop!.find((o) => o.kind === "component")!.id, start = editor.ship.tiles.length;
    const floor = placesOf("journey", "floor"), isPlaced = () => !editor.held?.from && editor.ship.components.some((c) => c.id === machine);
    return [
      {
        text: t("Open the shop, and buy the infirmary."), why: t("Money comes from the enemies that you beat."),
        isDone: () => !depot.run.shop!.some((o) => o.id === machine && o.left), show: () => ({ click: ".open-shop, .shop .machines .buy" }),
      },
      {
        text: t("Your launcher has no missile left: buy some in the shop."), why: t("Missiles and drones are used up in battle. Check them at each stop."),
        isDone: () => (depot.run.hold.rocket ?? 0) > 0, show: () => ({ click: ".open-shop, .shop .wares .buy" }),
      },
      {
        text: t("Open the reserve, then place the infirmary on the marked tiles."), why: t("Components wait there. They never go to the storage."),
        isDone: isPlaced,
        show: () => editor.held ? { own: { tiles: placesOf("journey", "machine") } }
          : { click: `.open-reserve, .reserve .trial, .card[data-id="${machine}"]` },
      },
      {
        text: t("Lay two more tiles: scrap pays for them."), why: t("Scrap comes from the enemies, and takes no room."),
        isDone: () => editor.ship.tiles.length >= start + floor.length,
        show: () => ({ click: editor.tool === "floor" ? undefined : ".tool.floor", own: { tiles: floor.filter((tile) => !hasTile(editor.ship, tile)) } }),
      },
      {
        text: t("Everything is ready: jump to the next battle."), why: t("The enemies get stronger at each jump."),
        // The jump closes the chapter.
        isDone: () => false, show: () => ({ click: ".view > .trial" }),
      },
    ];
  },
};
