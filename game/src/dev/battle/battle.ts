import { openFlight } from "../../screens/flight/flight";
import type { Screen } from "../../screens/screen";
import { startBattle } from "../../sim/battle";
import { generateShip, type Recipe, SIZES } from "../../sim/generator";
import { crewFor, launch } from "../../sim/live";
import { TIERS } from "../../sim/objects";
import { choice, el } from "../../ui";
import { loadCatalog } from "../../view/objects";
import { CARGO, replay } from "../replay";
import { loadShip } from "../savedShip";

/** The enemy, kept from a battle to the next one. */
let recipe: Recipe = { seed: 1, size: "small", tier: 1 };

/** The ship of the editor against a ship made by chance. */
export const battle: Screen = async (root) => {
  const catalog = await loadCatalog(), { objects } = catalog, ship = loadShip(objects);
  return replay(root, (restart) => {
    const enemy = generateShip(recipe, objects).ship, seed = Date.now() % 1e9;
    const fight = startBattle(launch(ship, objects, CARGO, seed, crewFor(ship)), launch(enemy, objects, CARGO, seed + 1, crewFor(enemy)));
    const change = (next: Partial<Recipe>) => {
      recipe = { ...recipe, ...next };
      restart();
    };
    return openFlight(root, {
      catalog, restart, battle: fight, live: fight.fighters[0].live,
      title: "Battle",
      exit: { label: "Shipyard", href: "#/dev/ship" },
      tools: () => ({
        root: el("div", { className: "plate extra enemy" },
          el("span", {}, "Enemy"),
          choice(Object.entries(SIZES).map(([id, { name }]) => [id, name]), recipe.size, (size) => change({ size })),
          choice(TIERS.map((tier) => [tier, `T${tier}`]), recipe.tier, (tier) => change({ tier })),
          el("button", { className: "trial", onclick: () => change({ seed: recipe.seed + 1 }) }, "New enemy")),
        update: () => {},
      }),
    });
  });
};
