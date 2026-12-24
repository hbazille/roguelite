import { actionOf, type GameObject, type Mode } from "../../../sim/objects";
import type { PlacedComponent } from "../../../sim/ship";
import { el, press, replace } from "../../../ui";
import { type Picture, tierBadge, toolButton } from "../../controls/controls";
import { factsOf, list } from "../../controls/facts";
import { painter } from "../../controls/painter";
import type { Editor } from "../editor";
import type { Preview } from "../preview";

/**
 * Right side: what is selected or in hand. On top, what can be done with it; below, its details, which scroll when the screen is too low.
 * `scrap`: throws a component away, when what is removed goes to the storage.
 */
export function inspector(editor: Editor, preview: Preview, picture: Picture, scrap?: (component: PlacedComponent) => void) {
  const head = el("div", { className: "head" }), body = el("div", { className: "body" });
  const root = el("aside", { className: "plate inspector" }, head, body);
  const paint = painter(root);
  const remove = (name = "Remove") => toolButton("erase", name, "Del", () => editor.remove(), "danger");

  function commands(object: GameObject, placed?: PlacedComponent) {
    const turn = toolButton("turn", "Turn", "R", () => editor.turn(1));
    turn.disabled = !editor.canTurn(object);
    if (turn.disabled) turn.title = "Faces the stern";
    const move = toolButton("move", "Move", "M", () => { if (placed) editor.lift(placed); });
    const copy = toolButton("copy", "Copy", "C", () => { if (placed) editor.hold(placed.id, placed.rotation); });
    const lose = toolButton("erase", "Throw", "", () => { if (placed) scrap?.(placed); }, "danger");
    lose.title = "Throw away";
    move.disabled = copy.disabled = lose.disabled = !placed;
    // What this machine can be shown doing.
    const action = actionOf(object), now = preview.mode(object, true);
    const modes: [Mode, string][] = [["off", "Off"], ["running", "On"]];
    if (action) modes.push(["action", action[0]!.toUpperCase() + action.slice(1)]);
    const states = el("div", { className: "states" }, ...modes.map(([mode, name]) => {
      const button = el("button", { onclick: () => preview.try(object, mode) }, name);
      press(button, mode === now);
      return button;
    }));
    states.setAttribute("aria-label", "State of this machine");
    return [el("div", { className: "acts" }, turn, move, ...(scrap ? [remove("Store"), lose] : [copy, remove()])), states];
  }

  function component(object: GameObject, placed?: PlacedComponent) {
    return [
      el("div", { className: "portrait" }, picture(object, Math.min(56, 180 / Math.max(...object.size!)))),
      el("h2", {}, object.name), el("div", { className: "line" }, tierBadge(object.tier), el("small", {}, placed ? "On the ship" : "In hand")),
      list(factsOf(object)),
    ];
  }

  return {
    root,
    update() {
      const { held, selected } = editor;
      root.hidden = !held && !selected;
      const placed = editor.chosen, id = held?.id ?? placed?.id;
      const key = JSON.stringify([held?.id, held && !held.from, selected, id && preview.mode(editor.object({ id }), true)]);
      if (id) {
        const object = editor.object({ id });
        void paint(key, [object], () => {
          replace(head, commands(object, placed));
          replace(body, component(object, placed));
        });
      } else if (selected && "upgrade" in selected) void paint(key, [], () => {
        const { type, tier, open } = selected.upgrade, isDoor = type === "door", state = !isDoor ? "Always closed" : open ? "Open" : "Closed";
        const door = isDoor ? [toolButton("door", open ? "Close" : "Open", "O", () => editor.toggleDoor())] : [];
        replace(head, [el("div", { className: "acts" }, ...door, remove())]);
        replace(body, [el("h2", {}, isDoor ? "Door" : "Wall"), el("div", { className: "line" }, tierBadge(tier), el("small", {}, state))]);
      });
    },
  };
}
