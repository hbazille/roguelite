import { DIFFICULTIES, NORMAL } from "../../sim/run";
import { t } from "../../text";
import { loadCatalog } from "../../view/objects";
import type { Screen } from "../screen";
import { openRun } from "./run";

/** The first mode of the game: from battle to battle until the ship is lost. The end of the address is the difficulty. */
export const arcade: Screen = async (root, path) => {
  const { ship, goods } = DIFFICULTIES.find((d) => d.id === path) ?? NORMAL;
  return openRun(root, { catalog: await loadCatalog(), ship, start: { goods }, exit: { label: t("Title"), href: "#/" } });
};
