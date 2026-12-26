import { PRICES } from "../../../sim/run";
import { hasTile } from "../../../sim/ship";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { placesOf } from "../plans";

export const journey: Chapter = {
  id: "journey", name: t("Between two battles"), on: "stop", about: ["nerve_storage", "money", "scrap"],
  goal: t("After each battle, you can buy, build and fill your storage. Then you jump to the next enemy. This chapter shows a whole stop."),
  learned: [
    t("With money, the shop sells missiles, drones, components and crew. It changes at each stop."),
    t("With scrap, you build floor, walls and doors, and you improve the hull."),
    t("What is in your storage and in your reserve follows you at each jump."),
    t("The arcade game is saved at each stop, and at the start of each battle."),
  ],
  steps: (depot) => {
    const { editor } = depot, machine = depot.run.shop!.find((o) => o.kind === "component")!.id, start = editor.ship.tiles.length;
    const floor = placesOf("journey", "floor"), isPlaced = () => !editor.held?.from && editor.ship.components.some((c) => c.id === machine);
    return [
      {
        text: t("Open the shop, and buy the infirmary."),
        why: t("You win money in battle. The shop changes at each stop, and sometimes sells a component of a higher tier."),
        isDone: () => !depot.run.shop!.some((o) => o.id === machine && o.left), show: () => ({ click: ".open-shop, .shop .machines .buy" }),
      },
      {
        text: t("You have no missile left for your launcher: buy one in the shop."),
        why: t("Each shot uses a missile. Check at each stop how many missiles and drones you have left."),
        isDone: () => (depot.run.hold.rocket ?? 0) > 0, show: () => ({ click: ".open-shop, .shop .wares .buy" }),
      },
      {
        text: t("Open the reserve, then place the infirmary on the marked tiles."),
        why: t("The components that you buy or win go to the reserve, until you place them on the ship."),
        isDone: isPlaced,
        show: () => editor.held ? { own: { tiles: placesOf("journey", "machine") } }
          : { click: `.open-reserve, .reserve .trial, .card[data-id="${machine}"]` },
      },
      {
        text: t("Take the Floor tool, and add the two marked tiles. Each one costs {price} scrap.", { price: PRICES.tile }),
        why: t("Scrap is used to build floor, walls and doors, and to improve the hull. You win some in battle."),
        isDone: () => editor.ship.tiles.length >= start + floor.length,
        show: () => ({ click: editor.tool === "floor" ? undefined : ".tool.floor", own: { tiles: floor.filter((tile) => !hasTile(editor.ship, tile)) } }),
      },
      {
        text: t("Your ship is ready: click Jump now to go to the next battle."), why: t("The enemies get stronger from jump to jump."),
        // The jump closes the chapter.
        isDone: () => false, show: () => ({ click: ".view > .trial" }),
      },
    ];
  },
};
