import { memberAt, reachOf, Sight, sightOf } from "../../sim/live";
import type { GameObject } from "../../sim/objects";
import { cellsOf, type Point, tileUnder } from "../../sim/ship";
import { eachFrame } from "../../view/canvas";
import { ALERT, FOE, GLASS, GOLD } from "../../view/colors";
import { pictureOf } from "../../view/objects";
import { drawSky } from "../../view/sky";
import { drawAiming, drawAims, sidePicker } from "./aiming";
import { type Deck, openDeck } from "./deck";
import type { Helm } from "./helm";
import { AIM, pointerFor } from "./pointer";

interface Places {
  /** The whole screen, and what the panels leave free on it. */
  space: HTMLElement;
  room: HTMLElement;
  /** The view of the enemy, during a battle. */
  scope?: HTMLElement;
}

/** The ship in space, alive, and its enemy in a view of its own: their time passes here. `refresh` is called at each frame, once they have lived. */
export async function openStage({ space, room, scope }: Places, helm: Helm, refresh: (seconds: number) => void) {
  const { live, clock, battle, aiming } = helm, sky = drawSky();
  const deck = await openDeck(space, live, { frame: room, click: (at) => helm.click(at) });
  const foe: Deck | undefined = battle && scope && await openDeck(scope, battle.fighters[1].live, {
    frame: scope, background: FOE, click: (at) => helm.target(at, foe?.machineAt(tileUnder(at))),
  });
  const sides = foe && sidePicker(aiming, helm.shootFrom);
  if (sides) scope?.append(sides.root);
  deck.app.stage.addChildAt(sky, 0);
  const events = new AbortController();
  // A right click puts down what is in hand, as Escape does.
  for (const view of scope ? [space, scope] : [space]) view.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    helm.cancel();
  }, { signal: events.signal });

  function drawOwn() {
    const { marks } = deck, { canvas } = deck.app, { selected, pointed } = helm, at = deck.cursor();
    marks.clear();
    // Those of the sign under the cursor, or of the machine that is selected.
    for (const machine of pointed.length ? pointed : helm.machine ? [helm.machine] : []) {
      marks.effect(reachOf(live, machine).filter((tile) => helm.machineOn(tile) !== machine));
    }
    if (selected) marks.outline(deck.spotsAt(selected), GOLD, 9);
    for (const { object, placed } of pointed) marks.outline(cellsOf(object, placed), GLASS, 9);
    canvas.style.cursor = helm.tool ? "crosshair" : "grab";
    if (at) pointOwn(at);
  }

  function pointOwn(at: Point) {
    const { marks } = deck, tile = tileUnder(at), door = helm.doorAt(at), aimed = helm.tool?.aim(tile);
    if (door) marks.edge(door.upgrade, helm.tool ? ALERT : GLASS, 6);
    else if (aimed) marks.target(aimed);
    if (helm.tool) return;
    if (helm.member && !memberAt(live, at)) deck.app.canvas.style.cursor = pointerFor(live, helm.member, tile);
    else if (door || deck.spotsAt(tile).length) deck.app.canvas.style.cursor = "pointer";
  }

  function drawFoe(on: Deck, now: number) {
    const at = on.cursor();
    on.marks.clear();
    if (battle) drawAims(on, battle.fighters[0], !aiming.weapon);
    on.app.canvas.style.cursor = aiming.weapon ? AIM : "grab";
    drawAiming(on, aiming, at, now);
    sides?.update(on);
  }

  eachFrame(deck.app, (seconds, passed) => {
    clock.pass(passed);
    const happened = helm.news();
    helm.tell(happened);
    deck.view.show(happened, clock.seconds);
    deck.view.sight = helm.tool?.sight?.() ?? Sight.All;
    deck.view.people.chosen = helm.member;
    deck.view.people.calls = helm.calls;
    deck.view.update(clock.seconds, seconds);
    drawOwn();
    if (helm.hints.own) deck.marks.hint(helm.hints.own, seconds);
    if (battle && foe) {
      foe.view.show(battle.fighters[1].events.splice(0), clock.seconds);
      foe.view.sight = sightOf(live);
      foe.view.update(clock.seconds, seconds);
      deck.showShots(battle.flights.filter((f) => f.by !== 0), clock.seconds);
      foe.showShots(battle.flights.filter((f) => f.by !== 1), clock.seconds);
      drawFoe(foe, seconds);
      if (helm.hints.foe) foe.marks.hint(helm.hints.foe, seconds);
    }
    sky.position.set(deck.world.x * .04 - 60, deck.world.y * .04 - 60);
    refresh(seconds);
  });

  return {
    picture: (object: GameObject, scale: number) => pictureOf(deck.app, object, scale),
    fit() {
      deck.fit();
      foe?.fit();
    },
    close() {
      events.abort();
      foe?.close();
      deck.close();
    },
  };
}
