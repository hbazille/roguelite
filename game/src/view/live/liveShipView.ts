import { Container, Graphics } from "pixi.js";
import {
  doorsInUse, holdOf, type LiveEvent, type LiveShip, type Machine, machineAt, remainsOf, shieldOf, shownStates, Sight, type Tile,
} from "../../sim/live";
import { objectOf, stateIn } from "../../sim/objects";
import { cellsOf, key, type Position, type Side } from "../../sim/ship";
import { ALERT, DEEP, INK } from "../colors";
import { loadImages, ObjectView, TILE } from "../objects";
import { MIDDLES, openShip, type ShipView } from "../ship";
import { effectImages, Effects } from "./effects";
import { crewImages, People } from "./people";
import { droneImages, Squadron } from "./squadron";

/** Images laid over a tile. */
const OVERLAYS = ["breached", "fire", "ionized"] as const;
type Overlay = typeof OVERLAYS[number];

/** A machine that the enemy holds. The others keep their colors, even stopped: they must be read at first sight. */
const HACKED = "#B07CFF";
const PLAIN = "#FFFFFF";
/** The floor, when the sensors do not see inside. */
const FOG = "#6B6584";
/** The tiles of a machine that sensors find, but do not recognize. */
const UNKNOWN = "#4A4270";
/** How it looks before the sensors see what it is doing. */
const STILL = stateIn("off", 0);
/** How long a door stays open behind someone, in seconds. */
const CLOSES = .25;

const openRemains = (live: LiveShip) =>
  openShip(remainsOf(live), live.objects, [...live.tiles.values()].filter((t) => t.state.structure <= 0).map((t) => t.position));

/** Loads what a living ship can show, then draws it. */
export async function openLiveShip(live: LiveShip) {
  const [view] = await Promise.all([
    openRemains(live),
    loadImages([...OVERLAYS, ...effectImages, ...droneImages, ...crewImages].map((id) => objectOf(live.objects, id))),
  ]);
  return new LiveShipView(live, view);
}

/** A ship that lives. It only reads the ship: the simulation decides. */
export class LiveShipView extends Container {
  /** What is shown of it: everything, or what the sensors of another ship see. */
  sight = Sight.All;
  private readonly hull = new Container();
  private readonly places = new Graphics();
  private readonly wear = new Graphics();
  private readonly over = new Container();
  /** The crew. Its `chosen` is the one that the player holds. */
  readonly people: People;
  private readonly drones: Squadron;
  private readonly moments: Effects;
  private readonly overlays = new Map<string, ObjectView>();
  /** What `wear` shows, not to draw it again for nothing. */
  private worn = "";
  /** The doors that let someone through, and when they were last used. */
  private readonly passed = new Map<string, number>();
  /** How many times the ship was drawn again. */
  private version = 0;

  constructor(private readonly live: LiveShip, private ship: ShipView) {
    super();
    this.people = new People(live);
    this.drones = new Squadron(live);
    this.moments = new Effects(live.objects, this.shieldAt, (drone) => this.drones.at(drone));
    this.hull.addChild(ship);
    this.addChild(this.hull, this.places, this.wear, this.over, this.people, this.drones, this.moments);
  }

  /** Its place with its shield around it, in pixels. */
  get area() { return this.ship.area; }

  /** Where a shot that flies `toward` a side of this tile meets the shield, in tiles. */
  shieldAt = (position: Position, toward: Side) => this.ship.shieldAt(position, toward);

  /** What just happened. `seconds`: the time of the ship. */
  show(events: LiveEvent[], seconds: number) {
    for (const event of events) {
      this.moments.show(event, seconds);
      if (event.type === "shield ionized") this.ship.shockShield(this.shieldAt(event.position, event.toward), seconds);
    }
    if (events.some((e) => ["lost", "rebuilt"].includes(e.type))) void this.rebuild();
  }

  /** To call at each frame, with the time of the ship: it does not move during a pause. `now`: the time of the player. */
  update(seconds: number, now: number) {
    const { live, ship, sight } = this, states = shownStates(live), of = new Map(live.machines.map((m) => [m.placed, m]));
    // Seeing a machine is seeing all that happens to it.
    const knows = sight >= Sight.Machines;
    ship.walls.visible = sight >= Sight.Inside;
    this.people.visible = sight >= Sight.All;
    this.over.visible = this.wear.visible = ship.machines.visible = knows;
    ship.floor.tint = sight >= Sight.Inside ? PLAIN : FOG;
    ship.tintBy((component) => this.colorOf(of.get(component)!));
    const shield = { level: shieldOf(live).level, off: live.state.shieldOff.length };
    ship.update((component) => knows ? states[of.get(component)!.index]! : STILL, seconds, shield);
    this.turnDoors(seconds);
    this.drawPlaces();
    this.drawWear();
    this.drawOverlays(seconds);
    this.people.update(seconds, now);
    this.drones.update(seconds);
    this.moments.update(seconds);
  }

