import cargo from "../../data/cargo.json";
import { isStorage } from "../objects";
import { isWorking } from "./energy";
import type { LiveShip } from "./live";
import { translate } from "../../text";

/** How many of each: the items of cargo.json in the hold of a ship, or components by the id of their object, in the reserve of a run. */
export type Cargo = Readonly<Record<string, number>>;

/** Each item that a ship keeps, with its name and how many fit in a slot. Without a number, it takes no room. */
export const ITEMS = Object.entries(cargo as Record<string, { name: string; perSlot?: number }>)
  .map(([id, rules]) => ({ id, ...rules, name: translate(rules.name) }));
const perSlotOf = (id: string) => {
  const item = ITEMS.find((i) => i.id === id);
  if (!item) throw new Error(`Not an item: ${id}`);
  return item.perSlot;
};

/** Slots that a cargo needs. */
export const slotsFor = (cargo: Cargo) => Object.entries(cargo).reduce((sum, [id, count]) => sum + Math.ceil(count / (perSlotOf(id) ?? Infinity)), 0);

/** Adds items, as many as these slots allow. */
export function fill(cargo: Cargo, id: string, count: number, slots: number): Cargo {
  const now = cargo[id] ?? 0, perSlot = perSlotOf(id), free = slots - slotsFor({ ...cargo, [id]: 0 });
  return { ...cargo, [id]: perSlot === undefined ? now + count : Math.max(now, Math.min(now + count, Math.max(0, free) * perSlot)) };
}

const storages = (live: LiveShip) => live.machines.filter((m) => isStorage(m.object) && isWorking(live, m));

/** How many the ship has: what takes slots only counts in the storages that work. */
export function stockOf(live: LiveShip, item: string): number {
  if (perSlotOf(item) === undefined) return live.state.purse[item] ?? 0;
  return storages(live).flatMap((m) => m.state.slots).reduce((sum, slot) => sum + (slot.item === item ? slot.count : 0), 0);
}

/** Everything on board, also in the storages that do not work for a moment. */
export function cargoOf({ machines, state }: LiveShip): Cargo {
  const cargo: Record<string, number> = { ...state.purse };
  for (const { item, count } of machines.flatMap((m) => m.state.slots)) cargo[item] = (cargo[item] ?? 0) + count;
  return cargo;
}

export function slotsOf(live: LiveShip): { used: number; all: number } {
  const own = storages(live);
  return { used: own.reduce((sum, m) => sum + m.state.slots.length, 0), all: own.reduce((sum, m) => sum + (m.object.levels ?? 0), 0) };
}

/** Puts items in the storages: first in the slots already begun, then in free ones. Returns how many did not fit. */
export function store(live: LiveShip, item: string, count: number): number {
  const perSlot = perSlotOf(item);
  if (perSlot === undefined) {
    live.state.purse[item] = stockOf(live, item) + count;
    return 0;
  }
  let left = count;
  const own = storages(live), top = (slot: { count: number }) => {
    const added = Math.min(left, perSlot - slot.count);
    slot.count += added;
    left -= added;
  };
  for (const slot of own.flatMap((m) => m.state.slots)) if (slot.item === item) top(slot);
  for (const { object, state } of own) while (left > 0 && state.slots.length < (object.levels ?? 0)) {
    const slot = { item, count: 0 };
    state.slots.push(slot);
    top(slot);
  }
  return left;
}

/** Takes items out, all or nothing. The smallest lots go first, to free their slots. */
export function take(live: LiveShip, item: string, count: number): boolean {
  if (stockOf(live, item) < count) return false;
  if (perSlotOf(item) === undefined) {
    live.state.purse[item] = stockOf(live, item) - count;
    return true;
  }
  let left = count;
  const own = storages(live);
  for (const slot of own.flatMap((m) => m.state.slots).filter((s) => s.item === item).sort((a, b) => a.count - b.count)) {
    const taken = Math.min(left, slot.count);
    slot.count -= taken;
    left -= taken;
  }
  for (const { state } of own) state.slots = state.slots.filter((s) => s.count > 0);
  return true;
}
