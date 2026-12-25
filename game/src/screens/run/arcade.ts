import { t } from "../../text";
import { loadCatalog } from "../../view/objects";
import { STARTER_SHIP } from "../fleet";
import type { Screen } from "../screen";
import { openRun } from "./run";

/** The first mode of the game: a run with the starter ship, from battle to battle until it is lost. */
export const arcade: Screen = async (root) =>
  openRun(root, { catalog: await loadCatalog(), ship: STARTER_SHIP, exit: { label: t("Title"), href: "#/" } });
