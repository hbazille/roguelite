import cargo from "../../data/cargo.json";
import { isStorage } from "../objects";
import { isWorking } from "./energy";
import type { LiveShip } from "./live";

/** What a ship can keep. Its rules are in cargo.json. */
export type Item = keyof typeof cargo;
export type Cargo = Partial<Record<Item, number>>;

/** Each item with its name and how many fit in a slot. Without a number, it takes no room. */
export const ITEMS = Object.entries(cargo).map(([id, rules]) => ({ id: id as Item, perSlot: undefined, ...rules }));
const perSlotOf = (item: Item) => ITEMS.find((i) => i.id === item)!.perSlot;

const storages = (live: LiveShip) => live.machines.filter((m) => isStorage(m.object) && isWorking(live, m));

/** How many the ship has, in the storages that work. */
export function stockOf(live: LiveShip, item: Item): number {
  if (item === "money") return live.state.money;
  return storages(live).flatMap((m) => m.state.slots).reduce((sum, slot) => sum + (slot.item === item ? slot.count : 0), 0);
}

export function slotsOf(live: LiveShip): { used: number; all: number } {
  const own = storages(live);
  return { used: own.reduce((sum, m) => sum + m.state.slots.length, 0), all: own.reduce((sum, m) => sum + (m.object.levels ?? 0), 0) };
}

/** Puts items in the storages: first in the slots already begun, then in free ones. Returns how many did not fit. */
export function store(live: LiveShip, item: Item, count: number): number {
  const perSlot = perSlotOf(item);
  if (perSlot === undefined) {
    live.state.money += count;
    return 0;
  }
  let left = count;
  const own = storages(live), fill = (slot: { count: number }) => {
    const added = Math.min(left, perSlot - slot.count);
    slot.count += added;
    left -= added;
  };
  for (const slot of own.flatMap((m) => m.state.slots)) if (slot.item === item) fill(slot);
  for (const { object, state } of own) while (left > 0 && state.slots.length < (object.levels ?? 0)) {
    const slot = { item, count: 0 };
    state.slots.push(slot);
    fill(slot);
  }
  return left;
}

/** Takes items out, all or nothing. The smallest lots go first, to free their slots. */
export function take(live: LiveShip, item: Item, count: number): boolean {
  if (stockOf(live, item) < count) return false;
  if (item === "money") {
    live.state.money -= count;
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
