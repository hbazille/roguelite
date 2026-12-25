import { Container } from "pixi.js";
import type { Flight } from "../../sim/battle";
import { isStanding, type LiveShip, type Machine, Sight } from "../../sim/live";
import { cellsOf, key, type Point, type Position } from "../../sim/ship";
import { Camera, coverOf } from "../../view/camera";
import { closeCanvas, openCanvas } from "../../view/canvas";
import { Incoming, type LiveShipView, openLiveShip } from "../../view/live";
import { TILE } from "../../view/objects";
import { Marks } from "../../view/ship";
import { machinesAt } from "./pointing";

interface Options {
  /** What the panels leave free: the ship stands in its middle. */
  frame: HTMLElement;
  background?: string;
  /** In tiles. */
  click: (point: Point) => void;
}

/** Room left around the shield, in pixels of the world. */
const MARGIN = TILE * .25;

/** The whole ship and its shield, with some room around. */
const around = ({ x, y, width, height }: LiveShipView["area"]) => ({ x: x - MARGIN, y: y - MARGIN, width: width + MARGIN * 2, height: height + MARGIN * 2 });

/** A living ship in its own view, with its camera, its marks and the shots that arrive on it. */
export async function openDeck(host: HTMLElement, live: LiveShip, { frame, background, click }: Options) {
  const [app, view] = await Promise.all([openCanvas(host, background), openLiveShip(live)]);
  const { canvas } = app, world = new Container(), marks = new Marks(), incoming = new Incoming(live.objects, view.shieldAt), machines = machinesAt(live);
  const events = new AbortController(), { signal } = events, area = around(view.area);
  let cursor: Point | undefined;
  world.addChild(view, marks.below, marks.above, incoming);
  app.stage.addChild(world);

  const toTiles = (x: number, y: number): Point => {
    const point = camera.toWorld(x, y);
    return { x: point.x / TILE, y: point.y / TILE };
  };
  const camera = new Camera(world, canvas, { zoom: [.08, 1.6], click: ({ x, y }) => click({ x: x / TILE, y: y / TILE }) });
  canvas.addEventListener("pointermove", (e) => { cursor = toTiles(e.offsetX, e.offsetY); }, { signal });
  canvas.addEventListener("pointerleave", () => { cursor = undefined; }, { signal });

  const fit = () => camera.fit(area, coverOf(host, frame));
  // Also called once at the start. A panel that grows during the battle must not undo the zoom of the player.
  const watch = new ResizeObserver(() => {
    app.resize();
    if (!camera.isChosen) fit();
  });
  watch.observe(frame);

  /** What can be pointed at there, for those who see the machines. */
  const machineAt = ([x, y]: Position): Machine | undefined => view.sight >= Sight.Places ? machines.get(key(x, y)) : undefined;
  return {
    app, live, view, marks, world, fit, machineAt,
    cursor: () => cursor,
    /** The whole machine that is there, or the tile alone. */
    spotsAt(position: Position): Point[] {
      const machine = machineAt(position), [x, y] = position;
      return machine ? cellsOf(machine.object, machine.placed) : isStanding(live, position) ? [{ x, y }] : [];
    },
    showShots: (flights: Flight[], seconds: number) => incoming.update(live, flights, seconds),
    close() {
      events.abort();
      watch.disconnect();
      camera.destroy();
      closeCanvas(app);
    },
  };
}
export type Deck = Awaited<ReturnType<typeof openDeck>>;
