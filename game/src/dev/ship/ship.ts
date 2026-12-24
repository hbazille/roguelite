import starterShip from "../../data/starterShip.json";
import testShip from "../../data/testShip.json";
import type { Screen } from "../../router";
import { openShipyard } from "../../screens/shipyard/shipyard";
import { type Objects, objectOf } from "../../sim/objects";
import { problems, type Ship } from "../../sim/ship";
import { el } from "../../ui";
import { loadCatalog } from "../../view/objects";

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
    commands: (editor) => [
      { name: "Starter ship", run: () => editor.load(starterShip as Ship) },
      { name: "Test ship", run: () => editor.load(testShip as Ship) },
      { name: "Empty yard", run: () => { editor.load({ tiles: [], components: [], upgrades: [] }); editor.setTool("floor"); } },
      { name: "Export to a file", run: () => download(editor.ship) },
      { name: "Import a file", run: () => upload((text) => {
        const next = read(text, catalog.objects);
        if (next) editor.load(next);
        else alert("This file is not a ship that this version of the game can read.");
      }) },
    ],
  });
};

/** A ship from its text, without the components that no longer exist. Nothing when it is not a ship. */
function read(text: string | null, objects: Objects): Ship | undefined {
  try {
    const { tiles, components, upgrades, hull = 1 } = JSON.parse(text ?? "") as Ship, found = { tiles, components: components.filter((c) => objects.has(c.id)), upgrades, hull };
    if (![1, 2, 3, 4].includes(hull)) return undefined;
    upgrades.forEach((u) => objectOf(objects, `${u.type}_t${u.tier}`));
    problems(found, objects); // reads everything
    return found;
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
