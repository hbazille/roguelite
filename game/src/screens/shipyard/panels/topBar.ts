import { carriedBy, needed, problems } from "../../../sim/ship";
import { el, press } from "../../../ui";
import { roundButton } from "../../controls/controls";
import { icon } from "../../controls/icons";
import type { Editor } from "../editor";

export interface Command { name: string; run: () => void }

interface Options {
  title: string | HTMLElement;
  exit: { label: string; href: string };
  /** Leaves with the ship. `whyNot`: why it cannot. */
  depart?: { label: string; whyNot: () => string | undefined; run: () => void };
  /** Where the ship can be tried, alive. */
  trial?: { label: string; href: string };
  /** In the menu. */
  commands: Command[];
  /** Activates the whole ship, or stops it. */
  power: { on: boolean; toggle: () => void };
  /** Puts the ship in the middle of the view. */
  center: () => void;
  /** Shows the versions of a component, where all of them can be taken. */
  find?: (component: string) => void;
}

/** Top of the screen: the state of the ship, history, view. */
export function topBar(editor: Editor, { title, exit, trial, depart, commands, power, center, find }: Options) {
  const status = el("div", { className: "status" }), tiles = el("strong"), carried = el("strong"), machines = el("strong");
  status.setAttribute("role", "status");
  const undo = roundButton("undo", "Undo", "Ctrl+Z", editor.undo), redo = roundButton("redo", "Redo", "Ctrl+Y", editor.redo);
  const run = roundButton("power", "Activate", "P", power.toggle);
  const menu = el("details", { className: "menu-box" }, el("summary", { title: "Ship file" }, icon("menu")));
  menu.append(el("div", { className: "plate" }, ...commands.map((c) => el("button", { onclick: () => { menu.open = false; c.run(); } }, c.name))));
  const go = depart && el("button", { className: "trial", onclick: depart.run }, depart.label);
  const checklist = el("div", { className: "checklist" });
  checklist.setAttribute("aria-label", "Needed to fly");
  const root = el("header", { className: "top" },
    el("div", { className: "plate brand" }, el("a", { href: exit.href }, `← ${exit.label}`), el("h1", {}, title)),
    el("div", { className: "middle" },
      el("div", { className: "plate state" }, status, el("span", {}, tiles, " tiles"),
        el("span", { title: "Tiles that the engines can carry in a jump. What is left helps to dodge" }, carried, " carried"),
        el("span", {}, machines, " machines")),
      checklist),
    el("div", { className: "plate view" },
      ...(trial ? [el("a", { className: "trial", href: trial.href }, trial.label)] : []), ...(go ? [go] : []), undo, redo,
      roundButton("center", "Center the ship", "Home", center), run, ...(commands.length ? [menu] : [])));
  return {
    root,
    update() {
      const { ship, objects } = editor, isMoving = !!editor.held?.from;
      const broken = problems(ship, objects), needs = needed(ship, objects), lacks = needs.filter((n) => !n.found);
      const strength = carriedBy(ship, objects), isHeavy = strength < ship.tiles.length;
      const refused = isMoving ? undefined : depart?.whyNot();
      const says = [editor.notice, ...broken.map((p) => p.rule), refused].filter((text) => text !== undefined);
      const reasons = [...new Set(says), ...(lacks.length ? ["Not ready to fly"] : isHeavy ? ["Too heavy to jump"] : [])];
      if (go) {
        go.disabled = isMoving || !!refused;
        go.title = refused ?? "";
      }
      // The component being moved is not missing: it is in hand.
      status.textContent = isMoving ? "Moving a machine" : reasons[0] ?? "Ready to fly";
      status.className = `status ${isMoving ? "" : reasons.length ? "bad" : "good"}`;
      status.title = reasons.join("\n");
      // What is still to place, one click away from its versions.
      checklist.hidden = !lacks.length || isMoving;
      checklist.replaceChildren(...needs.map(({ component, name, found }) => {
        const options = { className: found ? "found" : "", title: found ? "On the ship" : "Show the parts", onclick: () => find?.(component) };
        return el("button", options, `${found ? "✓" : "✕"} ${name}`);
      }));
      tiles.textContent = String(ship.tiles.length);
      carried.textContent = String(strength);
      machines.textContent = String(ship.components.length);
      undo.disabled = !editor.canUndo;
      redo.disabled = !editor.canRedo;
      press(run, power.on);
    },
  };
}
