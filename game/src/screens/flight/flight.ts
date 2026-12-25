// First: the styles of the folders below complete them.
import "../controls/plates.css";
import "../controls/meters.css";
import "./flight.css";
import type { LiveShip } from "../../sim/live";
import { el } from "../../ui";
import type { Catalog } from "../../view/objects";
import type { Link, Picture } from "../controls/controls";
import type { Cleanup } from "../screen";
import { aimDock } from "./aiming";
import { battlePanels, type Fight } from "./battle";
import { Helm } from "./helm";
import { crewPanel } from "./panels/crew";
import { inspector } from "./panels/inspector";
import { logPanel } from "./panels/log";
import { systemsPanel } from "./panels/systems";
import { topBar } from "./panels/topBar";
import { openStage } from "./stage";

interface Options {
  catalog: Catalog;
  live: LiveShip;
  /** With an enemy: `live` is then the first ship of the battle. */
  fight?: Fight;
  title: string | HTMLElement;
  exit: Link;
  /** Starts again with a new ship. */
  restart?: () => void;
  /** The player can add items to the storage. */
  canFill?: boolean;
  /** A panel at the place of the enemy, to do more on the ship. */
  tools?: (helm: Helm) => { root: HTMLElement; update: () => void };
  /** A panel over the ship that tells the player what to do: a lesson. */
  guide?: (helm: Helm) => HTMLElement;
}

/** Seconds between two updates of the panels. The ship itself moves at each frame. */
const REFRESH = .1;

/** The screen where the player commands a ship that lives: the ship in the middle, the enemy in its frame on the right. */
export async function openFlight(root: HTMLElement, options: Options): Promise<Cleanup> {
  const { catalog, live, fight, title, exit, restart, tools, guide, canFill = false } = options;
  const helm = new Helm(live, fight?.battle), space = el("div", { className: "stage" });
  const picture: Picture = (object, scale) => stage.picture(object, scale);
  const aim = aimDock(helm.aiming, helm.cancel), enemy = fight && battlePanels(helm, fight, { aim: aim.root, picture, exit }), more = tools?.(helm);
  const about = inspector(helm), log = logPanel(helm), crew = crewPanel(helm), systems = systemsPanel(helm, catalog.families);
  const top = topBar(helm, { title, exit, center: () => stage.fit(), restart, canFill, more: enemy?.escape });
  const room = el("div", { className: "room" }, about.root, log.root), lesson = guide ? [guide(helm)] : [];
  const aside = [enemy?.foe, more?.root].filter((panel) => panel !== undefined);
  // The panels come first: the ships stand in what they leave free.
  root.append(el("main", { className: "plates flight" }, space, top.root, crew.root, ...lesson, room, ...aside, systems.root, ...(enemy?.notices ?? [])));

  function update() {
    for (const part of [top, crew, about, log, systems, more, aim, enemy]) part?.update();
  }
  update();
  let shown = 0;
  const stage = await openStage({ space, room, scope: enemy?.scope }, helm, (seconds) => {
    if (seconds - shown < REFRESH) return;
    shown = seconds;
    update();
  });

  const events = new AbortController();
  addEventListener("keydown", (e) => {
    // The keys belong to the window that is open over the battle.
    if (document.querySelector("dialog:modal") || e.ctrlKey || e.metaKey || e.altKey) return;
    const run = { " ": helm.togglePause, home: stage.fit, r: restart, escape: helm.cancel }[e.key.toLowerCase()];
    if (!run) return;
    e.preventDefault();
    run();
  }, { signal: events.signal });

  return () => {
    events.abort();
    stage.close();
  };
}
