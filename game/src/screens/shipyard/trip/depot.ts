import {
  abandon, build, buy, leave, PRICES, type Run, stockAfter, takenIn, throwAway, whyNotBuild, whyNotBuy, whyNotLeave,
} from "../../../sim/run";
import type { PlacedComponent, Ship } from "../../../sim/ship";
import { Editor, type Tool } from "../editor";

/** The shipyard during a run: an editor that only builds with scrap and the components of the reserve. No display. */
export class Depot {
  readonly editor: Editor;
  /** Why the hold and the reserve do not allow a ship, or nothing. */
  readonly whyNotBuild = (ship: Ship) => whyNotBuild(this.saved, ship);

  /** `saved`: the run as it was at the last thing that cannot be undone. The changes of the editor come on top. */
  constructor(private saved: Run, changed: () => void) {
    this.editor = new Editor(saved.objects, saved.ship, changed, this.whyNotBuild);
  }

  /** The run as it is now, with the ship being built. */
  get run(): Run { return build(this.saved, this.editor.whole); }
  /** The ship as the last battle left it, or as it was when something was last bought or thrown away. */
  get before() { return this.saved.ship; }
  /** What the ship keeps. Below zero, something is missing. */
  get hold() { return stockAfter(this.saved, this.editor.whole).hold; }
  /** The components that are not on the ship. */
  get reserve() { return stockAfter(this.saved, this.editor.whole).reserve; }

  /** Slots taken in a storage of the ship. */
  takenIn = (storage: PlacedComponent) => takenIn(this.editor.whole, this.editor.objects, this.hold, storage);

  /** Scrap for the next tile, wall or door of this tier. Nothing for the other tools. */
  priceOf = (tool: Tool, tier: number): number | undefined =>
    tool === "floor" ? PRICES.tile : tool === "wall" || tool === "door" ? PRICES[tool] * tier : undefined;

  throw = (id: string, count: number) => this.change((run) => throwAway(run, id, count));
  /** Leaves one component of the reserve behind. */
  abandon = (id: string) => this.change((run) => abandon(run, id));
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
