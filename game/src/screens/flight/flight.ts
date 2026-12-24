import type { LiveShip } from "../../sim/live";
import { el } from "../../ui";
import type { Catalog } from "../../view/objects";
import type { Cleanup } from "../screen";
import { Helm } from "./helm";
import { inspector } from "./panels/inspector";
import { type Link, topBar } from "./panels/topBar";
import { units } from "./panels/units";
import { openStage } from "./stage";
import "../controls/plates.css";
import "./flight.css";

interface Options {
  catalog: Catalog;
  live: LiveShip;
  title: string;
  exit: Link;
  restart: () => void;
  /** A panel at the bottom, to do more on the ship. */
  tools?: (helm: Helm) => { root: HTMLElement; update: () => void };
}

/** Seconds between two updates of the panels. The ship itself moves at each frame. */
const REFRESH = .1;

/** The screen where the player commands a ship that lives. */
export async function openFlight(root: HTMLElement, { catalog, live, title, exit, restart, tools }: Options): Promise<Cleanup> {
  const helm = new Helm(live), stage = el("div", { className: "stage" }), log = el("ol", { className: "log" });
  const screen = el("main", { className: "plates flight" }, stage);
  log.setAttribute("aria-label", "Log");
  root.append(screen);

  const left = units(helm, catalog.families), right = inspector(helm), more = tools?.(helm);
  let shown = -1, told = helm.log;
  const { fit, close } = await openStage(stage, helm, {
    cover: { left: 344, right: 284, top: 90, bottom: 130 },
    refresh(seconds) {
      if (seconds - shown < REFRESH) return;
      shown = seconds;
      update();
    },
  });
  const top = topBar(helm, { title, exit, center: fit, restart });
  screen.append(left.root, right.root, ...(more ? [more.root] : []), log, top.root);

  function update() {
    for (const part of [left, right, top, more]) part?.update();
    if (told === helm.log) return;
    told = helm.log;
    log.replaceChildren(...told.map((text) => el("li", {}, text)));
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
