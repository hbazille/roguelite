import combat from "../../data/combat.json";
import { type Objects, objectOf } from "../objects";
import { cellsOf, edgeKey, key, type Ship, specOf } from "../ship";
import { boardCrew } from "./crew";
import { switchMachine } from "./energy";
import { type Cargo, store } from "./hold";
import type { Barrier, LiveShip, Machine, Tile } from "./live";
import { isOuter } from "./tiles";

/**
 * Brings a ship to life, whole, with as many machines switched on as its energy allows.
 * `cargo` fills the storages; what does not fit is left behind. `crew`: their names.
 */
export function launch(ship: Ship, objects: Objects, cargo: Cargo = {}, seed = 1, crew: readonly string[] = []): LiveShip {
  const plan = new Set(ship.tiles.map((t) => key(...t.position)));
  const tiles = new Map(ship.tiles.map(({ position }): [string, Tile] => {
    const max = combat.tile + (isOuter(position, (t) => plan.has(key(...t))) ? combat.hull[ship.hull - 1]! : 0);
    return [key(...position), { position, max, state: { structure: max, linked: true, fire: 0, air: 1, breached: false } }];
  }));

  const machineOn = new Map<string, Machine>();
  const machines = ship.components.map((placed, index): Machine => {
    const object = objectOf(objects, placed.id), spec = specOf(object), names = cellsOf(object, placed).map((c) => key(c.x, c.y));
    const machine: Machine = {
      index, placed, object, spec,
      tiles: names.flatMap((name) => tiles.get(name) ?? []),
      state: {
        structure: spec.structure, powered: false, ionized: [], busy: [], hacked: [], launched: 0, manned: false, charge: 0, acting: 0, auto: false,
        slots: [],
      },
    };
    for (const name of names) if (tiles.has(name)) machineOn.set(name, machine);
    return machine;
  });

  const barriers = new Map(ship.upgrades.map((u): [string, Barrier] => [edgeKey(u), { upgrade: u, state: { open: !!u.open, heat: 0 } }]));
  const live: LiveShip = {
    ship, objects, tiles, machines, machineOn, barriers, crew: [], state: { seconds: 0, seed, purse: {}, queue: [], shieldOff: [] }, events: [],
  };
  for (const machine of startOrder(machines)) switchMachine(live, machine, true);
  for (const [item, count] of Object.entries(cargo)) store(live, item, count);
  return { ...live, crew: boardCrew(live, crew) };
}

/** Reactors first, for all that they give, then one machine of each kind, then the others. */
function startOrder(machines: readonly Machine[]): Machine[] {
  const alike = (machine: Machine) => machines.filter((m) => m.object.component === machine.object.component);
  const rankOf = (machine: Machine) => machine.spec.gives ? 0 : alike(machine).indexOf(machine), ranks = new Map(machines.map((m) => [m, rankOf(m)]));
  const order = (m: Machine) => combat.startOrder.indexOf(m.object.component);
  return [...machines].sort((a, b) => ranks.get(a)! - ranks.get(b)! || order(a) - order(b));
}
