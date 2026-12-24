import { Container } from "pixi.js";
import { isStanding, Sight, takeEvents } from "../../sim/live";
import { cellsOf, type Point, type Position } from "../../sim/ship";
import { Camera } from "../../view/camera";
import { closeCanvas, eachFrame, openCanvas } from "../../view/canvas";
import { ALERT, GLASS, GOLD } from "../../view/colors";
import { openLiveShip } from "../../view/live";
import { TILE } from "../../view/objects";
import { Marks } from "../../view/ship";
import { drawSky } from "../../view/sky";
import type { Helm } from "./helm";

interface Options {
  /** What hides the sides of the view, in pixels. */
  cover: { left: number; right: number; top: number; bottom: number };
  /** Called at each frame, once the ship has lived. */
  refresh: (seconds: number) => void;
}

/** The ship in space, alive: its time passes here. */
export async function openStage(host: HTMLElement, helm: Helm, { cover, refresh }: Options) {
  const app = await openCanvas(host), { canvas } = app, { live, clock } = helm;
  const sky = drawSky(), world = new Container(), marks = new Marks(), view = await openLiveShip(live), events = new AbortController();
  world.addChild(view, marks.below, marks.above);
  app.stage.addChild(sky, world);
  let cursor: Point | undefined;

  const camera = new Camera(world, canvas, { zoom: [.12, 1.6], click: ({ x, y }) => helm.click({ x: x / TILE, y: y / TILE }) });
  canvas.addEventListener("pointermove", (e) => {
    const { x, y } = camera.toWorld(e.offsetX, e.offsetY);
    cursor = { x: x / TILE, y: y / TILE };
  }, { signal: events.signal });
  canvas.addEventListener("pointerleave", () => { cursor = undefined; }, { signal: events.signal });

  /** The whole machine that is there, or the tile alone. */
  function spotsAt(position: Position) {
    const machine = helm.machineOn(position), [x, y] = position;
    return machine ? cellsOf(machine.object, machine.placed) : isStanding(live, position) ? [{ x, y }] : [];
  }

  function drawMarks() {
    marks.clear();
    if (helm.selected) marks.outline(spotsAt(helm.selected), GOLD, 9);
    canvas.style.cursor = helm.tool ? "crosshair" : "grab";
    if (!cursor) return;
    const door = helm.doorAt(cursor), tile: Position = [Math.floor(cursor.x), Math.floor(cursor.y)], spots = spotsAt(tile);
    const aimed = helm.tool?.aim(tile).map(([x, y]) => ({ x, y }));
    if (door) marks.edge(door.upgrade, helm.tool ? ALERT : GLASS, 6);
    else if (aimed) {
      marks.fill(aimed, ALERT, .35);
      marks.outline(aimed, ALERT, 6);
    } else marks.outline(spots, GLASS, 5);
    if (!helm.tool && (door || spots.length)) canvas.style.cursor = "pointer";
  }

  eachFrame(app, (seconds, passed) => {
    clock.pass(passed);
    const happened = takeEvents(live);
    view.show(happened, clock.seconds);
    helm.tell(happened);
    view.sight = helm.tool?.sight?.() ?? Sight.States;
    view.update(clock.seconds);
    drawMarks();
    sky.position.set(world.x * .04 - 60, world.y * .04 - 60);
    refresh(seconds);
  });

  /** The ship in the middle of what the panels leave free. */
  function fit() {
    const xs = live.ship.tiles.map((t) => t.position[0]), ys = live.ship.tiles.map((t) => t.position[1]);
    const x = Math.min(...xs) - 2, y = Math.min(...ys) - 2, width = Math.max(...xs) + 3 - x, height = Math.max(...ys) + 3 - y;
    camera.fit({ x: x * TILE, y: y * TILE, width: width * TILE, height: height * TILE }, cover);
  }
  fit();

  return {
    fit,
    close() {
      events.abort();
      camera.destroy();
      closeCanvas(app);
    },
  };
}
