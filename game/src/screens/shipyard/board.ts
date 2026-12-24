import { Container, Rectangle } from "pixi.js";
import { type GameObject, isShared, isStorage, stateIn } from "../../sim/objects";
import { around, BOARD, cellsOf, effectOf, hasTile, key, outOfReach, type PlacedComponent, type Point, type Position, tilesAround } from "../../sim/ship";
import { Camera } from "../../view/camera";
import { closeCanvas, eachFrame, openCanvas } from "../../view/canvas";
import { ALERT, GLASS, GOLD } from "../../view/colors";
import { loadImages, ObjectView, OnTiles, TILE } from "../../view/objects";
import { Marks, openShip, type ShipView, turned, upgradeSprite } from "../../view/ship";
import { drawSky } from "../../view/sky";
import type { Editor } from "./editor";
import type { Preview } from "./preview";
import { drawBoard, drawNoAccess } from "./scenery";
import type { Lock } from "./target";

interface Options {
  /** What the machines are doing. */
  preview: Preview;
  /** What hides the sides of the view, in pixels. */
  cover: () => { left: number; right: number; top: number; bottom: number };
  /** Something to say next to the cursor. */
  say: (text: string | undefined, x: number, y: number) => void;
}

/** What the pointer does from a press to its release: draw or erase, take a component, carry it, or nothing. */
interface Gesture {
  kind: "stroke" | "grab" | "carry" | "empty";
  /** Where it started, in pixels. */
  x: number;
  y: number;
  last: Point;
  lock: Lock;
  component?: PlacedComponent;
}

