import type { Cleanup } from "../screens/screen";
import type { Cargo } from "../sim/live";

/** A bit of everything. What does not fit in the storages stays behind. */
export const CARGO: Cargo = { money: 50, scrap: 15, drone: 1, rocket: 20 };

/** Opens a screen that can start again: it closes, then opens as if it was new. Returns its cleanup. */
export async function replay(root: HTMLElement, open: (restart: () => void) => Promise<Cleanup>): Promise<Cleanup> {
  let close: Cleanup | undefined, visit = 0;
  async function start() {
    const current = ++visit;
    close?.();
    close = undefined;
    root.replaceChildren();
    const done = await open(() => void start());
    if (current === visit) close = done;
    else done();
  }
  await start();
  return () => {
    visit++;
    close?.();
  };
}
