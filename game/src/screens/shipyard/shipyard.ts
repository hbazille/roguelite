// First: the styles of the folders below complete them.
import "../controls/plates.css";
import "./shipyard.css";
import type { GameObject } from "../../sim/objects";
import type { Run } from "../../sim/run";
import type { Ship } from "../../sim/ship";
import { el } from "../../ui";
import type { Catalog } from "../../view/objects";
import type { Cleanup } from "../screen";
import { openBoard } from "./board";
import { Editor } from "./editor";
import { listenKeys } from "./keys";
import { dock } from "./panels/dock";
import { generatorDock } from "./panels/generatorDock";
import { inspector } from "./panels/inspector";
import { partsPanel } from "./panels/partsPanel";
import { type Command, topBar } from "./panels/topBar";
import { Preview } from "./preview";
import { Depot, tripPanels } from "./trip";

interface Options {
  catalog: Catalog;
  ship: Ship;
  /** What the player can take for free. */
  parts?: GameObject[];
  /** During a run: the player builds with its storage, then jumps. */
  trip?: { run: Run; depart: (run: Run) => void };
  /** The name of the screen, or something to choose the ship. */
  title?: string | HTMLElement;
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

/** The screen where the player builds the ship. */
export async function openShipyard(root: HTMLElement, options: Options): Promise<Cleanup> {
  const { catalog, ship, parts = [], trip, title = "Shipyard", exit, trial, commands, generator, save } = options;
  let saved = ship, maker: ReturnType<typeof generatorDock> | undefined;
  const changed = () => {
    update();
    board.refresh();
    // The same place shows what is selected.
    if (editor.selected || editor.held) maker?.close();
    // While a component is in hand, the ship is not complete.
    if (!editor.held?.from && editor.ship !== saved) save?.(saved = editor.ship);
  };
  const depot = trip && new Depot(trip.run, changed), editor = depot?.editor ?? new Editor(catalog.objects, ship, changed);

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
  const extra = depot && tripPanels(depot, { picture, carry });
  const free = extra ? undefined : partsPanel(editor, { parts, colors: catalog.families, picture, carry });
  const right = inspector(editor, preview, picture, depot?.scrap);
  const depart = trip && depot && { label: "Jump", whyNot: depot.whyNotLeave, run: () => trip.depart(depot.leave()) };
  const bottom = dock(editor), top = topBar(editor, {
    title, exit, trial, depart, commands: commands?.(editor) ?? [], power: preview, center: fit, find: free?.show,
  });
  const panels = [extra?.storage ?? free, right, bottom, top, extra?.shop].filter((panel) => panel !== undefined);
  const update = () => { for (const panel of panels) void panel.update(); };
  screen.append(...panels.map((panel) => panel.root));
  if (generator) {
    maker = generatorDock(generator((made) => { editor.load(made); fit(); }));
    screen.append(maker.root);
  }
  screen.append(tip);
  if (!ship.tiles.length) editor.setTool("floor");
  update();

  const events = new AbortController();
  listenKeys(editor, { preview, fit, canCopy: !depot }, events.signal);

  return () => {
    events.abort();
    board.close();
  };
}
