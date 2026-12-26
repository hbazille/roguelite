import type { Objects } from "../../sim/objects";
import { pack, type Packed, type Stop, unpack } from "../../sim/run";

const KEY = "last-hope.arcade";

/** The arcade game in progress, kept in the browser: there is only one. */
interface Backup {
  /** Its difficulty. */
  level: string;
  stop: Packed;
}

/** The game in progress, if there is one. */
export function backup(): Backup | undefined {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) ?? "") as Backup;
    return kept.stop.run ? kept : undefined;
  } catch {
    return undefined;
  }
}

/** Where to go on from, or nothing when this version of the game cannot read it. */
export const stopOf = ({ stop }: Backup, objects: Objects) => unpack(stop, objects);

/** Keeps the game in progress, or forgets it when nothing is left of it. */
export function keepBackup(level: string, stop?: Stop) {
  if (stop) localStorage.setItem(KEY, JSON.stringify({ level, stop: pack(stop) } satisfies Backup));
  else localStorage.removeItem(KEY);
}
