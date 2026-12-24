import type { GameObject } from "../../sim/objects";
import type { Ship } from "../../sim/ship";
import { el } from "../../ui";
import type { Catalog } from "../../view/objects";
import type { Cleanup } from "../screen";
import { openBoard } from "./board";
import { Editor, type Tool } from "./editor";
import { dock } from "./panels/dock";
import { generatorDock } from "./panels/generatorDock";
import { inspector } from "./panels/inspector";
import { partsPanel } from "./panels/partsPanel";
import { type Command, topBar } from "./panels/topBar";
import { Preview } from "./preview";
import "../controls/plates.css";
import "./shipyard.css";

interface Options {
  catalog: Catalog;
  ship: Ship;
  /** What the player can take. The game will give the offers of the shop. */
  parts: GameObject[];
  exit: { label: string; href: string };
  /** Where the ship can be tried, alive. */
  trial?: { label: string; href: string };
  /** More commands, in the menu. */
  commands?: (editor: Editor) => Command[];
  /** Content of a panel that makes whole ships, opened by its own button. */
  generator?: (show: (ship: Ship) => void) => HTMLElement;
  /** Called after each change of the ship. */
  save?: (ship: Ship) => void;
}

const TOOL_KEYS: Record<string, Tool> = { v: "select", f: "floor", w: "wall", d: "door", x: "erase" };

/** The screen where the player builds the ship. */
export async function openShipyard(root: HTMLElement, { catalog, ship, parts, exit, trial, commands, generator, save }: Options): Promise<Cleanup> {
  let saved = ship, maker: ReturnType<typeof generatorDock> | undefined;
  const editor = new Editor(catalog.objects, ship, () => {
    for (const part of [left, right, bottom, top]) void part.update();
    board.refresh();
    // The same place shows what is selected.
    if (editor.selected || editor.held) maker?.close();
    // While a component is in hand, the ship is not complete.
    if (!editor.held?.from && editor.ship !== saved) save?.(saved = editor.ship);
  });

  const preview = new Preview(() => {
    top.update();
    void right.update();
  });
  const stage = el("div", { className: "stage" }), tip = el("div", { className: "tip", hidden: true });
  const screen = el("main", { className: "plates shipyard" }, stage);
  root.append(screen);

  const board = await openBoard(stage, editor, {
    preview,
    cover: () => ({ left: 344, right: 284, top: 90, bottom: 130 }),
    say(text, x, y) {
      tip.hidden = !text;
      tip.textContent = text ?? "";
      tip.style.translate = `${x + 22}px ${y + 22}px`;
    },
  });
  const { picture, carry, fit } = board;
  const left = partsPanel(editor, { parts, colors: catalog.families, picture, carry }), right = inspector(editor, preview, picture);
  const bottom = dock(editor), top = topBar(editor, { exit, trial, commands: commands?.(editor) ?? [], power: preview, center: fit, find: left.show });
  screen.append(left.root, right.root, bottom.root, top.root);
  if (generator) {
    maker = generatorDock(generator((made) => { editor.load(made); fit(); }));
    screen.append(maker.root);
  }
  screen.append(tip);
  for (const part of [left, right, bottom, top]) void part.update();

  const events = new AbortController();
  addEventListener("keydown", (e) => {
    // The keys belong to the field being filled.
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
    const key = e.key.toLowerCase(), component = editor.chosen;
    const run = e.ctrlKey || e.metaKey
      ? { z: e.shiftKey ? editor.redo : editor.undo, y: editor.redo }[key]
      : e.altKey ? undefined
      : TOOL_KEYS[key] ? () => editor.setTool(TOOL_KEYS[key]!)
      : /^[1-4]$/.test(key) ? () => editor.setTier(Number(key))
      : {
        r: () => editor.turn(e.shiftKey ? -1 : 1),
        m: () => component && editor.lift(component),
        c: () => component && editor.hold(component.id, component.rotation),
        o: () => editor.toggleDoor(),
        p: preview.toggle,
        home: fit,
        delete: () => editor.remove(),
        backspace: () => editor.remove(),
        escape: () => editor.cancel(),
      }[key];
    if (!run) return;
    e.preventDefault();
    run();
  }, { signal: events.signal });

  return () => {
    events.abort();
    board.close();
  };
}
