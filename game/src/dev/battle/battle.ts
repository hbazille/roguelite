import "../../screens/controls/plates.css";
import { Fleet } from "../../screens/fleet";
import { openRun } from "../../screens/run/run";
import { openSeries, type Screen } from "../../screens/screen";
import { loadCatalog } from "../../view/objects";
import { replay } from "../replay";
import { setupPanel } from "./setup";
import "./battle.css";
import { t } from "../../text";

/** The arcade mode to try anything: choose a ship and its enemies, then a whole run. */
export const battle: Screen = async (root) => {
  const catalog = await loadCatalog(), fleet = new Fleet(catalog.objects);
  return replay(root, async (restart) => {
    const series = openSeries(root);
    root.append(setupPanel(catalog.objects, fleet, ({ ship, ...start }) => {
      void series.show(() => openRun(root, { catalog, ship, start, exit: { label: t("Development"), href: "#/dev" }, over: restart }));
    }));
    return series.close;
  });
};
