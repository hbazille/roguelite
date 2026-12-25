import type { Fleet } from "../screens/fleet";
import { t } from "../text";
import { el } from "../ui";

/** A list to choose a ship. `changed`: to open the screen again. */
export function shipPicker(fleet: Fleet, changed: () => void) {
  const options = fleet.ships.map(({ name }, i) => el("option", { value: String(i) }, name));
  const list = el("select", { onchange: () => { fleet.choose(Number(list.value)); changed(); } }, ...options);
  list.setAttribute("aria-label", t("Ship"));
  list.value = String(fleet.index);
  return list;
}
