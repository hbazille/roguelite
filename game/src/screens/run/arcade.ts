import { DIFFICULTIES, NORMAL } from "../../sim/run";
import { t } from "../../text";
import { loadCatalog } from "../../view/objects";
import type { Screen } from "../screen";
import { backup, keepBackup, stopOf } from "./backup";
import { openRun } from "./run";

/** The end of the address that goes on with the game in progress. */
const RESUME = "resume";

/** The first mode of the game: from battle to battle until the ship is lost. The end of the address is the difficulty of a new game, or RESUME. */
export const arcade: Screen = async (root, path) => {
  const catalog = await loadCatalog(), kept = path === RESUME ? backup() : undefined, from = kept && stopOf(kept, catalog.objects);
  // The ship was lost since: there is nothing to go on with.
  if (path === RESUME && !kept) return location.replace("#/");
  if (kept && !from) throw new Error(t("Your game comes from another version and cannot be resumed. Start a new one."));
  const { id, ship, goods } = DIFFICULTIES.find((d) => d.id === (kept?.level ?? path)) ?? NORMAL;
  // The same page opened again goes on with this game, and does not start another one over it.
  history.replaceState(null, "", `#/arcade/${RESUME}`);
  return openRun(root, { catalog, ship, start: { goods }, from, keep: (stop) => keepBackup(id, stop), exit: { label: t("Title"), href: "#/" } });
};
