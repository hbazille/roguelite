import { generateShip, type Recipe, SHAPES, SIZES, STYLES } from "../../sim/generator";
import type { Objects } from "../../sim/objects";
import type { Ship } from "../../sim/ship";
import { choice, el } from "../../ui";

const TIERS = [1, 2, 3, 4].map((tier): [number, string] => [tier, `T${tier}`]);
const newSeed = () => Math.floor(Math.random() * 1_000_000);

/** Choose the criteria of a ship and make it. Changing one keeps the seed, to compare. */
export function generatorPanel(objects: Objects, show: (ship: Ship) => void): HTMLElement {
  const recipe: Recipe = { seed: newSeed(), size: "medium", tier: 2 };
  const form = el("div", { className: "fields" }), made = el("small"), seed = el("input", { type: "number", min: "0", step: "1", onchange: () => run({ seed: Math.floor(Math.abs(seed.valueAsNumber)) || 0 }) });
  made.setAttribute("role", "note");

  function run(change: Partial<Recipe>) {
    Object.assign(recipe, change);
    const { ship, style, shape } = generateShip(recipe, objects);
    show(ship);
    made.textContent = `${STYLES[style]!.name}, ${SHAPES[shape]!.name.toLowerCase()}. ${STYLES[style]!.about}.`;
    draw();
  }

  /** A list whose first choice leaves it to the seed. */
  function list(name: "style" | "shape", items: Record<string, { name: string; about?: string }>) {
    const options = Object.entries(items).map(([id, item]) => el("option", { value: id, title: item.about ?? "" }, item.name));
    const select = el("select", { onchange: () => run({ [name]: select.value || undefined }) }, el("option", { value: "" }, "Any"), ...options);
    select.value = recipe[name] ?? "";
    return select;
  }

  function draw() {
    seed.value = String(recipe.seed);
    form.replaceChildren(
      el("span", {}, "Size"), choice(Object.entries(SIZES).map(([id, { name }]) => [id, name]), recipe.size, (size) => run({ size })),
      el("span", {}, "Tier"), choice(TIERS, recipe.tier, (tier) => run({ tier })),
      el("label", {}, "Style ", list("style", STYLES)),
      el("label", {}, "Shape ", list("shape", SHAPES)),
      el("label", {}, "Seed ", seed));
  }
  draw();
  return el("div", {}, el("h2", {}, "Generate a ship"), form, el("button", { className: "make", onclick: () => run({ seed: newSeed() }) }, "New ship"), made);
}
