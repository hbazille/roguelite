import { Container, Graphics, Rectangle, Sprite, Text } from "pixi.js";
import { type GameObject, isStorage, objectOf } from "../../sim/objects";
import { BOARD, type Cell, cellsOf, effectOf, hasTile, key, outOfReach, type PlacedComponent, type Position, tilesAround } from "../../sim/ship";
import { Camera } from "../../view/camera";
import { closeCanvas, openCanvas } from "../../view/canvas";
import { loadImages, ObjectView, OnTiles, texture, TILE } from "../../view/objects";
import { openShip, type ShipView, SIDES, turned, upgradeId } from "../../view/ship";
import type { Editor, Lock, Point } from "./editor";
import type { Preview } from "./preview";

const GLASS = "#7FE9FF", GOLD = "#F5B92E", ALERT = "#FF5A4F", PAPER = "#F6F0E2";

interface Options {
  /** What the machines are doing. */
  preview: Preview;
  /** What hides the sides of the view, in pixels. */
  cover: () => { left: number; right: number; top: number; bottom: number };
  /** Something to say next to the cursor. */
  say: (text: string | undefined, x: number, y: number) => void;
}

/** The yard: the board, the ship, and what the cursor is about to do. */
export async function openBoard(host: HTMLElement, editor: Editor, { preview, cover, say }: Options) {
  const app = await openCanvas(host), { canvas } = app;
  await loadImages([...editor.objects.values()].filter((o) => o.component === "shared"));

  const sky = drawSky(), world = new Container(), ground = drawBoard();
  const below = new Graphics(), ships = new Container(), above = new Graphics(), hand = new Container(), marks = new Container();
  world.addChild(ground, ships, marks, below, hand, above);
  app.stage.addChild(sky, world);

  /** Machines that the crew cannot use. */
  let stuck: PlacedComponent[] = [];
  let view: ShipView | undefined, drawn: unknown, ghost: { id: string; view: ObjectView } | undefined;
  let cursor: Point | undefined, seconds = 0;
  /** What the pointer is doing since it was pressed. */
  let gesture: { kind: "stroke" | "grab" | "carry" | "empty"; x: number; y: number; last: Point; lock: Lock; component?: PlacedComponent } | undefined;

  const camera = new Camera(world, canvas, {
    zoom: [.12, 1.6],
    // The left button only moves the view from an empty place, with the hand free.
    pan: (e) => e.button > 0 || editor.tool === "select" && !editor.held && !editor.intent(pointOf(e)),
  });
  const pointOf = (e: { clientX: number; clientY: number }): Point => {
    const box = canvas.getBoundingClientRect(), { x, y } = camera.toWorld(e.clientX - box.left, e.clientY - box.top);
    return { x: x / TILE, y: y / TILE };
  };

  app.ticker.add(({ deltaMS }) => {
    seconds += deltaMS / 1000;
    const selected = editor.selected && "component" in editor.selected ? editor.selected.component : undefined;
    view?.update((component, object) => preview.state(object, component === selected), seconds);
    if (ghost) ghost.view.update(preview.state(editor.object(ghost), true), seconds);
    above.alpha = .85 + .15 * Math.cos(seconds * 4);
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
    marks.removeChildren().forEach((c) => c.destroy());
    for (const component of stuck) {
      // In the corner of its top right tile.
      const [first] = cellsFor(component).filter((c) => c.type === "ship").sort((a, b) => a.y - b.y || b.x - a.x);
      const mark = drawNoAccess();
      mark.position.set((first!.x + .74) * TILE, (first!.y + .26) * TILE);
      marks.addChild(mark);
    }
  }

  function drawHand(component?: PlacedComponent) {
    if (ghost?.id !== component?.id) {
      hand.removeChildren().forEach((c) => c.destroy({ children: true }));
      ghost = undefined;
    }
    if (!component) {
      hand.removeChildren().forEach((c) => c.destroy());
      return;
    }
    const object = editor.object(component), old = hand.removeChildren();
    ghost ??= { id: component.id, view: new ObjectView(object) };
    ghost.view.removeFromParent();
    old.forEach((c) => c.destroy());
    hand.addChild(turned(ghost.view, object, component.position, component.rotation));
  }

  /** Everything that depends on the cursor. */
  function draw() {
    below.clear();
    above.clear();
    const intent = cursor && editor.intent(cursor, gesture?.lock), wrong = !!intent?.problems.length;
    const color = wrong || editor.tool === "erase" ? ALERT : GLASS;
    const held = editor.held && intent && "component" in intent.target ? intent.target.component : undefined;
    drawHand(held && loaded.has(held.id) ? held : undefined);
    hand.alpha = wrong ? .55 : .9;

    if (editor.tool === "floor") drawFrontier();
    const { selected } = editor;
    if (selected && "component" in selected) {
      drawEffect(selected.component);
      outline(cellsFor(selected.component), GOLD, 9);
    } else if (selected) edge(selected.upgrade, GOLD, 9);

    if (intent) {
      const { target } = intent;
      if ("component" in target) {
        const cells = cellsFor(target.component);
        if (held) drawEffect(held);
        if (editor.held || editor.tool === "erase") fill(cells, color, .22);
        if (editor.held || !(selected && "component" in selected && selected.component === target.component)) outline(cells, color, 6);
      } else if ("tile" in target) {
        const [x, y] = target.tile;
        fill([{ x, y }], color, .3);
        outline([{ x, y }], color, 6);
      } else {
        if (intent.next && editor.tool !== "erase" && !wrong) {
          const { x, y, angle } = SIDES[target.upgrade.side], [left, top] = target.upgrade.position;
          hand.removeChildren().forEach((c) => c.destroy());
          hand.addChild(new Sprite({ texture: texture(objectOf(editor.objects, upgradeId(target.upgrade)).image), anchor: .5, x: (left + x) * TILE, y: (top + y) * TILE, angle }));
        }
        edge(target.upgrade, color, 6);
      }
      for (const { tile: [x, y] } of intent.problems) cross(x, y);
    }
    canvas.style.cursor = editor.held ? "grabbing" : editor.tool !== "select" ? "crosshair" : intent ? "pointer" : "grab";
    const pointed = intent && !editor.held && "component" in intent.target ? intent.target.component : undefined;
    if (last) say(intent?.problems[0]?.rule ?? (pointed && stuck.includes(pointed) ? "Out of reach of the crew" : undefined), last.x, last.y);
  }
  let last: { x: number; y: number } | undefined; // cursor on the screen

  const cellsFor = (component: PlacedComponent) => cellsOf(editor.object(component), component);

  function fill(cells: { x: number; y: number }[], color: string, alpha: number) {
    for (const { x, y } of cells) below.rect(x * TILE, y * TILE, TILE, TILE);
    below.fill({ color, alpha });
  }

  /** Around a group of tiles, not between them. */
  function outline(cells: { x: number; y: number }[], color: string, width: number) {
    const own = new Set(cells.map((c) => key(c.x, c.y)));
    for (const [thickness, tint] of [[width + 7, "#14111F"], [width, color]] as const) {
      for (const { x, y } of cells) for (const [dx, dy, x1, y1, x2, y2] of [[0, -1, 0, 0, 1, 0], [1, 0, 1, 0, 1, 1], [0, 1, 1, 1, 0, 1], [-1, 0, 0, 1, 0, 0]] as const) {
        if (!own.has(key(x + dx, y + dy))) above.moveTo((x + x1) * TILE, (y + y1) * TILE).lineTo((x + x2) * TILE, (y + y2) * TILE);
      }
      above.stroke({ width: thickness, color: tint, cap: "round" });
    }
  }

  function edge({ position: [x, y], side }: { position: Position; side: keyof typeof SIDES }, color: string, width: number) {
    const middle = SIDES[side], flat = side === "north" || side === "south", [w, h] = flat ? [TILE + 12, 44] : [44, TILE + 12];
    above.roundRect((x + middle.x) * TILE - w / 2, (y + middle.y) * TILE - h / 2, w, h, 14).stroke({ width, color });
  }

  /** A tile that breaks a rule. */
  function cross(x: number, y: number) {
    below.rect(x * TILE, y * TILE, TILE, TILE).fill({ color: ALERT, alpha: .35 });
    const [a, b] = [.32 * TILE, .68 * TILE], [left, top] = [x * TILE, y * TILE];
    for (const [width, color] of [[24, "#14111F"], [12, ALERT]] as const) {
      above.moveTo(left + a, top + a).lineTo(left + b, top + b).moveTo(left + b, top + a).lineTo(left + a, top + b).stroke({ width, color, cap: "round" });
    }
  }

  /** The tiles where a component acts, inside the ship. */
  function drawEffect(component: PlacedComponent) {
    const effect = effectOf(editor.object(component));
    if (!effect) return;
    const area: Position[] = effect.range === "ship" ? editor.ship.tiles.map((t) => t.position) : tilesAround(cellsFor(component), effect.range).filter((t) => hasTile(editor.ship, t));
    for (const [x, y] of area) below.roundRect(x * TILE + 10, y * TILE + 10, TILE - 20, TILE - 20, 18);
    below.fill({ color: "#FF7DB8", alpha: .28 });
  }

  /** Where a new tile can go. */
  function drawFrontier() {
    const seen = new Set<string>(), spots: Position[] = editor.ship.tiles.flatMap(({ position: [x, y] }): Position[] => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]);
    for (const [x, y] of spots) {
      if (seen.has(key(x, y)) || hasTile(editor.ship, [x, y])) continue;
      seen.add(key(x, y));
      if (editor.intent({ x: x + .5, y: y + .5 })?.problems.length) continue;
      const cx = (x + .5) * TILE, cy = (y + .5) * TILE;
      below.roundRect(x * TILE + 12, y * TILE + 12, TILE - 24, TILE - 24, 16).fill({ color: GLASS, alpha: .08 });
      below.moveTo(cx - 16, cy).lineTo(cx + 16, cy).moveTo(cx, cy - 16).lineTo(cx, cy + 16).stroke({ width: 8, color: GLASS, alpha: .7, cap: "round" });
    }
  }

  // Images of the component in hand
  const loaded = new Set<string>();
  function prepare() {
    const id = editor.held?.id;
    if (!id || loaded.has(id)) return;
    void loadImages([objectOf(editor.objects, id)]).then(() => {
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
    if (editor.tool === "select") {
      const target = editor.intent(point)?.target;
      gesture = { kind: target ? "grab" : "empty", ...start, component: target && "component" in target ? target.component : undefined };
      if (target) editor.select(target);
      return;
    }
    const target = editor.intent(point)?.target;
    gesture = { kind: "stroke", ...start, lock: target && "upgrade" in target && editor.tool !== "erase" ? { edge: target.upgrade } : target ? { kind: Object.keys(target)[0] } : {} };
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

  let closed = false;
  loadedNow();
  await drawShip();
  fit();
  draw();

  function loadedNow() {
    for (const { id } of editor.ship.components) loaded.add(id);
  }

  /** The ship in the middle of the view, with some room to build around it. */
  function fit() {
    const cells = [...editor.ship.tiles.map((t) => ({ x: t.position[0], y: t.position[1] })), ...editor.ship.components.flatMap(cellsFor)];
    const all = cells.length ? cells : [{ x: 0, y: 0 }, { x: BOARD[0] - 1, y: BOARD[1] - 1 }] as Pick<Cell, "x" | "y">[];
    const x = Math.min(...all.map((c) => c.x)) - 1.5, y = Math.min(...all.map((c) => c.y)) - 1.5;
    const width = Math.max(...all.map((c) => c.x)) + 2.5 - x, height = Math.max(...all.map((c) => c.y)) + 2.5 - y;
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
      item.view.update({ powered: true, active: false, level: isStorage(object) ? 0 : object.levels ?? 0 }, 0);
      const picture = app.renderer.extract.canvas({ target: item, frame: new Rectangle(0, 0, item.area.width, item.area.height), resolution: scale / TILE * devicePixelRatio }) as HTMLCanvasElement;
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

/** The largest ship, as a checkerboard of dark glass. */
function drawBoard() {
  const [w, h] = BOARD, board = new Container(), dark = new Graphics(), light = new Graphics(), lines = new Graphics();
  dark.rect(0, 0, w * TILE, h * TILE).fill({ color: "#211D38", alpha: .92 });
  for (let y = 0; y < h; y++) for (let x = y % 2; x < w; x += 2) light.rect(x * TILE, y * TILE, TILE, TILE);
  light.fill("#292444");
  for (let x = 1; x < w; x++) lines.moveTo(x * TILE, 0).lineTo(x * TILE, h * TILE);
  for (let y = 1; y < h; y++) lines.moveTo(0, y * TILE).lineTo(w * TILE, y * TILE);
  lines.stroke({ width: 2, color: GLASS, alpha: .1 });
  // Edge of the yard: ink, copper, and glass in the corners.
  const rim = new Graphics().roundRect(-14, -14, w * TILE + 28, h * TILE + 28, 26).stroke({ width: 34, color: "#2A1A1F" });
  rim.roundRect(-14, -14, w * TILE + 28, h * TILE + 28, 26).stroke({ width: 18, color: "#C96C3C" });
  rim.roundRect(-18, -18, w * TILE + 36, h * TILE + 36, 28).stroke({ width: 4, color: "#F2A06F" });
  for (const [x, y] of [[-14, -14], [w * TILE + 14, -14], [-14, h * TILE + 14], [w * TILE + 14, h * TILE + 14]] as const) {
    rim.circle(x, y, 30).fill("#2A1A1F").circle(x, y, 23).fill("#C96C3C").circle(x, y, 13).fill("#2A1A1F").circle(x, y, 9).fill(GLASS);
  }
  const label = new Text({ text: `YARD ${w} × ${h}`, style: { fontFamily: "Chakra Petch, sans-serif", fontSize: 44, fontWeight: "600", fill: PAPER, letterSpacing: 4 } });
  label.alpha = .6;
  label.position.set(8, h * TILE + 40);
  board.addChild(dark, light, lines, rim, label);
  return board;
}

/** A small sign: a crew member, crossed out. */
function drawNoAccess() {
  const sign = new Graphics().circle(0, 0, 40).fill("#2A1A1F").circle(0, 0, 33).fill(PAPER);
  sign.circle(0, -15, 8).fill("#2A1A1F").moveTo(0, -5).lineTo(0, 7).lineTo(-8, 21).moveTo(0, 7).lineTo(8, 21).moveTo(-12, 1).lineTo(12, 1).stroke({ width: 7, color: "#2A1A1F", cap: "round", join: "round" });
  return sign.moveTo(-21, -21).lineTo(21, 21).stroke({ width: 8, color: ALERT }).circle(0, 0, 30).stroke({ width: 8, color: ALERT });
}

/** Stars, always at the same places. */
function drawSky() {
  const sky = new Graphics();
  let seed = 7;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 420; i++) sky.circle(random() * 3000, random() * 1900, .6 + random() * 1.3);
  sky.fill({ color: PAPER, alpha: .55 });
  for (let i = 0; i < 16; i++) sky.star(random() * 3000, random() * 1900, 4, 7 + random() * 6, 1.6);
  sky.fill({ color: "#C9F6FF", alpha: .8 });
  return sky;
}
