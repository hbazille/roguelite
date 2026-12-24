import { el, press } from "../../../ui";
import { toolButton } from "../../controls/controls";
import type { Editor, Tool } from "../editor";
import { partTier } from "./partTier";

const TOOLS: { id: Tool; name: string; key: string }[] = [
  { id: "select", name: "Select", key: "V" },
  { id: "floor", name: "Floor", key: "F" },
  { id: "wall", name: "Wall", key: "W" },
  { id: "door", name: "Door", key: "D" },
  { id: "erase", name: "Erase", key: "X" },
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
    const turn: Hint[] = canTurn(held) ? [["R", "turn"]] : [];
    return [["Click", held.last ? "place another" : "place"], ...turn, ["Esc", held.from ? "put back" : "done"]];
  }
  if (tool === "floor") return [["Drag", "add floor"], ["Right drag", "move the view"], ["Esc", "done"]];
  if (tool === "wall" || tool === "door") return [["Drag", `add ${tool}s in a line`], ["1–4", "tier"], ["Esc", "done"]];
  if (tool === "erase") return [["Drag", "erase the same kind"], ["Esc", "done"]];
  if (!selected) return [["Drag", "move the view"], ["Wheel", "zoom"], ["Click", "select"]];
  const first: Hint[] = "component" in selected ? [["Drag", "move"]] : selected.upgrade.type === "door" ? [["O", "open or close"]] : [];
  return [...first, ["Del", "remove"], ["Esc", "deselect"]];
}
