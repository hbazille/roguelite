import { type GameObject, idOf, type Objects, objectOf } from "../../sim/objects";
import {
  addComponent, addTile, componentAt, type Edge, hasTile, isUnique, newProblems, type PlacedComponent, type Position, type Problem,
  removeComponent, removeTile, removeUpgrade, type Rotation, setHull, setUpgrade, type Ship, sizeOf, type Upgrade, upgradeAt,
} from "../../sim/ship";

export type Tool = "select" | "floor" | "wall" | "door" | "erase";
/** A point of the board, in tiles, with decimals. */
export interface Point { x: number; y: number }
export type Target = { component: PlacedComponent } | { upgrade: Upgrade } | { tile: Position };

/** What a click would do here. The same object is drawn under the cursor, then applied: what you see is what you get. */
export interface Intent {
  /** What is added, removed or pointed at. */
  target: Target;
  /** The ship after the click. Nothing changes without it. */
  next?: Ship;
  problems: Problem[];
}

/** Keeps a drag on one line of walls, or on one kind of thing to erase. */
export interface Lock { edge?: Edge; kind?: string }

/** How close to a side the cursor must be to point at its wall, in tiles. */
const NEAR = .16;

/** The state of the shipyard and everything the player can do with it. Knows nothing about the screen. */
export class Editor {
  tool: Tool = "select";
  tier = 1;
  selected?: Exclude<Target, { tile: Position }>;
  /** The component in hand: `from` is the ship it was taken from, when it was already placed.
   *  `last` is the one just placed, when more can follow. */
  held?: { id: string; rotation: Rotation; from?: Ship; was?: PlacedComponent; last?: PlacedComponent };
  private past: Ship[] = [];
  private future: Ship[] = [];
  /** During a drag, all the changes are a single step to undo. */
  private stroke?: { saved: boolean };

  constructor(readonly objects: Objects, public ship: Ship, private changed: () => void) {}

  get canUndo() { return this.past.length > 0; }
  get canRedo() { return this.future.length > 0; }
  /** The selected component, when it is not a wall nor a door. */
  get chosen() { return this.selected && "component" in this.selected ? this.selected.component : undefined; }
  object = (component: { id: string }): GameObject => objectOf(this.objects, component.id);

  // What the cursor shows

  /** What a click would do at a point. Nothing when there is nothing to do. */
  intent(point: Point, lock: Lock = {}): Intent | undefined {
    const tile: Position = [Math.floor(point.x), Math.floor(point.y)];
    if (this.held) {
      const component = this.placeAt(point), { last } = this.held;
      // Still on the one just placed: wait for the cursor to go elsewhere.
      if (last && last.position.join() === component.position.join() && last.rotation === component.rotation) return undefined;
      return this.change({ component }, addComponent(this.ship, component));
    }
    switch (this.tool) {
      case "floor":
        return hasTile(this.ship, tile) ? undefined : this.change({ tile }, addTile(this.ship, tile));
      case "wall":
      case "door": {
        const upgrade: Upgrade = { type: this.tool, tier: this.tier, ...edgeAt(point, lock.edge) }, old = upgradeAt(this.ship, upgrade);
        return old?.type === upgrade.type && old.tier === upgrade.tier ? undefined : this.change({ upgrade }, setUpgrade(this.ship, upgrade));
      }
      case "erase": {
        const target = this.targetAt(point);
        if (!target || lock.kind && !(lock.kind in target)) return undefined;
        return this.change(target, this.without(target));
      }
      case "select": {
        const target = this.targetAt(point);
        return target && !("tile" in target) ? { target, problems: [] } : undefined;
      }
    }
  }

  private change(target: Target, next: Ship): Intent {
    return { target, next, problems: newProblems(this.ship, next, this.objects) };
  }

  /** The ship once something is taken away. */
  private without(target: Target): Ship {
    if ("component" in target) return removeComponent(this.ship, target.component);
    return "upgrade" in target ? removeUpgrade(this.ship, target.upgrade) : removeTile(this.ship, target.tile);
  }

  private targetAt(point: Point): Target | undefined {
    const tile: Position = [Math.floor(point.x), Math.floor(point.y)], edge = edgeAt(point);
    const upgrade = distance(point, edge) < NEAR ? upgradeAt(this.ship, edge) : undefined;
    if (upgrade) return { upgrade };
    const component = componentAt(this.ship, this.objects, tile);
    if (component) return { component };
    return hasTile(this.ship, tile) ? { tile } : undefined;
  }

  /** The component in hand, with its middle under the cursor. */
  private placeAt({ x, y }: Point): PlacedComponent {
    const { id, rotation } = this.held!, [w, h] = sizeOf(this.object({ id }), rotation);
    return { id, rotation, position: [Math.round(x - w / 2), Math.round(y - h / 2)] };
  }

  // Changes of the ship

  /** Do what intent() shows. False when the rules forbid it. A new component stays in hand, to place another one. */
  apply(intent: Intent | undefined): boolean {
    if (!intent?.next || intent.problems.length) return false;
    const { held } = this;
    this.commit(intent.next, held?.from);
    if (held && "component" in intent.target) {
      const more = !held.from && !isUnique(this.object(held));
      this.held = more ? { id: held.id, rotation: held.rotation, last: intent.target.component } : undefined;
      if (!more) this.selected = intent.target;
    }
    this.changed();
    return true;
  }

