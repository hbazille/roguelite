import combat from "../../data/combat.json";
import { isStorage, type Objects, objectOf } from "../objects";
import { cellsOf, edgeKey, key, type Ship, specOf } from "../ship";
import { switchMachine } from "./energy";
import type { Barrier, LiveShip, Machine, Tile } from "./live";
import { isOuter } from "./tiles";

/** Brings a ship to life, whole, with as many machines switched on as its energy allows. `cargo` fills the storages; what does not fit is left behind. */
export function launch(ship: Ship, objects: Objects, cargo: string[] = [], seed = 1): LiveShip {
  const plan = new Set(ship.tiles.map((t) => key(...t.position)));
  const tiles = new Map(ship.tiles.map(({ position }): [string, Tile] => {
    const max = combat.tile + (isOuter(position, (t) => plan.has(key(...t))) ? combat.hull[ship.hull - 1]! : 0);
    return [key(...position), { position, max, state: { structure: max, linked: true, fire: 0, breached: false } }];
  }));

  const items = [...cargo], machineOn = new Map<string, Machine>();
  const machines = ship.components.map((placed, index): Machine => {
    const object = objectOf(objects, placed.id), spec = specOf(object), names = cellsOf(object, placed).map((c) => key(c.x, c.y));
    const machine: Machine = {
      index, placed, object, spec,
      tiles: names.flatMap((name) => tiles.get(name) ?? []),
      state: {
        structure: spec.structure, powered: false, ionized: [], busy: [], hacked: 0, charge: 0, acting: 0, auto: false,
        items: isStorage(object) ? items.splice(0, object.levels) : [],
      },
    };
    for (const name of names) if (tiles.has(name)) machineOn.set(name, machine);
    return machine;
  });

  const barriers = new Map(ship.upgrades.map((u): [string, Barrier] => [edgeKey(u), { upgrade: u, state: { open: !!u.open, heat: 0 } }]));
  const live: LiveShip = {
    ship, objects, tiles, machines, machineOn, barriers, state: { seconds: 0, seed, air: 1, queue: [], shieldOff: [] }, events: [],
  };
  // One machine of each kind first, then the others.
  const rank = new Map(machines.map((m) => [m, machines.filter((o) => o.object.component === m.object.component).indexOf(m)]));
  const order = (m: Machine) => combat.startOrder.indexOf(m.object.component);
  for (const machine of [...machines].sort((a, b) => rank.get(a)! - rank.get(b)! || order(a) - order(b))) switchMachine(live, machine, true);
  return live;
}