/** The yard: the board, the ship, and what the cursor is about to do. */
export async function openBoard(host: HTMLElement, editor: Editor, { preview, cover, say }: Options) {
  const app = await openCanvas(host), { canvas } = app;
  await loadImages([...editor.objects.values()].filter(isShared));

  const sky = drawSky(), world = new Container(), ships = new Container(), signs = new Container(), hand = new Container(), marks = new Marks();
  world.addChild(drawBoard(), ships, signs, marks.below, hand, marks.above);
  app.stage.addChild(sky, world);

  /** Machines that the crew cannot use. */
  let stuck: PlacedComponent[] = [];
  let view: ShipView | undefined, drawn: unknown, ghost: { id: string; view: ObjectView } | undefined;
  let cursor: Point | undefined, closed = false;
  /** The cursor on the screen, in pixels. */
  let last: { x: number; y: number } | undefined;
  /** What the pointer is doing since it was pressed. */
  let gesture: Gesture | undefined;

  const camera = new Camera(world, canvas, {
    zoom: [.12, 1.6],
    // The left button only moves the view from an empty place, with the hand free.
    pan: (e) => e.button > 0 || editor.tool === "select" && !editor.held && !editor.intent(pointOf(e)),
  });
  const pointOf = (e: { clientX: number; clientY: number }): Point => {
    const box = canvas.getBoundingClientRect(), { x, y } = camera.toWorld(e.clientX - box.left, e.clientY - box.top);
    return { x: x / TILE, y: y / TILE };
  };

  eachFrame(app, (seconds) => {
    const { chosen } = editor;
    view?.update((component, object) => preview.state(object, component === chosen), seconds);
    if (ghost) ghost.view.update(preview.state(editor.object(ghost), true), seconds);
    marks.above.alpha = .85 + .15 * Math.cos(seconds * 4);
    sky.position.set(world.x * .04 - 60, world.y * .04 - 60);
  });

  // Drawing

  async function drawShip() {
    const { ship } = editor;
    if (drawn === ship) return;
    drawn = ship;
    const next = await openShip(ship, editor.objects);
    if (drawn !== ship || closed) return next.destroy({ children: true });
    view?.destroy({ children: true });
    view = next;
    ships.addChild(view);
    stuck = outOfReach(ship, editor.objects).components;
    signs.removeChildren().forEach((c) => c.destroy());
    for (const component of stuck) {
      // In the corner of its top right tile.
      const [first] = cellsFor(component).filter((c) => c.type === "ship").sort((a, b) => a.y - b.y || b.x - a.x);
      const sign = drawNoAccess();
      sign.position.set((first!.x + .74) * TILE, (first!.y + .26) * TILE);
      signs.addChild(sign);
    }
  }

  /** What is in hand, under the cursor. Its view is kept as long as it is the same component. */
  function drawHand(component?: PlacedComponent) {
    ghost?.view.removeFromParent();
    hand.removeChildren().forEach((c) => c.destroy());
    if (ghost?.id !== component?.id) {
      ghost?.view.destroy({ children: true });
      ghost = undefined;
    }
    if (!component) return;
    const object = editor.object(component);
    ghost ??= { id: component.id, view: new ObjectView(object) };
    hand.addChild(turned(ghost.view, object, component.position, component.rotation));
  }

  /** Everything that depends on the cursor. */
  function draw() {
    marks.clear();
    const intent = cursor && editor.intent(cursor, gesture?.lock), wrong = !!intent?.problems.length;
    const color = wrong || editor.tool === "erase" ? ALERT : GLASS;
    const held = editor.held && intent && "component" in intent.target ? intent.target.component : undefined;
    drawHand(held && loaded.has(held.id) ? held : undefined);
    hand.alpha = wrong ? .55 : .9;

    if (editor.tool === "floor") drawFrontier();
    const { selected, chosen } = editor;
    if (chosen) {
      drawEffect(chosen);
      marks.outline(cellsFor(chosen), GOLD, 9);
    } else if (selected && "upgrade" in selected) marks.edge(selected.upgrade, GOLD, 9);

    if (intent) {
      const { target } = intent;
      if ("component" in target) {
        const cells = cellsFor(target.component);
        if (held) drawEffect(held);
        if (editor.held || editor.tool === "erase") marks.fill(cells, color, .22);
        if (editor.held || chosen !== target.component) marks.outline(cells, color, 6);
      } else if ("tile" in target) {
        const [x, y] = target.tile;
        marks.fill([{ x, y }], color, .3);
        marks.outline([{ x, y }], color, 6);
      } else {
        if (intent.next && editor.tool !== "erase" && !wrong) hand.addChild(upgradeSprite(target.upgrade, editor.objects));
        marks.edge(target.upgrade, color, 6);
      }
      for (const { tile } of intent.problems) marks.cross(tile);
    }
    canvas.style.cursor = editor.held ? "grabbing" : editor.tool !== "select" ? "crosshair" : intent ? "pointer" : "grab";
    const pointed = intent && !editor.held && "component" in intent.target ? intent.target.component : undefined;
    if (last) say(intent?.problems[0]?.rule ?? (pointed && stuck.includes(pointed) ? "Out of reach of the crew" : undefined), last.x, last.y);
  }

  const cellsFor = (component: PlacedComponent) => cellsOf(editor.object(component), component);

  /** The tiles where a component acts, inside the ship. */
  function drawEffect(component: PlacedComponent) {
    const effect = effectOf(editor.object(component)), { ship } = editor;
    if (!effect) return;
    const inShip = (t: Position) => hasTile(ship, t);
    marks.effect(effect.range === "ship" ? ship.tiles.map((t) => t.position) : tilesAround(cellsFor(component), effect.range).filter(inShip));
  }

  /** Where a new tile can go. */
  function drawFrontier() {
    const beside = new Map(editor.ship.tiles.flatMap((t) => around(t.position)).map((t) => [key(...t), t]));
    for (const [x, y] of beside.values()) {
      const intent = editor.intent({ x: x + .5, y: y + .5 });
      if (intent && !intent.problems.length) marks.free([x, y]);
    }
  }

  // Images of the component in hand
  const loaded = new Set<string>();
  function prepare() {
    const id = editor.held?.id;
    if (!id || loaded.has(id)) return;
    void loadImages([editor.object({ id })]).then(() => {
      loaded.add(id);
      if (!closed) draw();
    });
  }

  // Pointer

  function press(e: PointerEvent) {
    if (e.button !== 0) return;
    follow(e);
    const point = cursor!, start = { x: e.clientX, y: e.clientY, last: point, lock: {} };
    if (editor.held) {
      editor.apply(editor.intent(point));
      return;
    }
    const target = editor.intent(point)?.target;
    if (editor.tool === "select") {
      gesture = { kind: target ? "grab" : "empty", ...start, component: target && "component" in target ? target.component : undefined };
      if (target) editor.select(target);
      return;
    }
    const lock: Lock = !target ? {} : "upgrade" in target && editor.tool !== "erase" ? { edge: target.upgrade } : { kind: Object.keys(target)[0] };
    gesture = { kind: "stroke", ...start, lock };
    editor.beginStroke();
    editor.apply(editor.intent(point));
  }

  function follow(e: PointerEvent) {
    const box = canvas.getBoundingClientRect();
    last = { x: e.clientX - box.left, y: e.clientY - box.top };
    cursor = pointOf(e);
    if (gesture?.kind === "stroke") {
      // A fast move jumps over tiles: go through all of them.
      const { last: from, lock } = gesture, steps = Math.max(1, Math.ceil(Math.hypot(cursor.x - from.x, cursor.y - from.y) * 3));
      for (let i = 1; i <= steps; i++) {
        const point = { x: from.x + (cursor.x - from.x) * i / steps, y: from.y + (cursor.y - from.y) * i / steps };
        const intent = editor.intent(point, lock);
        if (intent && !lock.edge && !lock.kind) lock.kind = Object.keys(intent.target)[0];
        editor.apply(intent);
      }
      gesture.last = cursor;
    }
    if (gesture?.kind === "grab" && gesture.component && Math.hypot(e.clientX - gesture.x, e.clientY - gesture.y) > 6) {
      gesture.kind = "carry";
      editor.lift(gesture.component);
    }
    draw();
  }

  function release(e: PointerEvent) {
    const done = gesture;
    gesture = undefined;
    if (done?.kind === "stroke") editor.endStroke();
    if (done?.kind === "empty" && !camera.moved) editor.select();
    if (done?.kind === "carry") {
      cursor = pointOf(e);
      if (!editor.apply(editor.intent(cursor))) editor.cancel();
    }
    if (e.type === "pointercancel") cursor = undefined;
    draw();
  }

  const events = new AbortController(), { signal } = events;
  canvas.addEventListener("pointerdown", (e) => { canvas.setPointerCapture(e.pointerId); press(e); }, { signal });
  canvas.addEventListener("pointermove", follow, { signal });
  canvas.addEventListener("pointerup", release, { signal });
  canvas.addEventListener("pointercancel", release, { signal });
  canvas.addEventListener("pointerleave", () => {
    if (gesture) return;
    cursor = undefined;
    say(undefined, 0, 0);
    draw();
  }, { signal });
  canvas.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    if (!camera.moved) editor.cancel();
  }, { signal });

  loadedNow();
  await drawShip();
  fit();
  draw();

  function loadedNow() {
    for (const { id } of editor.ship.components) loaded.add(id);
  }

  /** The ship in the middle of the view, with some room to build around it. */
  function fit() {
    const cells = [...editor.ship.tiles.map((t) => t.position), ...editor.ship.components.flatMap(cellsFor).map((c): Position => [c.x, c.y])];
    const all: Position[] = cells.length ? cells : [[0, 0], [BOARD[0] - 1, BOARD[1] - 1]], xs = all.map((c) => c[0]), ys = all.map((c) => c[1]);
    const x = Math.min(...xs) - 1.5, y = Math.min(...ys) - 1.5, width = Math.max(...xs) + 2.5 - x, height = Math.max(...ys) + 2.5 - y;
    camera.fit({ x: x * TILE, y: y * TILE, width: width * TILE, height: height * TILE }, cover());
  }

  return {
    fit,
    /** To call after any change of the editor. */
    refresh() {
      loadedNow();
      prepare();
      void drawShip();
      draw();
    },
    /** A component dragged from the panel moves over the board; `drop` when it is released. */
    carry(e: PointerEvent, drop: boolean) {
      const over = document.elementFromPoint(e.clientX, e.clientY) === canvas;
      if (over) follow(e);
      if (over && drop) editor.apply(editor.intent(cursor!));
    },
    /** A still picture of an object on its tiles. `scale`: pixels for a tile. Its images must be loaded. */
    picture(object: GameObject, scale: number): HTMLCanvasElement {
      const item = new OnTiles(object);
      item.view.update(stateIn("running", isStorage(object) ? 0 : object.levels ?? 0), 0);
      const frame = new Rectangle(0, 0, item.area.width, item.area.height), resolution = scale / TILE * devicePixelRatio;
      const picture = app.renderer.extract.canvas({ target: item, frame, resolution }) as HTMLCanvasElement;
      item.destroy({ children: true });
      picture.style.width = `${item.area.width / TILE * scale}px`;
      return picture;
    },
    close() {
      closed = true;
      events.abort();
      camera.destroy();
      closeCanvas(app);
    },
  };
}
