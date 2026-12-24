import { defeatOf, lacksOf } from "../../../sim/live";
import { el, press } from "../../../ui";
import { brand, type Link, roundButton } from "../../controls/controls";
import { cells } from "../../controls/meters";
import type { Helm } from "../helm";
import { hold } from "./hold";

interface Options {
  title: string | HTMLElement;
  exit: Link;
  /** Puts the ship in the middle of the view. */
  center: () => void;
  /** Starts again with a new ship. */
  restart?: () => void;
  canFill: boolean;
  /** In the middle, beside the state of the ship. */
  more?: HTMLElement;
}

/** Top of the screen: the hull, what the ship keeps, and time. */
export function topBar(helm: Helm, { title, exit, center, restart, canFill, more }: Options) {
  const { live, clock } = helm, status = el("div", { className: "status" }), hull = cells("hull");
  const stock = hold(helm, canFill), tiles = [...live.tiles.values()];
  status.setAttribute("role", "status");
  const pause = roundButton("pause", "Pause", "Space", helm.togglePause);
  const fast = el("button", { className: "round", title: "Twice as fast", onclick: () => { clock.speed = clock.speed === 2 ? 1 : 2; } }, "×2");
  return {
    root: el("header", { className: "top" }, brand(title, exit), hull.root, stock.root,
      el("div", { className: "middle" }, status, ...(more ? [more] : [])),
      el("div", { className: "view" }, pause, fast,
        roundButton("center", "Center the ship", "Home", center), ...(restart ? [roundButton("undo", "Start again", "R", restart)] : []))),
    update() {
      const lacks = lacksOf(live), defeat = defeatOf(live), standing = tiles.filter((t) => t.state.structure > 0).length;
      status.textContent = defeat ?? (!clock.speed ? "Paused" : lacks.length ? `No ${lacks[0]!.toLowerCase()}` : "Flying");
      status.className = `status ${defeat ? "bad" : !clock.speed ? "" : lacks.length ? "bad" : "good"}`;
      status.title = lacks.map((name) => `No ${name.toLowerCase()}`).join("\n");
      hull.set(standing, tiles.length);
      hull.root.title = `Hull: ${standing} tiles of ${tiles.length}`;
      stock.update();
      press(pause, !clock.speed);
      press(fast, clock.speed === 2);
    },
  };
}
