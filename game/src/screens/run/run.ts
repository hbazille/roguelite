import { isBeaten } from "../../sim/battle";
import { afterBattle, nextBattle, type Run } from "../../sim/run";
import type { Catalog } from "../../view/objects";
import type { Link } from "../controls/controls";
import { openFlight } from "../flight/flight";
import { type Cleanup, openSeries } from "../screen";
import { openShipyard } from "../shipyard/shipyard";

interface Options {
  catalog: Catalog;
  run: Run;
  exit: Link;
  /** Called once the ship is lost. */
  over: () => void;
}

/** A whole run: battle, then the shipyard with what was found, then a jump to the next battle, until the ship is lost. */
export async function openRun(root: HTMLElement, { catalog, run: first, exit, over }: Options): Promise<Cleanup> {
  const series = openSeries(root);

  function fight(run: Run) {
    const battle = nextBattle(run);
    const finish = () => isBeaten(battle, 0) ? over() : void build(afterBattle(run, battle));
    const fight = { battle, finish }, { live } = battle.fighters[0];
    return series.show(() => openFlight(root, { catalog, live, fight, title: `Jump ${run.met + 1}`, exit }));
  }
  const build = (run: Run) =>
    series.show(() => openShipyard(root, { catalog, ship: run.ship, exit, trip: { run, depart: (next) => void fight(next) } }));

  await fight(first);
  return series.close;
}
