import { el } from "../../ui";
import { type Fleet, shipPicker } from "../fleet";
import "./fleetBar.css";

/** Top left of the shipyard: the ships of the fleet, and what is done with the one that is open. `changed`: another ship is open. */
export function fleetBar(fleet: Fleet, changed: () => void) {
  const keep = el("button", { onclick: () => { fleet.save(); update(); } }, "Save");
  const keepNew = el("button", { title: "Keeps this ship under another name. The first one stays as it was saved", onclick: () => {
    const name = prompt("Name of the new ship", `${fleet.chosen.name} 2`)?.trim();
    if (!name) return;
    fleet.saveAs(name);
    changed();
  } }, "Save as new");
  const remove = el("button", { className: "remove", onclick: () => {
    if (!confirm(`Delete ${fleet.chosen.name}?`)) return;
    fleet.remove();
    changed();
  } }, "Delete");

  function update() {
    keep.disabled = !fleet.chosen.draft;
    keep.title = keep.disabled ? "Everything is saved" : "Keeps the changes: a battle starts with the ship as it was saved";
    remove.disabled = fleet.ships.length < 2;
    remove.title = remove.disabled ? "This is the only ship" : "Forgets this ship";
  }
  update();
  return { root: el("span", { className: "fleet" }, shipPicker(fleet, changed), keep, keepNew, remove), update };
}
