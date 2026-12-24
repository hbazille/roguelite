import { needed, problems } from "../../../sim/ship";
import { el, press } from "../../../ui";
import type { Editor } from "../editor";
import { type Icon, icon } from "../icons";

export interface Command { name: string; run: () => void }

interface Options {
  exit: { label: string; href: string };
  /** In the menu. */
  commands: Command[];
  /** Activates the whole ship, or stops it. */
  power: { on: boolean; toggle: () => void };
  /** Puts the ship in the middle of the view. */
  center: () => void;
  /** Shows the versions of a component. */
  find: (component: string) => void;
}

/** Top of the screen: the state of the ship, history, view. */
export function topBar(editor: Editor, { exit, commands, power, center, find }: Options) {
  const status = el("div", { className: "status" }), tiles = el("strong"), machines = el("strong");
  status.setAttribute("role", "status");
  const small = (image: Icon, label: string, key: string, run: () => void) => {
    const button = el("button", { className: "round", title: `${label} (${key})`, onclick: run }, icon(image));
    button.setAttribute("aria-label", label);
    return button;
  };
  const undo = small("undo", "Undo", "Ctrl+Z", editor.undo), redo = small("redo", "Redo", "Ctrl+Y", editor.redo);
  const run = small("power", "Activate", "P", power.toggle);
  const menu = el("details", { className: "menu-box" }, el("summary", { title: "Ship file" }, icon("menu")));
  menu.append(el("div", { className: "plate" }, ...commands.map((c) => el("button", { onclick: () => { menu.open = false; c.run(); } }, c.name))));
  const checklist = el("div", { className: "checklist" });
  checklist.setAttribute("aria-label", "Needed to fly");
  const root = el("header", { className: "top" },
    el("div", { className: "plate brand" }, el("a", { href: exit.href }, `← ${exit.label}`), el("h1", {}, "Shipyard")),
    el("div", { className: "middle" },
      el("div", { className: "plate state" }, status, el("span", {}, tiles, " tiles"), el("span", {}, machines, " machines")),
      checklist),
    el("div", { className: "plate view" }, undo, redo, small("center", "Center the ship", "Home", center), run, menu));
  return {
    root,
    update() {
      const { ship, objects } = editor, isMoving = !!editor.held?.from;
      const broken = problems(ship, objects), needs = needed(ship, objects), lacks = needs.filter((n) => !n.found);
      const reasons = [...new Set(broken.map((p) => p.rule)), ...(lacks.length ? ["Not ready to fly"] : [])];
      // The component being moved is not missing: it is in hand.
      status.textContent = isMoving ? "Moving a machine" : reasons[0] ?? "Ready to fly";
      status.className = `status ${isMoving ? "" : reasons.length ? "bad" : "good"}`;
      status.title = reasons.join("\n");
      // What is still to place, one click away from its versions.
      checklist.hidden = !lacks.length || isMoving;
      checklist.replaceChildren(...needs.map(({ component, name, found }) => {
        const options = { className: found ? "found" : "", title: found ? "On the ship" : "Show the parts", onclick: () => find(component) };
        return el("button", options, `${found ? "✓" : "✕"} ${name}`);
      }));
      tiles.textContent = String(ship.tiles.length);
      machines.textContent = String(ship.components.length);
      undo.disabled = !editor.canUndo;
      redo.disabled = !editor.canRedo;
      press(run, power.on);
    },
  };
}
