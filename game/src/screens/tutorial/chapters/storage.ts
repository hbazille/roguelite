import { isStorage } from "../../../sim/objects";
import { RESERVE_SIZE, slotsOn } from "../../../sim/run";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { placesOf } from "../plans";

export const storage: Chapter = {
  id: "storage", name: t("The storage"), on: "stop", about: ["nerve_storage", "rocket", "drone"],
  goal: t("Missiles and drones go to the storage, components go to the reserve. This chapter shows how to get more room."),
  learned: [
    t("The storage holds missiles and drones, one in each slot."),
    t("The reserve holds the components that are not on the ship, {count} at most.", { count: RESERVE_SIZE }),
    t("There is no limit for scrap and money."),
    t("To get more slots, place another storage on the ship."),
    t("A storage that is destroyed in battle loses all it holds."),
  ],
  steps: (depot) => {
    const { editor } = depot, storages = () => editor.ship.components.filter((c) => isStorage(editor.object(c)));
    const all = slotsOn(editor.ship, editor.objects), before = storages().length, [spare] = Object.keys(depot.reserve) as [string];
    let missiles = 0;
    return [
      {
        text: t("The marked machine is your storage. It has {count} slots, and all of them are taken.", { count: all }),
        why: t("The panel on the left shows what it holds, and how many slots are taken."),
        show: () => ({ look: ".stock .slots", own: { tiles: placesOf("storage", "storage") } }),
      },
      {
        text: t("The storage only holds missiles and drones. Each one takes a slot."),
        why: t("Scrap and money take no slot: there is no limit."), show: () => ({ look: ".stock .counters" }),
      },
      {
        text: t("The components that are not on the ship are in the reserve. It holds {count} at most.", { count: RESERVE_SIZE }),
        why: t("When it is full, place a component on the ship, or leave one behind."), show: () => ({ look: ".open-reserve" }),
      },
      {
        text: t("Open the reserve: it holds a second storage. Place it on the marked tiles."),
        why: t("Each storage adds slots. The higher its tier, the more it has."),
        isDone: () => !editor.held?.from && storages().length > before,
        show: () => editor.held ? { own: { tiles: placesOf("storage", "second") } }
          : { click: `.open-reserve, .reserve .trial, .card[data-id="${spare}"]` },
      },
      {
        text: t("You have free slots now: open the shop, and buy a missile."), why: t("A missile launcher cannot shoot without missiles in the storage."),
        begin: () => { missiles = depot.hold.rocket ?? 0; },
        isDone: () => (depot.run.hold.rocket ?? 0) > missiles, show: () => ({ click: ".open-shop, .shop .wares .buy" }),
      },
      {
        text: t("If a storage is destroyed in battle, all it holds is lost."),
        why: t("With two storages far from each other, you do not lose everything at once."),
        show: () => ({ own: { tiles: [...placesOf("storage", "storage"), ...placesOf("storage", "second")] } }),
      },
    ];
  },
};
