import starterShip from "../../data/starterShip.json";
import testShip from "../../data/testShip.json";
import type { Screen } from "../../screens/screen";
import { openShipyard } from "../../screens/shipyard/shipyard";
import { isShared } from "../../sim/objects";
import { readShip, type Ship } from "../../sim/ship";
import { el } from "../../ui";
import { loadCatalog } from "../../view/objects";
import { Fleet } from "../fleet";
import { replay } from "../replay";
import { fleetBar } from "./fleetBar";
import { generatorPanel } from "./generator";

/** The shipyard of the game, with every part for free, for each ship of the fleet. */
export const ship: Screen = async (root) => {
  const catalog = await loadCatalog(), { objects } = catalog, fleet = new Fleet(objects);
  return replay(root, (restart) => {
    const bar = fleetBar(fleet, restart);
    const add = (name: string, made: Ship) => {
      fleet.add(name, made);
      restart();
    };
    return openShipyard(root, {
      catalog,
      ship: fleet.current,
      parts: [...objects.values()].filter((o) => !isShared(o)),
      title: bar.root,
      exit: { label: "Development", href: "#/dev" },
      trial: { label: "Test", href: "#/dev/test" },
      save: (made) => {
        fleet.edit(made);
        bar.update();
      },
      generator: (show) => generatorPanel(objects, show),
      commands: () => [
        { name: "New ship", run: () => add(`Ship ${fleet.ships.length + 1}`, { tiles: [], components: [], upgrades: [], hull: 1 }) },
        { name: "New from the starter ship", run: () => add("Starter ship", starterShip as Ship) },
        { name: "New from the test ship", run: () => add("Test ship", testShip as Ship) },
        { name: "Rename", run: () => {
          const name = prompt("Name of the ship", fleet.chosen.name)?.trim();
          if (!name) return;
          fleet.rename(name);
          restart();
        } },
        { name: "Back to the saved ship", run: () => {
          if (!fleet.chosen.draft || !confirm(`Forget the last changes of ${fleet.chosen.name}?`)) return;
          fleet.revert();
          restart();
        } },
        { name: "Export to a file", run: () => download(fleet.current) },
        { name: "Import a file", run: () => upload((text) => {
          const next = readShip(text, objects);
          if (next) add("Imported ship", next);
          else alert("This file is not a ship that this version of the game can read.");
        }) },
      ],
    });
  });
};

function download(now: Ship) {
  const link = el("a", { href: URL.createObjectURL(new Blob([JSON.stringify(now, null, 2)], { type: "application/json" })), download: "ship.json" });
  link.click();
  URL.revokeObjectURL(link.href);
}

function upload(done: (text: string) => void) {
  const input = el("input", { type: "file", accept: ".json,application/json" });
  input.onchange = async () => { if (input.files?.[0]) done(await input.files[0].text()); };
  input.click();
}
