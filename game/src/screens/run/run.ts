import { isBeaten } from "../../sim/battle";
import { afterBattle, claim, nextBattle, type Reward, type Run, type Start, startRun, type Stop } from "../../sim/run";
import type { Ship } from "../../sim/ship";
import type { Catalog } from "../../view/objects";
import type { Link } from "../controls/controls";
import { openFlight } from "../flight/flight";
import { type Cleanup, openSeries } from "../screen";
import { openShipyard } from "../shipyard/shipyard";
import { t } from "../../text";

interface Options {
  catalog: Catalog;
  /** The ship of the first battle. */
  ship: Ship;
  /** Its enemies and its goods, when they are not the usual ones. */
  start?: Start;
  /** Where the run was left, to go on from there. */
  from?: Stop;
  /** Keeps the run, at the start of each battle and after each change in the shipyard. Called without anything once the ship is lost. */
  keep?: (stop?: Stop) => void;
  exit: Link;
  /** Once the ship is lost. Without it, a new run starts with the same ship. */
  over?: () => void;
}

/** A whole run: battle, a reward to choose, then the shipyard, then a jump to the next battle, until the ship is lost. */
export async function openRun(root: HTMLElement, { catalog, ship, start, from, keep, exit, over }: Options): Promise<Cleanup> {
  const series = openSeries(root), begin = () => fight(startRun(ship, catalog.objects, Date.now() % 1e9, start)), lost = over ?? begin;

  function fight(run: Run) {
    keep?.({ run, isDocked: false });
    const battle = nextBattle(run);
    const { live } = battle.fighters[0];
    const finish = (reward?: Reward) => {
      const after = afterBattle(run, battle);
      return isBeaten(battle, 0) ? lost() : void build(reward ? claim(after, reward) : after);
    };
    const place = { count: run.met + 1 }, title = t("Jump {count}", place), score = t("Jump {count}. Enemies beaten: {wins}", { ...place, wins: run.wins });
    // At once: a page closed on the defeat does not give a second chance.
    const ended = () => { if (isBeaten(battle, 0)) keep?.(); };
    const fight = { battle, finish, ended, score, reserve: () => afterBattle(run, battle).reserve };
    return series.show(() => openFlight(root, { catalog, live, fight, title, exit }));
  }
  function build(run: Run) {
    const save = (now: Run) => keep?.({ run: now, isDocked: true });
    save(run);
    return series.show(() => openShipyard(root, { catalog, ship: run.ship, exit, trip: { run, save, depart: (next) => void fight(next) } }));
  }

  await (!from ? begin() : from.isDocked ? build(from.run) : fight(from.run));
  return series.close;
}
