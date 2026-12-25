import { isStorage } from "../../../sim/objects";
import { RESERVE_SIZE, slotsOn } from "../../../sim/run";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { placesOf } from "../plans";

export const storage: Chapter = {
  id: "storage", name: t("The storage"), on: "stop", about: ["nerve_storage", "rocket", "drone"],
  goal: t("Storage or reserve: learn where each thing goes."),
  remember: t("Storage: missiles and drones, one slot each. Reserve: components, {count} at most.", { count: RESERVE_SIZE }),
  steps: (depot) => {
    const { editor } = depot, storages = () => editor.ship.components.filter((c) => isStorage(editor.object(c)));
    const all = slotsOn(editor.ship, editor.objects), before = storages().length, [spare] = Object.keys(depot.reserve) as [string];
    let missiles = 0;
    return [
      {
        text: t("Here is your storage. It has {count} slots, and all of them are taken.", { count: all }),
        why: t("On the left: what it holds, and how many slots are taken."),
        show: () => ({ look: ".stock .slots", own: { tiles: placesOf("storage", "storage") } }),
      },
      {
        text: t("It only holds missiles and drones: one slot each."),
        why: t("Scrap and money take no slot: keep as much as you want."), show: () => ({ look: ".stock .counters" }),
      },
      {
        text: t("Components go to the reserve instead: no slot, but {count} at most.", { count: RESERVE_SIZE }),
        why: t("It is full? Place a component on the ship, or leave one behind."), show: () => ({ look: ".open-reserve" }),
      },
      {
        text: t("Open the reserve: a second storage waits. Place it on the marked tiles."),
        why: t("Each storage adds its slots. The better its tier, the more it has."),
        isDone: () => !editor.held?.from && storages().length > before,
        show: () => editor.held ? { own: { tiles: placesOf("storage", "second") } }
          : { click: `.open-reserve, .reserve .trial, .card[data-id="${spare}"]` },
      },
      {
        text: t("You have free slots again: buy a missile in the shop."), why: t("Without missiles in the storage, a launcher does nothing."),
        begin: () => { missiles = depot.hold.rocket ?? 0; },
        isDone: () => (depot.run.hold.rocket ?? 0) > missiles, show: () => ({ click: ".open-shop, .shop .wares .buy" }),
      },
      {
        text: t("In battle, protect them: a storage that is destroyed loses all it holds."), why: t("Two storages far from each other are safer than one."),
        show: () => ({ own: { tiles: [...placesOf("storage", "storage"), ...placesOf("storage", "second")] } }),
      },
    ];
  },
};
