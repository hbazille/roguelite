import { isBeaten } from "../../sim/battle";
import { afterBattle, claim, nextBattle, type Reward, type Run, scrapThatFits } from "../../sim/run";
import type { Catalog } from "../../view/objects";
import type { Link } from "../controls/controls";
import { openFlight } from "../flight/flight";
import { type Cleanup, openSeries } from "../screen";
import { openShipyard } from "../shipyard/shipyard";
import { t } from "../../text";

interface Options {
  catalog: Catalog;
  run: Run;
  exit: Link;
  /** Called once the ship is lost. */
  over: () => void;
}

/** A whole run: battle, a reward to choose, then the shipyard, then a jump to the next battle, until the ship is lost. */
export async function openRun(root: HTMLElement, { catalog, run: first, exit, over }: Options): Promise<Cleanup> {
  const series = openSeries(root);

  function fight(run: Run) {
    const battle = nextBattle(run);
    const after = () => afterBattle(run, battle), { live } = battle.fighters[0];
    const finish = (reward?: Reward) => isBeaten(battle, 0) ? over() : void build(reward ? claim(after(), reward) : after());
    const fight = { battle, finish, scrapThatFits: () => scrapThatFits(after()) };
    return series.show(() => openFlight(root, { catalog, live, fight, title: t("Jump {count}", { count: run.met + 1 }), exit }));
  }
  const build = (run: Run) =>
    series.show(() => openShipyard(root, { catalog, ship: run.ship, exit, trip: { run, depart: (next) => void fight(next) } }));

  await fight(first);
  return series.close;
}
