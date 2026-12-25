import { t } from "../../../text";
import { el, press } from "../../../ui";
import { toolButton } from "../../controls/controls";
import type { Editor, Tool } from "../editor";
import { partTier } from "./partTier";

const TOOLS: { id: Tool; name: string; key: string }[] = [
  { id: "select", name: t("Select"), key: "V" },
  { id: "floor", name: t("Floor"), key: "F" },
  { id: "wall", name: t("Wall"), key: "W" },
  { id: "door", name: t("Door"), key: "D" },
  { id: "erase", name: t("Erase"), key: "X" },
];

type Hint = [key: string, what: string];

/** Bottom of the screen: the tools, and what the keys do now. */
export function dock(editor: Editor) {
  const buttons = TOOLS.map(({ id, name, key }) => toolButton(id, name, key, () => editor.setTool(id), id));
  const tiers = partTier(editor), hint = el("div", { className: "hint" });
  const extra = el("div", { className: "plate extra" }, tiers.root);
  const root = el("div", { className: "dock" }, hint, extra, el("div", { className: "plate tools" }, ...buttons));
  return {
    root,
    update() {
      TOOLS.forEach(({ id }, i) => press(buttons[i]!, editor.tool === id && !editor.held));
      tiers.update();
      extra.hidden = editor.tool !== "wall" && editor.tool !== "door";
      hint.replaceChildren(...hintsOf(editor).map(([key, what]) => el("span", {}, el("kbd", {}, key), what)));
    },
  };
}

function hintsOf({ held, tool, selected, canTurn }: Editor): Hint[] {
  if (held) {
    const turn: Hint[] = canTurn(held) ? [["R", t("turn")]] : [];
    return [[t("Click"), held.last ? t("place another") : t("place")], ...turn, [t("Esc"), held.from ? t("put back") : t("done")]];
  }
  if (tool === "floor") return [[t("Drag"), t("add floor")], [t("Right drag"), t("move the view")], [t("Esc"), t("done")]];
  if (tool === "wall" || tool === "door") {
    return [[t("Drag"), tool === "wall" ? t("add walls in a line") : t("add doors in a line")], ["1–4", t("tier")], [t("Esc"), t("done")]];
  }
  if (tool === "erase") return [[t("Drag"), t("erase the same kind")], [t("Esc"), t("done")]];
  if (!selected) return [[t("Drag"), t("move the view")], [t("Wheel"), t("zoom")], [t("Click"), t("select")]];
  const first: Hint[] = "component" in selected ? [[t("Drag"), t("move")]] : selected.upgrade.type === "door" ? [["O", t("open or close")]] : [];
  return [...first, [t("Del"), t("remove")], [t("Esc"), t("deselect")]];
}
