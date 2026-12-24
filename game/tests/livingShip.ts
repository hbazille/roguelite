import { give, hit, type LiveShip, type Machine, statusOf, step, STEP } from "../src/sim/live";
import { key, type PlacedComponent, type Position, type Rotation, type Ship } from "../src/sim/ship";

export const put = (id: string, x: number, y: number, rotation: Rotation = 0): PlacedComponent => ({ id, position: [x, y], rotation });
const tiles = Array.from({ length: 48 }, (_, i): Ship["tiles"][number] => ({ position: [4 + i % 8, 4 + Math.floor(i / 8)] }));
/** 8x6 tiles, from 4,4 to 11,9, with one machine of each kind that matters here: 8 energy for 6. */
export const ship: Ship = {
  tiles, upgrades: [], hull: 2,
  components: [
    put("nerve_bridge_v1_t1", 7, 4), put("power_reactor_v1_t1", 4, 6), put("life_oxygen_v1_t1", 9, 6), put("shield_generator_v1_t2", 7, 7),
    put("weapon_laser_v2_t1", 10, 4, 90), put("weapon_rocket_v2_t1", 10, 7, 90), put("nerve_storage_v1_t1", 5, 5),
  ],
};

/** A wall between the third and the fourth column, all along the ship. */
export const split = (type: "wall" | "door"): Ship => ({
  ...ship, upgrades: Array.from({ length: 6 }, (_, i) => ({ type, tier: 1, position: [7, 4 + i], side: "west" })), components: ship.components.slice(1),
});

/** Short words for the tests: they always talk about the ship that `get` returns at this moment. */
export function wordsFor(get: () => LiveShip) {
  const the = (component: string) => get().machines.find((m) => m.object.component === component)!;
  const status = (component: string) => statusOf(get(), the(component));
  const order = (what: "switch" | "auto", component: string, on: boolean) => give(get(), { do: what, machine: the(component).index, on });
  const act = (component: string) => give(get(), { do: "act", machine: the(component).index });
  const wait = (seconds: number) => { for (let i = 0; i < Math.round(seconds / STEP); i++) step(get()); };
  const tileOf = (machine: Machine) => machine.tiles[0]!.position;
  const tileAt = (...position: Position) => get().tiles.get(key(...position))!.state;
  /** Takes a tile away, whatever stands on it. */
  const destroy = (...position: Position) => {
    while (tileAt(...position).structure > 0) hit(get(), { look: "rocket", damage: 20, ignoresShield: true, breaksFloor: true }, position);
  };
  return { the, status, order, act, wait, tileOf, tileAt, destroy };
}
