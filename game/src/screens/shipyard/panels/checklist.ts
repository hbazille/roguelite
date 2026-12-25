import { needed } from "../../../sim/ship";
import { t } from "../../../text";
import { el } from "../../../ui";
import type { Editor } from "../editor";

/** Over the view: the machines needed to fly, as long as one is missing. `find`: shows the versions of a component, where all of them can be taken. */
export function checklist(editor: Editor, find?: (component: string) => void) {
  const root = el("div", { className: "checklist" });
  root.setAttribute("aria-label", t("Needed to fly"));
  return {
    root,
    update() {
      const needs = needed(editor.ship, editor.objects);
      // The component being moved is not missing: it is in hand.
      root.hidden = needs.every((n) => n.found) || !!editor.held?.from;
      root.replaceChildren(...needs.map(({ component, name, found }) => {
        const options = { className: found ? "found" : "", title: found ? t("On the ship") : t("Show the parts"), onclick: () => find?.(component) };
        return el("button", options, `${found ? "✓" : "✕"} ${name}`);
      }));
    },
  };
}
