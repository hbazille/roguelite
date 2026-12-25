import { type GeneratedShip, type Recipe, SHAPES, SIZES, STYLES } from "../sim/generator";
import { TIERS } from "../sim/objects";
import { t, translate } from "../text";
import { choice, el } from "../ui";
import "./recipe.css";

export const newSeed = () => Math.floor(Math.random() * 1_000_000);

/** What the generator chose, in a sentence. */
export const aboutShip = ({ style, shape }: GeneratedShip) => 
  `${translate(STYLES[style]!.name)}, ${translate(SHAPES[shape]!.name).toLowerCase()}. ${translate(STYLES[style]!.about)}.`;

/** The criteria of a generated ship, and a button for another one. They change `recipe`; changing one keeps the seed, to compare. */
export function recipeForm(recipe: Recipe, changed: () => void): HTMLElement {
  const fields = el("div", { className: "fields" }), seed = el("input", { type: "number", min: "0", step: "1" });
  seed.onchange = () => run({ seed: Math.floor(Math.abs(seed.valueAsNumber)) || 0 });

  function run(change: Partial<Recipe>) {
    Object.assign(recipe, change);
    draw();
    changed();
  }

  /** A list whose first choice leaves it to the seed. */
  function list(name: "style" | "shape", items: Record<string, { name: string; about?: string }>) {
    const options = Object.entries(items).map(([id, item]) => el("option", { value: id, title: translate(item.about ?? "") }, translate(item.name)));
    const select = el("select", { onchange: () => run({ [name]: select.value || undefined }) }, el("option", { value: "" }, t("Any")), ...options);
    select.value = recipe[name] ?? "";
    return select;
  }

  function draw() {
    seed.value = String(recipe.seed);
    fields.replaceChildren(
      el("span", {}, t("Size")), choice(Object.entries(SIZES).map(([id, { name }]) => [id, translate(name)]), recipe.size, (size) => run({ size })),
      el("span", {}, t("Tier")), choice(TIERS.map((tier) => [tier, `T${tier}`]), recipe.tier, (tier) => run({ tier })),
      el("label", {}, `${t("Style")} `, list("style", STYLES)),
      el("label", {}, `${t("Shape")} `, list("shape", SHAPES)),
      el("label", {}, `${t("Seed")} `, seed));
  }
  draw();
  return el("div", { className: "recipe" }, fields, el("button", { className: "make", onclick: () => run({ seed: newSeed() }) }, t("New ship")));
}
