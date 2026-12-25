import { generateShip, type Recipe } from "../../sim/generator";
import type { Objects } from "../../sim/objects";
import type { Ship } from "../../sim/ship";
import { t } from "../../text";
import { el } from "../../ui";
import { aboutShip, newSeed, recipeForm } from "../recipe";

/** Choose the criteria of a ship and make it. */
export function generatorPanel(objects: Objects, show: (ship: Ship) => void): HTMLElement {
  const recipe: Recipe = { seed: newSeed(), size: "medium", tier: 2 }, about = el("small");
  about.setAttribute("role", "note");
  const form = recipeForm(recipe, () => {
    const made = generateShip(recipe, objects);
    show(made.ship);
    about.textContent = aboutShip(made);
  });
  return el("div", {}, el("h2", {}, t("Generate a ship")), form, about);
}
