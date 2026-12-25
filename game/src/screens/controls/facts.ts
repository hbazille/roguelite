import { type GameObject, isBridge, isShield, isStorage } from "../../sim/objects";
import { SHIELD_MAX, specOf } from "../../sim/ship";
import { el } from "../../ui";

export type Fact = [name: string, value: string];

/** A component in a few words. */
export const named = ({ name, tier }: GameObject) => `${name} T${tier}`;

const tiles = (count: number) => `${count} ${count === 1 ? "tile" : "tiles"}`;

export const percent = (part: number) => `${Math.round(part * 100)}%`;

/** What the player reads about a component: a name and a value for each line. */
export function factsOf(object: GameObject): Fact[] {
  const spec = specOf(object), { shot, effect, guard, shots = 1 } = spec, count = (type: string) => object.tiles?.filter((t) => t.type === type).length ?? 0;
  const facts: Fact[] = [["Structure", String(spec.structure)]];
  if (spec.needs) facts.push(["Energy", `−${spec.needs}`]);
  if (spec.gives) facts.push(["Energy", `+${spec.gives}`]);
  if (object.levels) facts.push([isStorage(object) ? "Slots" : "Charges", String(object.levels)]);
  if (shot && shots > 1) facts.push(["Shots", String(shots)]);
  if (shot?.damage) facts.push(["Damage", String(shot.damage)]);
  if (shot?.tiles) facts.push(["Hits", tiles(shot.tiles)]);
  if (shot?.ion) facts.push(["Turns off", `${shot.ion} level`]);
  if (shot?.fire) facts.push(["Fire", percent(shot.fire)]);
  if (shot?.breach) facts.push(["Breach", percent(shot.breach)]);
  if (guard) facts.push(["Drones", String(guard.drones)], ["Each stops", `1 rocket / ${guard.seconds} s`]);
  if (spec.reload) facts.push(["Reload", `${spec.reload} s`]);
  if (spec.carries) facts.push(["Carries", tiles(spec.carries)]);
  if (spec.hacks) facts.push(["Hacking", String(spec.hacks)]);
  if (spec.sight) facts.push(["Shows", ["", "Places", "Machines", "Walls", "Everything"][Math.min(4, spec.sight)]!]);
  if (spec.oxygen) facts.push(["Oxygen", String(spec.oxygen)]);
  if (effect) facts.push(["Reach", effect.range === "ship" ? "Whole ship" : tiles(effect.range)]);
  if (count("ship")) facts.push(["Floor", tiles(count("ship"))]);
  if (count("space")) facts.push(["In space", tiles(count("space"))]);
  return facts;
}

/** What a machine does better with someone to work on it, or nothing. */
export function boostOf(object: GameObject): string {
  if (isBridge(object)) return "Jumps sooner";
  if (isShield(object)) return object.levels! < SHIELD_MAX ? `Charges ${object.levels! + 1}` : "";
  const now = new Map(factsOf(object)), better = factsOf({ ...object, tier: (object.tier ?? 1) + 1 });
  // Its structure and the energy it takes do not change.
  return better.filter(([name, value]) => name !== "Structure" && !value.startsWith("−") && now.get(name) !== value).map((fact) => fact.join(" ")).join(", ");
}

export const list = (facts: Fact[]) => el("dl", {}, ...facts.flatMap(([name, value]) => [el("dt", {}, name), el("dd", {}, value)]));
