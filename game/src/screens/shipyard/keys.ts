import type { Editor, Tool } from "./editor";
import type { Preview } from "./preview";

const TOOL_KEYS: Record<string, Tool> = { v: "select", f: "floor", w: "wall", d: "door", x: "erase" };

interface Options {
  preview: Preview;
  /** Puts the ship in the middle of the view. */
  fit: () => void;
  /** Without it, components only come from the storage. */
  canCopy: boolean;
}

/** The keyboard of the shipyard, until `signal`. */
export function listenKeys(editor: Editor, options: Options, signal: AbortSignal) {
  addEventListener("keydown", (e) => {
    // The keys belong to the field being filled, or to the window that is open over the shipyard.
    if (document.querySelector("dialog:modal") || e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.altKey) return;
    const run = e.ctrlKey || e.metaKey ? historyKey(editor, e) : plainKey(editor, e, options);
    if (!run) return;
    e.preventDefault();
    run();
  }, { signal });
}

const historyKey = (editor: Editor, { key, shiftKey }: KeyboardEvent) => ({ z: shiftKey ? editor.redo : editor.undo, y: editor.redo })[key.toLowerCase()];

function plainKey(editor: Editor, e: KeyboardEvent, { preview, fit, canCopy }: Options): (() => void) | undefined {
  const key = e.key.toLowerCase(), component = editor.chosen, tool = TOOL_KEYS[key];
  if (tool) return () => editor.setTool(tool);
  if (/^[1-4]$/.test(key)) return () => editor.setTier(Number(key));
  return {
    r: () => editor.turn(e.shiftKey ? -1 : 1),
    m: () => { if (component) editor.lift(component); },
    c: () => { if (component && canCopy) editor.hold(component.id, component.rotation); },
    o: () => editor.toggleDoor(),
    p: preview.toggle,
    home: fit,
    delete: () => editor.remove(),
    backspace: () => editor.remove(),
    escape: () => editor.cancel(),
  }[key];
}
