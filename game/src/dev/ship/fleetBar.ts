import type { Fleet } from "../../screens/fleet";
import { t } from "../../text";
import { el } from "../../ui";
import { shipPicker } from "../shipPicker";
import "./fleetBar.css";

/** Top left of the shipyard: the ships of the fleet, and what is done with the one that is open. `changed`: another ship is open. */
export function fleetBar(fleet: Fleet, changed: () => void) {
  const keep = el("button", { onclick: () => { fleet.save(); update(); } }, t("Save"));
  const keepNew = el("button", { title: t("Keeps this ship under another name. The first one stays as it was saved"), onclick: () => {
    const name = prompt(t("Name of the new ship"), `${fleet.chosen.name} 2`)?.trim();
    if (!name) return;
    fleet.saveAs(name);
    changed();
  } }, t("Save as new"));
  const remove = el("button", { className: "remove", onclick: () => {
    if (!confirm(t("Delete {name}?", { name: fleet.chosen.name }))) return;
    fleet.remove();
    changed();
  } }, t("Delete"));

  function update() {
    keep.disabled = !fleet.chosen.draft;
    keep.title = keep.disabled ? t("Everything is saved") : t("Keeps the changes: a battle starts with the ship as it was saved");
    remove.disabled = fleet.ships.length < 2;
    remove.title = remove.disabled ? t("This is the only ship") : t("Forgets this ship");
  }
  update();
  return { root: el("span", { className: "fleet" }, shipPicker(fleet, changed), keep, keepNew, remove), update };
}