  private colorOf(machine: Machine) {
    return machine.state.hacked.length ? HACKED : PLAIN;
  }

  /** Those that are open, and those that someone goes through: they close behind them. */
  private turnDoors(seconds: number) {
    for (const name of doorsInUse(this.live)) this.passed.set(name, seconds);
    this.ship.turnDoors((name) => !!this.live.barriers.get(name)?.state.open || seconds - (this.passed.get(name) ?? -Infinity) < CLOSES);
  }

  /** What the sensors see of the damage and of the fires: everything, or only those of the machines. */
  private seesOn = (tile: Tile) => this.sight >= Sight.All || !!machineAt(this.live, tile.position);

  /** The ship is drawn again, with a hole for each lost tile. */
  private async rebuild() {
    const version = ++this.version, next = await openRemains(this.live);
    // Something else changed in the meantime, or the player left.
    if (this.destroyed || version !== this.version) return next.destroy({ children: true });
    this.ship.destroy({ children: true });
    this.ship = next;
    this.hull.addChild(next);
  }

  /** Sensors that only find the machines show their tiles, all the same. */
  private drawPlaces() {
    this.places.clear();
    if (this.sight !== Sight.Places) return;
    for (const machine of this.live.machines) if (!machine.state.aside) {
      for (const { x, y } of cellsOf(machine.object, machine.placed)) this.places.roundRect(x * TILE + 8, y * TILE + 8, TILE - 16, TILE - 16, 20);
    }
    this.places.fill(UNKNOWN).stroke({ width: 7, color: INK });
  }

  /** The more a tile, or the machine on it, is damaged, the redder. Fire blackens the walls. */
  private drawWear() {
    const seesAll = this.sight >= Sight.All, tiles = [...this.live.tiles.values()];
    const spots = tiles.flatMap((tile) => {
      if (tile.state.structure <= 0) return [];
      const machine = machineAt(this.live, tile.position);
      const left = Math.min(seesAll ? tile.state.structure / tile.max : 1, machine ? machine.state.structure / machine.spec.structure : 1);
      return left < 1 ? [{ position: tile.position, lost: Math.ceil((1 - left) * 10) / 10 }] : [];
    });
    const burnt = [...seesAll ? this.live.barriers.values() : []].flatMap((b) =>
      holdOf(b) < 1 ? [{ edge: b.upgrade, lost: Math.ceil((1 - holdOf(b)) * 10) / 10 }] : []);
    // Tiles where the crew cannot breathe get dark.
    const airless = tiles.filter((t) => seesAll && t.state.structure > 0 && t.state.air < .5)
      .map((t) => ({ position: t.position, lost: Math.ceil((.5 - t.state.air) * 10) / 5 }));
    const now = JSON.stringify([spots, burnt, airless]);
    if (now === this.worn) return;
    this.worn = now;
    this.wear.clear();
    for (const { position: [x, y], lost } of spots) {
      this.wear.rect(x * TILE, y * TILE, TILE, TILE).fill({ color: ALERT, alpha: .12 + .3 * lost });
    }
    for (const { position: [x, y], lost } of airless) this.wear.rect(x * TILE, y * TILE, TILE, TILE).fill({ color: DEEP, alpha: .2 + .4 * lost });
    for (const { edge: { position: [x, y], side }, lost } of burnt) {
      const middle = MIDDLES[side], [w, h] = middle.angle ? [26, TILE] : [TILE, 26];
      this.wear.rect((x + middle.x) * TILE - w / 2, (y + middle.y) * TILE - h / 2, w, h).fill({ color: INK, alpha: .75 * lost });
    }
  }

  private drawOverlays(seconds: number) {
    const wanted = new Set<string>();
    const lay = (overlay: Overlay, [x, y]: Position, alpha = 1) => {
      const name = `${overlay}:${key(x, y)}`;
      let view = this.overlays.get(name);
      if (!view) {
        view = new ObjectView(objectOf(this.live.objects, overlay));
        view.position.set(x * TILE, y * TILE);
        this.overlays.set(name, view);
        this.over.addChild(view);
      }
      view.alpha = alpha;
      view.update(stateIn("action", 0), seconds);
      wanted.add(name);
    };
    for (const tile of this.live.tiles.values()) if (this.seesOn(tile)) {
      const { position, state } = tile;
      if (state.breached) lay("breached", position);
      if (state.fire > 0) lay("fire", position, .4 + .6 * state.fire);
    }
    for (const { tiles, state } of this.live.machines) if (state.ionized.length) for (const tile of tiles) lay("ionized", tile.position);
    for (const [name, view] of this.overlays) if (!wanted.has(name)) {
      view.destroy({ children: true });
      this.overlays.delete(name);
    }
  }
}
