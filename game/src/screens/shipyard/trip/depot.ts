import {
  build, buy, leave, PRICES, type Run, scrapComponent, stockAfter, stow, throwAway, whyNotBuild, whyNotBuy, whyNotLeave,
} from "../../../sim/run";
import type { PlacedComponent, Ship } from "../../../sim/ship";
import { Editor, type Tool } from "../editor";
import { t } from "../../../text";

/** The shipyard during a run: an editor that only builds with what the storage holds. No display. */
export class Depot {
  readonly editor: Editor;
  /** Why the storage does not allow a ship, or nothing. */
  readonly whyNotBuild = (ship: Ship) => whyNotBuild(this.saved, ship);

  /** `saved`: the run as it was at the last thing that cannot be undone. The changes of the editor come on top. */
  constructor(private saved: Run, changed: () => void) {
    this.editor = new Editor(saved.objects, saved.ship, changed, this.whyNotBuild);
  }

  /** The run as it is now, with the ship being built. */
  get run(): Run { return build(this.saved, this.editor.whole); }
  /** The ship as the last battle left it, or as it was when something was last bought or thrown away. */
  get before() { return this.saved.ship; }
  /** What the storage holds. Below zero, something is missing. */
  get hold() { return stockAfter(this.saved, this.editor.whole).hold; }
  /** What was bought or has fallen, and is not on the ship yet. */
  get reserve() { return stockAfter(this.saved, this.editor.whole).reserve; }

  /** Scrap for the next tile, wall or door of this tier. Nothing for the other tools. */
  priceOf = (tool: Tool, tier: number): number | undefined =>
    tool === "floor" ? PRICES.tile : tool === "wall" || tool === "door" ? PRICES[tool] * tier : undefined;

  stow = (id: string) => this.change((run) => stow(run, id), t("The storage is full"));
  throw = (id: string, count: number) => this.change((run) => throwAway(run, id, count));
  scrap = (component: PlacedComponent) => this.change((run) => scrapComponent(run, component), t("The storage is full"));
  whyNotBuy = (id: string) => whyNotBuy(this.run, id);
  buy = (id: string) => this.change((run) => buy(run, id), this.whyNotBuy(id));
  whyNotLeave = () => whyNotLeave(this.saved, this.editor.whole);
  /** The run that goes to the next battle. */
  leave = () => leave(this.saved, this.editor.whole);

  /** Does what cannot be undone. `refused`: what to say when nothing changed. */
  private change(next: (run: Run) => Run, refused?: string) {
    const now = this.run, run = next(now);
    if (run === now) return this.editor.tell(refused);
    this.saved = run;
    this.editor.rebase(run.ship);
  }
}
