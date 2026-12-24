import { Container } from "pixi.js";
import { landingOf, Sight, sightOf } from "../../sim/live";
import type { Point, Position } from "../../sim/ship";
import { Camera } from "../../view/camera";
import { closeCanvas, eachFrame, openCanvas } from "../../view/canvas";
import { ALERT, GLASS, GOLD } from "../../view/colors";
import { Incoming } from "../../view/live";
import { TILE } from "../../view/objects";
import { drawSky } from "../../view/sky";
import { boundsOf, type Deck, openDeck } from "./deck";
import { doorIn, type Helm } from "./helm";

interface Options {
  /** What hides the sides of the view, in pixels. */
  cover: { left: number; right: number; top: number; bottom: number };
  /** Called at each frame, once the ships have lived. */
  refresh: (seconds: number) => void;
}

/** Tiles between the two ships. */
const GAP = 7;
const tileOf = ({ x, y }: Point): Position => [Math.floor(x), Math.floor(y)];

/** The ship in space, alive, in front of its enemy during a battle: their time passes here. */
export async function openStage(host: HTMLElement, helm: Helm, { cover, refresh }: Options) {
  const app = await openCanvas(host), { canvas } = app, { live, clock, battle } = helm;
  const sky = drawSky(), world = new Container(), events = new AbortController(), own = boundsOf(live), deck = await openDeck(live, { x: 0, y: 0 });
  let foe: Deck | undefined, area = own, cursor: Point | undefined;
  world.addChild(deck.root);
  if (battle) {
    const other = battle.fighters[1].live, its = boundsOf(other);
    const shift = { x: own.right + GAP - its.left, y: Math.round((own.top + own.bottom - its.top - its.bottom) / 2) };
    foe = await openDeck(other, shift);
    world.addChild(foe.root);
    area = { left: own.left, right: its.right + shift.x, top: Math.min(own.top, its.top + shift.y), bottom: Math.max(own.bottom, its.bottom + shift.y) };
  }
  app.stage.addChild(sky, world);
  const incoming = [deck, foe].map((d) => {
    const shots = new Incoming(live.objects);
    d?.root.addChild(shots);
    return shots;
  });

  /** The enemy stands on the right of the middle of the gap. */
  const deckAt = ({ x }: Point) => foe && x / TILE > own.right + GAP / 2 ? foe : deck;
  const camera = new Camera(world, canvas, { zoom: [.12, 1.6], click(point) {
    const on = deckAt(point), at = on.toTiles(point);
    if (on === deck) helm.click(at);
    else helm.target(at, on.machineAt(tileOf(at)));
  } });
  canvas.addEventListener("pointermove", (e) => { cursor = camera.toWorld(e.offsetX, e.offsetY); }, { signal: events.signal });
  canvas.addEventListener("pointerleave", () => { cursor = undefined; }, { signal: events.signal });

  function drawMarks() {
    for (const d of [deck, foe]) d?.marks.clear();
    if (helm.member) deck.marks.outline([{ x: helm.member.state.position[0], y: helm.member.state.position[1] }], GLASS, 7);
    if (helm.selected) deck.marks.outline(deck.spotsAt(helm.selected), GOLD, 9);
    if (foe) for (const at of battle!.fighters[0].aims.values()) if ("position" in at) foe.marks.outline([{ x: at.position[0], y: at.position[1] }], ALERT, 5);
    canvas.style.cursor = helm.tool || helm.aiming || helm.member ? "crosshair" : "grab";
    if (!cursor) return;
    const on = deckAt(cursor);
    if (on === deck) pointOwn(deck.toTiles(cursor));
    else if (helm.aiming) pointFoe(on, on.toTiles(cursor));
  }

  function pointOwn(at: Point) {
    const { marks } = deck, door = helm.doorAt(at), spots = deck.spotsAt(tileOf(at)), aimed = helm.tool?.aim(tileOf(at));
    if (door) marks.edge(door.upgrade, helm.tool ? ALERT : GLASS, 6);
    else if (aimed) attack(deck, aimed);
    else marks.outline(spots, GLASS, 5);
    if (!helm.tool && !helm.aiming && (door || spots.length)) canvas.style.cursor = "pointer";
  }

  /** What the weapon in hand would hit. */
  function pointFoe(on: Deck, at: Point) {
    const { shot } = helm.aiming!.spec, door = shot ? undefined : doorIn(on.live, at);
    if (door) on.marks.edge(door.upgrade, ALERT, 6);
    else if (shot) attack(on, landingOf(on.live, shot, tileOf(at), helm.toward));
    else if (on.machineAt(tileOf(at))) on.marks.outline(on.spotsAt(tileOf(at)), ALERT, 6);
  }

  function attack({ marks }: Deck, tiles: Position[]) {
    const spots = tiles.map(([x, y]) => ({ x, y }));
    marks.fill(spots, ALERT, .35);
    marks.outline(spots, ALERT, 6);
  }

  eachFrame(app, (seconds, passed) => {
    clock.pass(passed);
    const happened = helm.news();
    helm.tell(happened);
    deck.view.show(happened, clock.seconds);
    deck.view.sight = helm.tool?.sight?.() ?? Sight.States;
    deck.view.update(clock.seconds);
    if (battle && foe) {
      foe.view.show(battle.fighters[1].events.splice(0), clock.seconds);
      foe.view.sight = sightOf(live);
      foe.view.update(clock.seconds);
      incoming.forEach((shots, who) => shots.update(battle.fighters[who]!.live, battle.flights.filter((f) => f.by !== who)));
    }
    drawMarks();
    sky.position.set(world.x * .04 - 60, world.y * .04 - 60);
    refresh(seconds);
  });

  /** The ships in the middle of what the panels leave free. */
  function fit() {
    const { left, right, top, bottom } = area;
    camera.fit({ x: (left - 2) * TILE, y: (top - 2) * TILE, width: (right - left + 4) * TILE, height: (bottom - top + 4) * TILE }, cover);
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
