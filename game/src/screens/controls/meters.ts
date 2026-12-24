import { hasSwitch, isSwitchedOn, levelOf, levelsWon, type LiveShip, type Machine, statusOf } from "../../sim/live";
import { el, press } from "../../ui";
import { sign } from "./signs";

/** More cells than this are too thin to be counted. An upright bar is shorter. */
const CELLS = 24, UPRIGHT = 12;

/** A bar cut into cells. `kind` gives its color, in meters.css; `upright`: it fills from the bottom. */
export function cells(kind: string, upright = false) {
  const fill = el("i"), root = el("u", { className: `cells ${kind}` }, fill);
  root.classList.toggle("upright", upright);
  return {
    root,
    set(value: number, max: number) {
      const share = max > 0 ? Math.min(1, value / max) : 0;
      root.style.setProperty("--cells", String(Math.max(1, Math.min(upright ? UPRIGHT : CELLS, max))));
      root.classList.toggle("low", share < .35);
      fill.style[upright ? "height" : "width"] = `${share * 100}%`;
    },
  };
}

/** A sign, its word and its value. `title`: what it means. */
export function chip(id: string, word: string, title = "") {
  const text = el("b"), root = el("span", { className: "chip", title }, sign(id), word, text);
  return {
    root,
    set(value: string, isBad = false) {
      text.textContent = value;
      root.classList.toggle("bad", isBad);
    },
  };
}

/** The levels of a shield, one point for each. */
export function pips(name: string) {
  const points = el("span", { className: "points" }), root = el("span", { className: "pips", title: name }, sign("shield_generator"), points);
  let shown = "";
  return {
    root,
    set(level: number, full: number) {
      if (shown === `${level}/${full}`) return;
      shown = `${level}/${full}`;
      root.title = `${name}: ${level} of ${full}`;
      points.replaceChildren(...full ? Array.from({ length: full }, (_, i) => el("i", { className: i < level ? "on" : "" })) : ["No shield"]);
    },
  };
}

interface DiscOptions { onclick?: () => void; isKnown?: () => boolean }

/** A machine as a round sign: its color says what it does, the ring its structure, the number its level. `isKnown`: its state can be read. */
export function disc(live: LiveShip, machine: Machine, { onclick, isKnown = () => true }: DiscOptions = {}) {
  const { object, spec, state } = machine, level = el("small", { className: `tier t${object.tier}` });
  const root = onclick ? el("button", { onclick }) : el("span", { title: object.name });
  root.append(sign(object.component), level);
  return {
    root,
    update() {
      const known = isKnown(), status = statusOf(live, machine), left = state.structure / spec.structure, won = levelsWon(machine);
      root.className = `disc ${known ? status.replace(" ", "-") : "unknown"}`;
      root.classList.toggle("low", left < .35);
      root.style.setProperty("--left", `${known ? left * 100 : 0}%`);
      level.textContent = String(known && status === "running" ? levelOf(machine) : object.tier);
      level.classList.toggle("won", known && status === "running" && won > 0);
      if (onclick && hasSwitch(machine)) press(root, isSwitchedOn(live, machine));
    },
  };
}
