import { Sight, sightOf } from "../../sim/live";
import { type Point, tileUnder } from "../../sim/ship";
import { eachFrame } from "../../view/canvas";
import { ALERT, FOE, GLASS, GOLD } from "../../view/colors";
import { drawSky } from "../../view/sky";
import { drawAiming, drawAims } from "./aiming";
import { type Deck, openDeck } from "./deck";
import type { Helm } from "./helm";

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
  deck.app.stage.addChildAt(sky, 0);

  function drawOwn() {
    const { marks } = deck, { canvas } = deck.app, { member, selected, pointed } = helm, at = deck.cursor();
    marks.clear();
    if (member) marks.outline([{ x: member.state.position[0], y: member.state.position[1] }], GLASS, 7);
    if (selected) marks.outline(deck.spotsAt(selected), GOLD, 9);
    if (pointed) marks.outline(deck.spotsAt(pointed), GLASS, 9);
    canvas.style.cursor = helm.tool || member ? "crosshair" : "grab";
    if (at) pointOwn(at);
  }

  function pointOwn(at: Point) {
    const { marks } = deck, tile = tileUnder(at), door = helm.doorAt(at), spots = deck.spotsAt(tile), aimed = helm.tool?.aim(tile);
    if (door) marks.edge(door.upgrade, helm.tool ? ALERT : GLASS, 6);
    else if (aimed) marks.target(aimed);
    else marks.outline(spots, GLASS, 5);
    if (!helm.tool && (door || spots.length)) deck.app.canvas.style.cursor = "pointer";
  }

  function drawFoe(on: Deck) {
    const at = on.cursor();
    on.marks.clear();
    if (battle) drawAims(on, battle.fighters[0], !aiming.weapon);
    on.app.canvas.style.cursor = aiming.weapon ? "crosshair" : "grab";
    if (at) drawAiming(on, aiming, at);
  }

  eachFrame(deck.app, (seconds, passed) => {
    clock.pass(passed);
    const happened = helm.news();
    helm.tell(happened);
    deck.view.show(happened, clock.seconds);
    deck.view.sight = helm.tool?.sight?.() ?? Sight.States;
    deck.view.update(clock.seconds);
    drawOwn();
    if (battle && foe) {
      foe.view.show(battle.fighters[1].events.splice(0), clock.seconds);
      foe.view.sight = sightOf(live);
      foe.view.update(clock.seconds);
      deck.showShots(battle.flights.filter((f) => f.by !== 0));
      foe.showShots(battle.flights.filter((f) => f.by !== 1));
      drawFoe(foe);
    }
    sky.position.set(deck.world.x * .04 - 60, deck.world.y * .04 - 60);
    refresh(seconds);
  });

  return {
    fit() {
      deck.fit();
      foe?.fit();
    },
    close() {
      foe?.close();
      deck.close();
    },
  };
}
