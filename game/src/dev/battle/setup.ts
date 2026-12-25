import { icon } from "../../screens/controls/icons";
import type { Fleet } from "../../screens/fleet";
import { generateShip, type Recipe, SIZES } from "../../sim/generator";
import { type Objects, objectOf } from "../../sim/objects";
import { canRunDry, FOES, FIRST_SHIP, slotsOn, whyGrounded } from "../../sim/run";
import type { Ship } from "../../sim/ship";
import { t, translate } from "../../text";
import { choice, el } from "../../ui";
import { aboutShip, newSeed, recipeForm } from "../recipe";

/** What the runs are started with, kept from a run to the next one. */
const chosen = {
  /** The ship of the player is made by the generator, or is the chosen one of the fleet. */
  generated: false,
  ship: { seed: newSeed(), ...FIRST_SHIP } as Recipe,
  /** The enemies are those of the list, or all made with `foe`. */
  custom: false,
  foe: { seed: newSeed(), ...FOES[0]! } as Recipe,
  /** Where the run starts in the list of enemies. */
  met: 0,
};

/** The value of a generated ship in the list. The others are places in the fleet. */
const GENERATED = "generated";

/** How a run starts. */
export interface Setup { ship: Ship; met: number; foe?: Recipe }

const countOf = (ship: Ship, objects: Objects) => {
  const guns = ship.components.filter((c) => objectOf(objects, c.id).family === "weapon").length;
  return t("{tiles} tiles, {machines} machines, {guns} weapons", { tiles: ship.tiles.length, machines: ship.components.length, guns });
};

function factsOf({ ship, draft }: Fleet["chosen"], objects: Objects): string {
  const slots = slotsOn(ship, objects), storage = slots ? t("{count} storage slots", { count: slots }) : t("no storage: it cannot take anything");
  const advice = canRunDry(ship, objects) ? `. ${t("Add a laser: it never lacks missiles")}` : "";
  const unsaved = draft ? `. ${t("Its last changes are not saved")}` : "";
  return `${countOf(ship, objects)}, ${storage}${advice}${unsaved}`;
}

/** The criteria of a generated ship, and what they give. */
function generatedPart(recipe: Recipe, objects: Objects) {
  const facts = el("small"), describe = () => {
    const made = generateShip(recipe, objects);
    facts.textContent = `${aboutShip(made)} ${countOf(made.ship, objects)}.`;
  };
  const root = el("div", { className: "generated" }, recipeForm(recipe, describe), facts);
  describe();
  return root;
}

function column(title: string, list: HTMLSelectElement, ...content: HTMLElement[]) {
  list.setAttribute("aria-label", title);
  const root = el("section", {}, el("h2", {}, title), list, ...content);
  return root;
}

/** The ship of the player: generated, or one of the fleet, as it was saved. Those that cannot leave say why. */
function shipColumn(fleet: Fleet, objects: Objects) {
  const refusals = fleet.ships.map(({ ship }) => whyGrounded(ship, objects));
  const saved = fleet.ships.map(({ name }, i) => {
    const refused = refusals[i];
    return el("option", { value: String(i), disabled: !!refused }, refused ? `${name} (${refused.toLowerCase()})` : name);
  });
  const list = el("select", {}, el("option", { value: GENERATED }, t("Generated ship")), ...saved);
  list.value = chosen.generated || refusals[fleet.index] ? GENERATED : String(fleet.index);
  const facts = el("small", { className: "facts" }), made = generatedPart(chosen.ship, objects);
  list.onchange = () => {
    chosen.generated = list.value === GENERATED;
    if (!chosen.generated) fleet.choose(Number(list.value));
    made.hidden = !chosen.generated;
    facts.hidden = chosen.generated;
    if (!chosen.generated) facts.textContent = factsOf(fleet.chosen, objects);
  };
  list.dispatchEvent(new Event("change"));
  return column(t("Ship"), list, facts, made);
}

/** The enemies: those of the list, from a chosen place, or all made with the same criteria. */
function foeColumn(objects: Objects) {
  const list = el("select", {}, el("option", { value: "" }, t("As in a run")), el("option", { value: GENERATED }, t("Generated ship")));
  list.value = chosen.custom ? GENERATED : "";
  const steps = el("div", { className: "steps" }), made = generatedPart(chosen.foe, objects);
  const pick = (met: number) => {
    chosen.met = met;
    const { size, tier } = FOES[met]!;
    steps.replaceChildren(el("span", {}, t("First enemy")), choice(FOES.map((_, n) => [n, String(n + 1)]), met, pick),
      el("small", {}, `${translate(SIZES[size]!.name)}, T${tier}`));
  };
  pick(chosen.met);
  list.onchange = () => {
    chosen.custom = list.value === GENERATED;
    made.hidden = !chosen.custom;
    steps.hidden = chosen.custom;
  };
  list.dispatchEvent(new Event("change"));
  return column(t("Enemy"), list, steps, made);
}

/** Before a run: its ship, and its enemies. */
export function setupPanel(objects: Objects, fleet: Fleet, start: (setup: Setup) => void) {
  const leave = () => {
    const ship = chosen.generated ? generateShip(chosen.ship, objects).ship : fleet.chosen.ship;
    start({ ship, met: chosen.custom ? 0 : chosen.met, foe: chosen.custom ? { ...chosen.foe } : undefined });
  };
  return el("main", { className: "plates takeoff" }, el("div", { className: "plate" },
    el("a", { className: "back", href: "#/dev" }, `← ${t("Development")}`), el("h1", {}, t("Prepare the battle")),
    el("div", { className: "columns" }, shipColumn(fleet, objects), foeColumn(objects)),
    el("button", { className: "trial", onclick: leave }, icon("target"), t("Start"))));
}
