import { slotsFor } from "../../../sim/live";
import { isStorage } from "../../../sim/objects";
import { slotsOn } from "../../../sim/run";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { placesOf } from "../plans";

export const storage: Chapter = {
  id: "storage", name: t("The storage"), on: "stop", about: ["nerve_storage", "rocket", "scrap"],
  goal: t("What you own takes room: learn to choose what you keep."),
  remember: t("One slot: a missile, a drone, a spare component, or 10 scrap. Money takes none."),
  steps: (depot) => {
    const { editor } = depot, storages = () => editor.ship.components.filter((c) => isStorage(editor.object(c)));
    const all = slotsOn(editor.ship, editor.objects), before = storages().length, [spare] = Object.keys(depot.reserve) as [string];
    const free = () => slotsOn(editor.whole, editor.objects) - slotsFor(depot.hold);
    let missiles = 0;
    return [
      {
        text: t("Here is your storage. It has {count} slots, and all of them are taken.", { count: all }),
        why: t("On the left: what it holds, and how many slots are taken."),
        show: () => ({ look: ".stock header small", own: { tiles: placesOf("storage", "storage") } }),
      },
      {
        text: t("A missile, a drone or a spare component takes one slot. So do 10 scrap."),
        why: t("Money takes no room. A full storage takes no more missiles nor scrap."), show: () => ({ look: ".stock .counters" }),
      },
      {
        text: t("Make room: throw 10 scrap away with the − button."), why: t("What you throw away is lost. Use your scrap to build before it fills up."),
        isDone: () => free() > 0, show: () => ({ click: '.counters [data-item="scrap"] .lose' }),
      },
      {
        text: t("One slot is free: buy a missile in the shop."), why: t("Without missiles in the storage, a launcher does nothing."),
        begin: () => { missiles = depot.hold.rocket ?? 0; },
        isDone: () => (depot.run.hold.rocket ?? 0) > missiles, show: () => ({ click: ".open-shop, .shop .wares .buy" }),
      },
      {
        text: t("Open the reserve, then place the second storage on the marked tiles."),
        why: t("Each storage adds its slots. The better its tier, the more it has."),
        isDone: () => !editor.held?.from && storages().length > before,
        show: () => editor.held ? { own: { tiles: placesOf("storage", "second") } }
          : { click: `.open-reserve, .reserve .trial, .card[data-id="${spare}"]` },
      },
      {
        text: t("In battle, protect them: a storage that is destroyed loses all it holds."), why: t("Two storages far from each other are safer than one."),
        show: () => ({ own: { tiles: [...placesOf("storage", "storage"), ...placesOf("storage", "second")] } }),
      },
    ];
  },
};
