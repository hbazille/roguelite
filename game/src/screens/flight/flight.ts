// First: the styles of the folders below complete them.
import "../controls/plates.css";
import "./flight.css";
import type { Battle } from "../../sim/battle";
import type { LiveShip } from "../../sim/live";
import { el } from "../../ui";
import type { Catalog } from "../../view/objects";
import type { Cleanup } from "../screen";
import { aimDock } from "./aiming";
import { battlePanels } from "./battle";
import { Helm } from "./helm";
import { inspector } from "./panels/inspector";
import { logPanel } from "./panels/log";
import { type Link, topBar } from "./panels/topBar";
import { units } from "./panels/units";
import { openStage } from "./stage";

interface Options {
  catalog: Catalog;
  live: LiveShip;
  /** With an enemy: `live` is then the first ship of the battle. `finish`: what comes after it. */
  fight?: { battle: Battle; finish: () => void };
  title: string | HTMLElement;
  exit: Link;
  /** Starts again with a new ship. */
  restart?: () => void;
  /** The player can add items to the storage. */
  canFill?: boolean;
  /** A panel at the bottom, to do more on the ship. */
  tools?: (helm: Helm) => { root: HTMLElement; update: () => void };
}

/** Seconds between two updates of the panels. The ship itself moves at each frame. */
const REFRESH = .1;

/** The screen where the player commands a ship that lives. */
export async function openFlight(root: HTMLElement, options: Options): Promise<Cleanup> {
  const { catalog, live, fight, title, exit, restart, tools, canFill = false } = options;
  const helm = new Helm(live, fight?.battle), stage = el("div", { className: "stage" });
  const screen = el("main", { className: "plates flight" }, stage);
  root.append(screen);

  const left = units(helm, catalog.families, canFill), right = inspector(helm), log = logPanel(helm), more = tools?.(helm);
  const aim = aimDock(helm.aiming, helm.cancel), enemy = fight && battlePanels(helm, fight.battle, fight.finish);
  let shown = -1;
  const { fit, close } = await openStage(stage, helm, {
    cover: { left: 344, right: 284, top: 90, bottom: 130 },
    refresh(seconds) {
      if (seconds - shown < REFRESH) return;
      shown = seconds;
      update();
    },
  });
  const top = topBar(helm, { title, exit, center: fit, restart });
  const dock = el("div", { className: "dock" }, ...[aim.root, more?.root, enemy?.escape].filter((part) => part !== undefined));
  const side = el("div", { className: "side" }, ...(enemy ? [enemy.foe] : []), right.root);
  screen.append(left.root, side, dock, log.root, top.root, ...(enemy?.notices ?? []));

  function update() {
    for (const part of [left, right, top, more, aim, log, enemy]) part?.update();
  }
  update();

  const events = new AbortController();
  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const run = { " ": helm.togglePause, home: fit, r: restart, escape: helm.cancel }[e.key.toLowerCase()];
    if (!run) return;
    e.preventDefault();
    run();
  }, { signal: events.signal });

  return () => {
    events.abort();
    close();
  };
}
