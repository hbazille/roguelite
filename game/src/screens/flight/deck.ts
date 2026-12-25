import { Container } from "pixi.js";
import type { Flight } from "../../sim/battle";
import { isStanding, type LiveShip, type Machine, Sight } from "../../sim/live";
import { cellsOf, key, type Point, type Position } from "../../sim/ship";
import { Camera, coverOf } from "../../view/camera";
import { closeCanvas, openCanvas } from "../../view/canvas";
import { Incoming, openLiveShip } from "../../view/live";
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

/** Room left around the ship on each side, for its guns and its shield: in tiles, and in part of its size. */
const MARGIN = 1.5, SHARE = .08;

/** The place of a ship on its view, in pixels. */
function areaOf({ ship }: LiveShip) {
  const xs = ship.tiles.map((t) => t.position[0]), ys = ship.tiles.map((t) => t.position[1]), left = Math.min(...xs), top = Math.min(...ys);
  const [width, height] = [Math.max(...xs) + 1 - left, Math.max(...ys) + 1 - top];
  const [aside, above] = [MARGIN + width * SHARE, MARGIN + height * SHARE];
  return { x: (left - aside) * TILE, y: (top - above) * TILE, width: (width + aside * 2) * TILE, height: (height + above * 2) * TILE };
}

/** A living ship in its own view, with its camera, its marks and the shots that arrive on it. */
export async function openDeck(host: HTMLElement, live: LiveShip, { frame, background, click }: Options) {
  const [app, view] = await Promise.all([openCanvas(host, background), openLiveShip(live)]);
  const { canvas } = app, world = new Container(), marks = new Marks(), incoming = new Incoming(live.objects), machines = machinesAt(live);
  const events = new AbortController(), { signal } = events, area = areaOf(live);
  let cursor: Point | undefined;
  world.addChild(view, marks.below, marks.above, incoming);
  app.stage.addChild(world);

  const toTiles = (x: number, y: number): Point => {
    const point = camera.toWorld(x, y);
    return { x: point.x / TILE, y: point.y / TILE };
  };
  const camera = new Camera(world, canvas, { zoom: [.12, 1.6], click: ({ x, y }) => click({ x: x / TILE, y: y / TILE }) });
  canvas.addEventListener("pointermove", (e) => { cursor = toTiles(e.offsetX, e.offsetY); }, { signal });
  canvas.addEventListener("pointerleave", () => { cursor = undefined; }, { signal });

  const fit = () => camera.fit(area, coverOf(host, frame));
  // Also called once at the start.
  const watch = new ResizeObserver(() => {
    app.resize();
    fit();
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