  /** From now to endStroke(), the changes are a single step. */
  beginStroke() { this.stroke = { saved: false }; }
  endStroke() { this.stroke = undefined; }

  private commit(next: Ship, before = this.ship) {
    if (!this.stroke?.saved) this.past.push(before);
    if (this.stroke) this.stroke.saved = true;
    this.future = [];
    this.ship = next;
    this.checkSelection();
  }

  undo = () => this.travel(this.past, this.future);
  redo = () => this.travel(this.future, this.past);
  private travel(from: Ship[], to: Ship[]) {
    this.drop();
    const next = from.pop();
    if (!next) return;
    to.push(this.ship);
    this.ship = next;
    this.checkSelection();
    this.changed();
  }

  /** Another ship: a new one, a file... It can be undone. */
  load(ship: Ship) {
    this.drop();
    this.commit(ship);
    this.changed();
  }

  // The hand

  setTool(tool: Tool) {
    this.drop();
    this.tool = tool;
    if (tool !== "select") this.selected = undefined;
    this.changed();
  }

  setTier(tier: number) {
    this.tier = tier;
    const { held } = this;
    if (held && !held.from) {
      const { component, geometry } = this.object(held), other = this.objects.get(idOf(`${component}_${geometry}`, tier));
      if (other) this.held = { ...held, id: other.id };
    }
    this.changed();
  }

  /** Take a new component. */
  hold(id: string, rotation: Rotation = 0) {
    this.drop();
    this.tool = "select";
    this.selected = undefined;
    this.held = { id, rotation };
    this.changed();
  }

  /** Take a component of the ship, to move it. */
  lift(was: PlacedComponent) {
    this.drop();
    this.tool = "select";
    this.selected = undefined;
    this.held = { id: was.id, rotation: was.rotation, from: this.ship, was };
    this.ship = removeComponent(this.ship, was);
    this.changed();
  }

  /** Empty the hand: a component that was on the ship goes back to its place. */
  cancel() {
    const { held } = this;
    if (held) {
      this.drop();
      if (held.was) this.selected = { component: held.was };
    } else if (this.selected) this.selected = undefined;
    else this.tool = "select";
    this.changed();
  }

  private drop() {
    if (this.held?.from) this.ship = this.held.from;
    this.held = undefined;
  }

  canTurn = (component: { id: string }) => this.object(component).family !== "thruster";

  /** Turn what is in hand, else what is selected. When it no longer fits, it goes in hand to be placed elsewhere. */
  turn(quarters: 1 | -1) {
    const next = (rotation: Rotation) => (rotation + 360 + quarters * 90) % 360 as Rotation;
    if (this.held) {
      if (this.canTurn(this.held)) this.held = { ...this.held, rotation: next(this.held.rotation) };
    } else if (this.chosen && this.canTurn(this.chosen)) {
      const component = this.chosen, rotation = next(component.rotation), object = this.object(component);
      const [w, h] = sizeOf(object, component.rotation), [a, b] = sizeOf(object, rotation), [x, y] = component.position;
      const turned: PlacedComponent = { id: component.id, rotation, position: [x + Math.floor((w - a) / 2), y + Math.floor((h - b) / 2)] };
      const ship = addComponent(removeComponent(this.ship, component), turned);
      if (newProblems(this.ship, ship, this.objects).length) {
        this.lift(component);
        this.held = { ...this.held!, rotation };
      } else {
        this.commit(ship);
        this.selected = { component: turned };
      }
    }
    this.changed();
  }

  // The selection

  select(target?: Target) {
    this.selected = target && !("tile" in target) ? target : undefined;
    this.changed();
  }

  remove() {
    const { held, selected } = this;
    if (held) {
      // What is in hand is thrown away.
      this.held = undefined;
      if (held.from) this.commit(this.ship, held.from);
    } else if (selected) this.commit(this.without(selected));
    this.changed();
  }

  /** Upgrade the hull of the whole ship. */
  setHull(tier: number) {
    this.drop();
    if (tier !== this.ship.hull) this.commit(setHull(this.ship, tier));
    this.changed();
  }

  /** Open or close the selected door. */
  toggleDoor() {
    if (!this.selected || !("upgrade" in this.selected)) return;
    const upgrade = { ...this.selected.upgrade, open: !this.selected.upgrade.open };
    this.commit(setUpgrade(this.ship, upgrade));
    this.selected = { upgrade };
    this.changed();
  }

  private checkSelection() {
    const { selected, ship } = this;
    if (!selected) return;
    const isThere = "component" in selected ? ship.components.includes(selected.component) : ship.upgrades.includes(selected.upgrade);
    if (!isThere) this.selected = undefined;
  }
}

/** The side of a tile closest to a point; with `line`, on the same line as this edge. Always named north or west. */
function edgeAt({ x, y }: Point, line?: Edge): Edge {
  const row = Math.round(y), column = Math.round(x);
  const flat = line ? line.side === "north" : Math.abs(y - row) < Math.abs(x - column);
  return flat ? { position: [Math.floor(x), line ? line.position[1] : row], side: "north" }
    : { position: [line ? line.position[0] : column, Math.floor(y)], side: "west" };
}

/** From a point to the line of an edge. */
const distance = ({ x, y }: Point, { position, side }: Edge) => side === "north" ? Math.abs(y - position[1]) : Math.abs(x - position[0]);
