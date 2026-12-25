import { defeatOf, lacksOf } from "../../../sim/live";
import { t } from "../../../text";
import { el, press } from "../../../ui";
import { brand, type Link, roundButton } from "../../controls/controls";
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
  /** Beside the state of the ship. */
  more?: HTMLElement;
}

const lack = (name: string) => t("No {name}", { name: name.toLowerCase() });

/** Top of the screen: what the ship keeps, and time in the very middle, where the eyes are. */
export function topBar(helm: Helm, { title, exit, center, restart, canFill, more }: Options) {
  const { live, clock } = helm, status = el("div", { className: "status" }), stock = hold(helm, canFill);
  status.setAttribute("role", "status");
  const middle = roundButton("center", t("Center the ship"), "Home", center), pause = roundButton("pause", t("Pause"), "Space", helm.togglePause);
  const fast = el("button", { className: "round", title: t("Twice as fast"), onclick: () => { clock.speed = clock.speed === 2 ? 1 : 2; } }, "×2");
  pause.classList.add("pause");
  fast.classList.add("fast");
  middle.classList.add("center");
  return {
    root: el("header", { className: "top" },
      el("div", { className: "start" }, brand(title, exit), stock.root),
      el("div", { className: "time" }, pause, fast),
      el("div", { className: "end" }, status, ...(more ? [more] : []), el("div", { className: "view" },
        middle, ...(restart ? [roundButton("undo", t("Start again"), "R", restart)] : [])))),
    update() {
      const lacks = lacksOf(live), defeat = defeatOf(live);
      status.textContent = defeat ?? (!clock.speed ? t("Paused") : lacks.length ? lack(lacks[0]!) : t("Flying"));
      status.className = `status ${defeat ? "bad" : !clock.speed ? "" : lacks.length ? "bad" : "good"}`;
      status.title = lacks.map(lack).join("\n");
      stock.update();
      press(pause, !clock.speed);
      press(fast, clock.speed === 2);
    },
  };
}
