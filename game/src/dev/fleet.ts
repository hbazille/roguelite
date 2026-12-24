import starterShip from "../data/starterShip.json";
import type { Objects } from "../sim/objects";
import { readShip, type Ship } from "../sim/ship";
import { el } from "../ui";

const KEY = "last-hope.dev.fleet";
/** Where the only ship was, before there were several. */
const OLD_KEY = "last-hope.dev.ship";

interface Saved {
  name: string;
  /** As it was saved: a battle starts with it. */
  ship: Ship;
  /** Changes of the shipyard that are not saved. Kept too, so that no work is lost. */
  draft?: Ship;
}

const isSame = (a: Ship, b: Ship) => JSON.stringify(a) === JSON.stringify(b);

function read(): { index: number; ships: Saved[] } {
  try {
    const { index, ships } = JSON.parse(localStorage.getItem(KEY) ?? "") as { index: number; ships: Saved[] };
    return { index, ships };
  } catch {
    const starter = { name: "Starter ship", ship: starterShip as Ship }, old = localStorage.getItem(OLD_KEY);
    try {
      return { index: 0, ships: old ? [{ name: "My ship", ship: JSON.parse(old) as Ship }, starter] : [starter] };
    } catch {
      return { index: 0, ships: [starter] };
    }
  }
}

/** The ships made in the shipyard, kept in the browser. The development modules work on the one that is chosen. */
export class Fleet {
  ships: Saved[];
  index: number;
  /** Those that this version of the game cannot read: kept, but not shown. */
  private readonly unread: Saved[];

  constructor(objects: Objects) {
    const { index, ships } = read(), canRead = (ship: Ship) => !!readShip(JSON.stringify(ship), objects);
    const isRead = ({ ship, draft }: Saved) => canRead(ship) && (!draft || canRead(draft));
    this.ships = ships.filter(isRead);
    this.unread = ships.filter((s) => !isRead(s));
    if (!this.ships.length) this.ships = [{ name: "Starter ship", ship: starterShip as Ship }];
    this.index = Math.max(0, this.ships.indexOf(ships[index]!));
  }

  get chosen() { return this.ships[this.index]!; }

  /** The chosen ship with its last changes, saved or not. */
  get current() { return this.chosen.draft ?? this.chosen.ship; }

  /** Keeps a change of the chosen ship as a draft. */
  edit(ship: Ship) { this.replace({ ...this.chosen, draft: isSame(ship, this.chosen.ship) ? undefined : ship }); }
  save() { this.replace({ ...this.chosen, ship: this.current, draft: undefined }); }
  /** Forgets the changes that are not saved. */
  revert() { this.replace({ ...this.chosen, draft: undefined }); }
  rename(name: string) { this.replace({ ...this.chosen, name }); }

  /** The changes become a new ship, and the chosen one stays as it was saved. */
  saveAs(name: string) {
    const { current } = this;
    this.revert();
    this.add(name, current);
  }

  choose(index: number) {
    this.index = index;
    this.write();
  }

  /** Adds a ship, and chooses it. */
  add(name: string, ship: Ship) {
    this.ships = [...this.ships, { name, ship }];
    this.choose(this.ships.length - 1);
  }

  /** Forgets the chosen ship. The last one stays. */
  remove() {
    if (this.ships.length < 2) return;
    this.ships = this.ships.filter((s) => s !== this.chosen);
    this.choose(Math.max(0, this.index - 1));
  }

  private replace(saved: Saved) {
    this.ships = this.ships.map((s, i) => i === this.index ? saved : s);
    this.write();
  }

  private write() {
    localStorage.setItem(KEY, JSON.stringify({ index: this.index, ships: [...this.ships, ...this.unread] }));
  }
}

/** A list to choose a ship. `changed`: to open the screen again. */
export function shipPicker(fleet: Fleet, changed: () => void) {
  const options = fleet.ships.map(({ name }, i) => el("option", { value: String(i) }, name));
  const list = el("select", { onchange: () => { fleet.choose(Number(list.value)); changed(); } }, ...options);
  list.setAttribute("aria-label", "Ship");
  list.value = String(fleet.index);
  return list;
}
