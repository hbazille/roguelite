import "../../screens/controls/plates.css";
import { openRun } from "../../screens/run/run";
import { openSeries, type Screen } from "../../screens/screen";
import { startRun } from "../../sim/run";
import { loadCatalog } from "../../view/objects";
import { Fleet } from "../fleet";
import { replay } from "../replay";
import { setupPanel } from "./setup";
import "./battle.css";

/** A draft of the game: choose a ship and its enemies, then a whole run. */
export const battle: Screen = async (root) => {
  const catalog = await loadCatalog(), fleet = new Fleet(catalog.objects);
  return replay(root, async (restart) => {
    const series = openSeries(root);
    root.append(setupPanel(catalog.objects, fleet, ({ ship, met, foe }) => {
      const run = startRun(ship, catalog.objects, Date.now() % 1e9, { met, foe });
      void series.show(() => openRun(root, { catalog, run, exit: { label: "Development", href: "#/dev" }, over: restart }));
    }));
    return series.close;
  });
};
