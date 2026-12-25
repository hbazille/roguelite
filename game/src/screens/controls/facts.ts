import { type GameObject, isBridge, isShield, isStorage } from "../../sim/objects";
import { SHIELD_MAX, specOf } from "../../sim/ship";
import { t, translate } from "../../text";
import { el } from "../../ui";

export type Fact = [name: string, value: string];

/** A component in a few words. */
export const named = ({ name, tier }: GameObject) => `${name} T${tier}`;

export const tiles = (count: number) => count === 1 ? t("1 tile") : t("{count} tiles", { count });

/** What a machine does when it acts, on a button: "Shoot". */
export const verbOf = (action: string) => translate(action[0]!.toUpperCase() + action.slice(1));

export const percent = (part: number) => `${Math.round(part * 100)}%`;

/** What the player reads about a component: a name and a value for each line. */
export function factsOf(object: GameObject): Fact[] {
  const spec = specOf(object), { shot, effect, guard, shots = 1 } = spec;
  const facts: Fact[] = [[t("Structure"), String(spec.structure)]];
  if (spec.needs) facts.push([t("Energy"), `−${spec.needs}`]);
  if (spec.gives) facts.push([t("Energy"), `+${spec.gives}`]);
  if (object.levels) facts.push([isStorage(object) ? t("Slots") : t("Charges"), String(object.levels)]);
  if (shot && shots > 1) facts.push([t("Shots"), String(shots)]);
  if (shot?.damage) facts.push([t("Damage"), String(shot.damage)]);
  if (shot?.tiles) facts.push([t("Hits"), tiles(shot.tiles)]);
  if (shot?.ion) facts.push([t("Turns off"), t("{count} level", { count: shot.ion })]);
  if (shot?.fire) facts.push([t("Fire"), percent(shot.fire)]);
  if (shot?.breach) facts.push([t("Breach"), percent(shot.breach)]);
  if (guard) facts.push([t("Drones"), String(guard.drones)], [t("Each stops"), t("1 rocket / {seconds} s", { seconds: guard.seconds })]);
  if (spec.reload) facts.push([t("Reload"), `${spec.reload} s`]);
  if (spec.carries) facts.push([t("Carries"), tiles(spec.carries)]);
  if (spec.hacks) facts.push([t("Hacking"), String(spec.hacks)]);
  if (spec.sight) facts.push([t("Shows"), ["", t("Places"), t("Machines"), t("Walls"), t("Everything")][Math.min(4, spec.sight)]!]);
  if (spec.oxygen) facts.push([t("Oxygen"), String(spec.oxygen)]);
  if (effect) facts.push([t("Reach"), effect.range === "ship" ? t("Whole ship") : tiles(effect.range)]);
  return facts;
}

/** What a machine does better with someone to work on it, or nothing. */
export function boostOf(object: GameObject): string {
  if (isBridge(object)) return t("Jumps sooner");
  if (isShield(object)) return object.levels! < SHIELD_MAX ? `${t("Charges")} ${object.levels! + 1}` : "";
  const now = new Map(factsOf(object)), better = factsOf({ ...object, tier: (object.tier ?? 1) + 1 });
  // Its structure and the energy it takes do not change.
  return better.filter(([name, value]) => name !== t("Structure") && !value.startsWith("−") && now.get(name) !== value)
    .map((fact) => fact.join(" ")).join(", ");
}

export const list = (facts: Fact[]) => el("dl", {}, ...facts.flatMap(([name, value]) => [el("dt", {}, name), el("dd", {}, value)]));
