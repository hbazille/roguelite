import { carriedBy, needed, problems } from "../../../sim/ship";
import { t } from "../../../text";
import { el, press } from "../../../ui";
import { brand, type Link, roundButton } from "../../controls/controls";
import { icon } from "../../controls/icons";
import type { Editor } from "../editor";

export interface Command { name: string; run: () => void }

interface Options {
  title: string | HTMLElement;
  exit: Link;
  /** Leaves with the ship. `whyNot`: why it cannot. */
  depart?: { label: string; whyNot: () => string | undefined; run: () => void };
  /** What opens the reserve and the shop, during a run. */
  windows?: HTMLElement[];
  /** Where the ship can be tried, alive. */
  trial?: Link;
  /** In the menu. */
  commands: Command[];
  /** Activates the whole ship, or stops it. */
  power: { on: boolean; toggle: () => void };
  /** Puts the ship in the middle of the view. */
  center: () => void;
}

/** Top of the screen: the state of the ship, history, view. */
export function topBar(editor: Editor, { title, exit, trial, depart, windows = [], commands, power, center }: Options) {
  const status = el("div", { className: "status" }), tiles = el("strong"), carried = el("strong"), machines = el("strong");
  status.setAttribute("role", "status");
  const undo = roundButton("undo", t("Undo"), "Ctrl+Z", editor.undo), redo = roundButton("redo", t("Redo"), "Ctrl+Y", editor.redo);
  const run = roundButton("power", t("Activate"), "P", power.toggle);
  const menu = el("details", { className: "menu-box" }, el("summary", { title: t("Ship file") }, icon("menu")));
  menu.append(el("div", { className: "plate" }, ...commands.map((c) => el("button", { onclick: () => { menu.open = false; c.run(); } }, c.name))));
  const go = depart && el("button", { className: "trial", onclick: depart.run }, depart.label);
  const root = el("header", { className: "top" },
    brand(title, exit),
    el("div", { className: "middle state" }, status, el("span", {}, tiles, ` ${t("tiles")}`),
      el("span", { title: t("Tiles that the engines can carry in a jump. What is left helps to dodge") }, carried, ` ${t("carried")}`),
      el("span", {}, machines, ` ${t("machines")}`)),
    el("div", { className: "view" },
      ...(trial ? [el("a", { className: "trial", href: trial.href }, trial.label)] : []), ...windows, ...(go ? [go] : []), undo, redo,
      roundButton("center", t("Center the ship"), "Home", center), run, ...(commands.length ? [menu] : [])));
  return {
    root,
    update() {
      const { ship, objects } = editor, isMoving = !!editor.held?.from;
      const broken = problems(ship, objects), isReady = needed(ship, objects).every((n) => n.found);
      const strength = carriedBy(ship, objects), isHeavy = strength < ship.tiles.length;
      const refused = isMoving ? undefined : depart?.whyNot();
      const says = [editor.notice, ...broken.map((p) => p.rule), refused].filter((text) => text !== undefined);
      const reasons = [...new Set(says), ...(!isReady ? [t("Not ready to fly")] : isHeavy ? [t("Too heavy to jump")] : [])];
      if (go) {
        go.disabled = isMoving || !!refused;
        go.title = refused ?? "";
      }
      status.textContent = isMoving ? t("Moving a machine") : reasons[0] ?? t("Ready to fly");
      status.className = `status ${isMoving ? "" : reasons.length ? "bad" : "good"}`;
      status.title = reasons.join("\n");
      tiles.textContent = String(ship.tiles.length);
      carried.textContent = String(strength);
      machines.textContent = String(ship.components.length);
      undo.disabled = !editor.canUndo;
      redo.disabled = !editor.canRedo;
      press(run, power.on);
    },
  };
}
