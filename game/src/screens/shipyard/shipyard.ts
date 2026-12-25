// First: the styles of the folders below complete them.
import "../controls/plates.css";
import "./shipyard.css";
import type { GameObject } from "../../sim/objects";
import type { Run } from "../../sim/run";
import type { Ship } from "../../sim/ship";
import { t } from "../../text";
import { el } from "../../ui";
import { coverOf } from "../../view/camera";
import type { Catalog } from "../../view/objects";
import type { Link } from "../controls/controls";
import type { Cleanup } from "../screen";
import { openBoard } from "./board";
import { Editor } from "./editor";
import { listenKeys } from "./keys";
import { checklist } from "./panels/checklist";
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
  exit: Link;
  /** Where the ship can be tried, alive. */
  trial?: Link;
  /** More commands, in the menu. */
  commands?: (editor: Editor) => Command[];
  /** Content of a panel that makes whole ships, opened by its own button. */
  generator?: (show: (ship: Ship) => void) => HTMLElement;
  /** A panel over the ship that tells the player what to do: a lesson. `depot`: during a run. */
  guide?: (editor: Editor, depot?: Depot) => HTMLElement;
  /** Called after each change of the ship. */
  save?: (ship: Ship) => void;
}

/** The screen where the player builds the ship. */
export async function openShipyard(root: HTMLElement, options: Options): Promise<Cleanup> {
  const { catalog, ship, parts = [], trip, title = t("Shipyard"), exit, trial, commands, generator, guide, save } = options;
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
  const stage = el("div", { className: "stage" }), room = el("div", { className: "room" }), tip = el("div", { className: "tip", hidden: true });
  const screen = el("main", { className: "plates shipyard" }, stage, room);
  root.append(screen);

  const board = await openBoard(stage, editor, {
    preview,
    cover: () => coverOf(stage, room),
    say(text, x, y) {
      tip.hidden = !text;
      tip.textContent = text ?? "";
      tip.style.translate = `${x + 22}px ${y + 22}px`;
    },
  });
  const { picture, carry, fit } = board;
  const leave = () => { if (trip && depot) trip.depart(depot.leave()); }, extra = depot && tripPanels(depot, { picture, carry }, leave);
  const free = extra ? undefined : partsPanel(editor, { parts, colors: catalog.families, picture, carry });
  const right = inspector(editor, preview, picture, depot?.scrap);
  // What is still in the reserve would be lost: the player says so first.
  const run = () => extra?.reserve.hasAny() ? extra.reserve.show(true) : leave();
  const depart = depot && { label: t("Jump now"), whyNot: depot.whyNotLeave, run };
  const bottom = dock(editor, depot), top = topBar(editor, {
    title, exit, trial, depart, windows: extra && [extra.reserve.button, extra.shop.button], commands: commands?.(editor) ?? [], power: preview, center: fit,
  }), needs = checklist(editor, free?.show);
  const panels = [top, extra?.storage ?? free, right, extra?.reserve, extra?.shop, bottom, needs].filter((panel) => panel !== undefined);
  const update = () => { for (const panel of panels) void panel.update(); };
  maker = generator && generatorDock(generator((made) => { editor.load(made); fit(); }));
  room.append(needs.root);
  if (guide) screen.append(guide(editor, depot));
  screen.append(top.root, ...[extra?.storage ?? free].flatMap((panel) => panel ? [panel.root] : []),
    el("div", { className: "aside" }, right.root, ...(maker ? [maker.root] : [])), bottom.root, tip, ...(extra ? [extra.reserve.root, extra.shop.root] : []));
  if (!ship.tiles.length) editor.setTool("floor");
  update();
  // The ship stands in what the panels leave free: they must be there first.
  fit();

  const events = new AbortController();
  listenKeys(editor, { preview, fit, canCopy: !depot }, events.signal);

  return () => {
    events.abort();
    board.close();
  };
}
