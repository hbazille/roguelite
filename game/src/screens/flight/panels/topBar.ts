import { airOf, defeatOf, driveOf, dronesOf, energyOf, lacksOf, shieldOf } from "../../../sim/live";
import { el, press } from "../../../ui";
import { gauge, roundButton } from "../../controls/controls";
import { percent } from "../../controls/facts";
import type { Helm } from "../helm";

export interface Link { label: string; href: string }

interface Options {
  title: string | HTMLElement;
  exit: Link;
  /** Puts the ship in the middle of the view. */
  center: () => void;
  /** Starts again with a new ship. */
  restart?: () => void;
}

/** Top of the screen: what the whole ship has, and its time. */
export function topBar(helm: Helm, { title, exit, center, restart }: Options) {
  const { live, clock } = helm, status = el("div", { className: "status" });
  status.setAttribute("role", "status");
  const energy = gauge("Energy", "energy", (used, given) => `${used} / ${given}`), shield = gauge("Shield", "charge");
  const air = gauge("Oxygen", "air", percent);
  const facts = {
    Jump: () => driveOf(live).grounded ?? "ready",
    Dodge: () => percent(driveOf(live).evasion),
    Drones: () => { const { ready, all } = dronesOf(live); return `${ready}/${all}`; },
  };
  const values = Object.entries(facts).map(([name, read]) => ({ read, text: el("strong"), name }));
  const pause = roundButton("pause", "Pause", "Space", helm.togglePause);
  const fast = el("button", { className: "round", title: "Twice as fast", onclick: () => { clock.speed = clock.speed === 2 ? 1 : 2; } }, "×2");
  const root = el("header", { className: "top" },
    el("div", { className: "plate brand" }, el("a", { href: exit.href }, `← ${exit.label}`), el("h1", {}, title)),
    el("div", { className: "middle" }, el("div", { className: "plate state" }, status, energy.root, shield.root, air.root,
      ...values.map(({ name, text }) => el("span", {}, name, " ", text)))),
    el("div", { className: "plate view" }, pause, fast,
      roundButton("center", "Center the ship", "Home", center), ...(restart ? [roundButton("undo", "Start again", "R", restart)] : [])));
  return {
    root,
    update() {
      const lacks = lacksOf(live), { given, used } = energyOf(live), { level, full } = shieldOf(live);
      const defeat = defeatOf(live);
      status.textContent = defeat ?? (!clock.speed ? "Paused" : lacks.length ? `No ${lacks[0]!.toLowerCase()}` : "Flying");
      status.className = `status ${defeat ? "bad" : !clock.speed ? "" : lacks.length ? "bad" : "good"}`;
      status.title = lacks.map((name) => `No ${name.toLowerCase()}`).join("\n");
      energy.set(used, given);
      shield.set(level, full);
      air.set(airOf(live), 1);
      const { carried, tiles } = driveOf(live);
      values[0]!.text.title = `The engines carry ${carried} tiles, the ship has ${tiles}`;
      for (const { read, text } of values) text.textContent = String(read());
      press(pause, !clock.speed);
      press(fast, clock.speed === 2);
    },
  };
}
