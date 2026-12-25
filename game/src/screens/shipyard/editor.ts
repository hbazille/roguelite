import { type GameObject, idOf, type Objects, objectOf } from "../../sim/objects";
import {
  addComponent, addTile, edgeAt, hasTile, isUnique, newProblems, type PlacedComponent, type Point, type Position, removeComponent, type Rotation, setHull,
  setUpgrade, type Ship, sizeOf, tileUnder, type Upgrade, upgradeAt,
} from "../../sim/ship";
import { type Intent, type Lock, type Target, targetAt, turnedTo, without } from "./target";
import type { Hint } from "../../view/ship";

export type Tool = "select" | "floor" | "wall" | "door" | "erase";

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

  /** Where a lesson shows the player what to do. */
  hint?: Hint;
  /** Why the last command was refused. */
  notice?: string;

  /** `limits`: why the player cannot afford a ship, or nothing. Without it, everything is free. */
  constructor(readonly objects: Objects, public ship: Ship, private changed: () => void, private limits?: (ship: Ship) => string | undefined) {}

  get canUndo() { return this.past.length > 0; }
  get canRedo() { return this.future.length > 0; }
  /** The selected component, when it is not a wall nor a door. */
  get chosen() { return this.selected && "component" in this.selected ? this.selected.component : undefined; }
  get isLimited() { return !!this.limits; }
  /** The ship with what is being moved back in its place. */
  get whole() { return this.held?.from ?? this.ship; }
  object = (component: { id: string }): GameObject => objectOf(this.objects, component.id);

  // What the cursor shows

  /** What a click would do at a point. Nothing when there is nothing to do. */
  intent(point: Point, lock: Lock = {}): Intent | undefined {
    const tile = tileUnder(point);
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
        const target = targetAt(this.ship, this.objects, point);
        if (!target || lock.kind && !(lock.kind in target)) return undefined;
        return this.change(target, without(this.ship, target));
      }
      case "select": {
        const target = targetAt(this.ship, this.objects, point);
        return target && !("tile" in target) ? { target, problems: [] } : undefined;
      }
    }
  }

  private change(target: Target, next: Ship): Intent {
    const problems = newProblems(this.ship, next, this.objects), rule = this.limits?.(next);
    const tile = "tile" in target ? target.tile : ("component" in target ? target.component : target.upgrade).position;
    return { target, next, problems: rule ? [...problems, { rule, tile }] : problems };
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
      const last = intent.target.component, more = !held.from && !isUnique(this.object(held)) && !this.limits?.(addComponent(this.ship, last));
      this.held = more ? { id: held.id, rotation: held.rotation, last } : undefined;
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
    this.notice = undefined;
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

  /** Starts again from a ship, when something was done that cannot be undone. */
  rebase(ship: Ship) {
    this.held = undefined;
    this.past = [];
    this.future = [];
    this.ship = ship;
    this.checkSelection();
    this.changed();
  }

  /** Shows a place on the ship, until the next call. */
  pointTo(hint?: Hint) {
    this.hint = hint;
    this.changed();
  }

  tell(notice?: string) {
    this.notice = notice;
    this.changed();
  }

  /** Says why the player cannot afford a ship, if it is so. */
  private refuses(next: Ship): boolean {
    this.notice = this.limits?.(next);
    return !!this.notice;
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
    this.held = this.notice = undefined;
  }

  canTurn = (component: { id: string }) => this.object(component).family !== "thruster";

  /** Turn what is in hand, else what is selected. When it no longer fits, it goes in hand to be placed elsewhere. */
  turn(quarters: 1 | -1) {
    const next = (rotation: Rotation) => (rotation + 360 + quarters * 90) % 360 as Rotation;
    if (this.held) {
      if (this.canTurn(this.held)) this.held = { ...this.held, rotation: next(this.held.rotation) };
    } else if (this.chosen && this.canTurn(this.chosen)) {
      const component = this.chosen, rotation = next(component.rotation), turned = turnedTo(component, this.objects, rotation);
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
    this.notice = undefined;
    this.changed();
  }

  remove() {
    const { held, selected } = this;
    if (held) {
      // What is in hand leaves the ship.
      if (held.from && this.refuses(this.ship)) return this.changed();
      this.held = undefined;
      if (held.from) this.commit(this.ship, held.from);
    } else if (selected) {
      const next = without(this.ship, selected);
      if (!this.refuses(next)) this.commit(next);
    }
    this.changed();
  }

  /** Upgrade the hull of the whole ship. */
  setHull(tier: number) {
    this.drop();
    const next = setHull(this.ship, tier);
    if (tier !== this.ship.hull && !this.refuses(next)) this.commit(next);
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
