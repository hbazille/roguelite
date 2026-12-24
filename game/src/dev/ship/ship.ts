import starterShip from "../../data/starterShip.json";
import testShip from "../../data/testShip.json";
import type { Screen } from "../../router";
import { openShipyard } from "../../screens/shipyard/shipyard";
import { type Objects, objectOf } from "../../sim/objects";
import { problems, type Ship } from "../../sim/ship";
import { el } from "../../ui";
import { loadCatalog } from "../../view/objects";
import { generatorPanel } from "./generator";

const KEY = "last-hope.dev.ship";

/** The shipyard of the game, with every part for free. The ship is kept in the browser. */
export const ship: Screen = async (root) => {
  const catalog = await loadCatalog();
  return openShipyard(root, {
    catalog,
    ship: read(localStorage.getItem(KEY), catalog.objects) ?? starterShip as Ship,
    parts: [...catalog.objects.values()].filter((o) => o.component !== "shared"),
    exit: { label: "Development", href: "#/dev" },
    save: (now) => localStorage.setItem(KEY, JSON.stringify(now)),
    generator: (show) => generatorPanel(catalog.objects, show),
    commands: (editor) => [
      { name: "Starter ship", run: () => editor.load(starterShip as Ship) },
      { name: "Test ship", run: () => editor.load(testShip as Ship) },
      { name: "Empty yard", run: () => { editor.load({ tiles: [], components: [], upgrades: [], hull: 1 }); editor.setTool("floor"); } },
      { name: "Export to a file", run: () => download(editor.ship) },
      { name: "Import a file", run: () => upload((text) => {
        const next = read(text, catalog.objects);
        if (next) editor.load(next);
        else alert("This file is not a ship that this version of the game can read.");
      }) },
    ],
  });
};

/** A ship from its text, or nothing when this version of the game cannot read it. */
function read(text: string | null, objects: Objects): Ship | undefined {
  try {
    const ship = JSON.parse(text ?? "") as Ship;
    if (![1, 2, 3, 4].includes(ship.hull)) return undefined;
    ship.upgrades.forEach((u) => objectOf(objects, `${u.type}_t${u.tier}`));
    problems(ship, objects); // reads everything
    return ship;
  } catch {
    return undefined;
  }
}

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
