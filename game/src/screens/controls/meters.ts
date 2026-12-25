import { levelOf, levelsWon, type LiveShip, type Machine, statusOf } from "../../sim/live";
import { t } from "../../text";
import { el } from "../../ui";
import { sign } from "./signs";

/** More cells than this are too thin to be counted. */
const CELLS = 24;
/** Cells of energy in one column. */
const COLUMN = 7;

/** A bar cut into cells. `kind` gives its color, in meters.css. */
export function cells(kind: string) {
  const fill = el("i"), root = el("u", { className: `cells ${kind}` }, fill);
  return {
    root,
    set(value: number, max: number) {
      const share = max > 0 ? Math.min(1, value / max) : 0;
      root.style.setProperty("--cells", String(Math.max(1, Math.min(CELLS, max))));
      root.classList.toggle("low", share < .35);
      fill.style.width = `${share * 100}%`;
    },
  };
}

/** One cell for each energy, from the bottom, in as many columns as needed. */
export function energyCells() {
  const root = el("u", { className: "energy" });
  let shown: HTMLElement[] = [];
  return {
    root,
    set(value: number, max: number) {
      if (shown.length !== max) {
        const rows = Math.min(COLUMN, max);
        shown = Array.from({ length: max }, (_, i) => {
          const cell = el("i");
          cell.style.gridArea = `${rows - i % COLUMN} / ${Math.floor(i / COLUMN) + 1}`;
          return cell;
        });
        root.replaceChildren(...shown);
      }
      shown.forEach((cell, i) => cell.classList.toggle("on", i < value));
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
      root.title = t("{name}: {text}", { name, text: t("{count} of {all}", { count: level, all: full }) });
      points.replaceChildren(...full ? Array.from({ length: full }, (_, i) => el("i", { className: i < level ? "on" : "" })) : [t("No shield")]);
    },
  };
}

/** The machines of the same component together, in the order of the first of each. */
export function kindsOf(machines: Machine[]): Machine[][] {
  const kinds = new Map<string, Machine[]>();
  for (const machine of machines) kinds.set(machine.object.component, [...kinds.get(machine.object.component) ?? [], machine]);
  return [...kinds.values()];
}

/**
 * Machines of one kind as a round sign: its color says what they do, the ring their structure, the number the level when it is alone.
 * `isKnown`: their state can be read.
 */
export function disc(live: LiveShip, machines: Machine[], isKnown = () => true) {
  const lead = () => machines.filter((m) => statusOf(live, m) === "running").sort((a, b) => levelOf(b) - levelOf(a))[0] ?? machines[0]!;
  const { object } = lead(), level = el("small"), sum = (of: (machine: Machine) => number) => machines.reduce((all, m) => all + of(m), 0);
  const root = el("span", { title: object.name }, sign(object.component), level);
  return {
    root,
    update() {
      const machine = lead(), { tier } = machine.object, known = isKnown(), status = statusOf(live, machine), isRunning = known && status === "running";
      const left = sum((m) => m.state.structure) / sum((m) => m.spec.structure);
      root.className = `disc ${known ? status.replace(" ", "-") : "unknown"}`;
      root.classList.toggle("low", left < .35);
      root.style.setProperty("--left", `${known ? left * 100 : 0}%`);
      level.hidden = machines.length > 1;
      level.textContent = String(isRunning ? levelOf(machine) : tier);
      level.className = `tier t${tier}`;
      level.classList.toggle("won", isRunning && levelsWon(machine) > 0);
    },
  };
}
