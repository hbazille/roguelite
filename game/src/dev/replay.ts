import { type Cleanup, openSeries } from "../screens/screen";
import type { Cargo } from "../sim/live";

/** A bit of everything. What does not fit in the storages stays behind. */
export const CARGO: Cargo = { money: 50, scrap: 15, drone: 4, rocket: 20 };

/** Opens a screen that can start again: it closes, then opens as if it was new. Returns its cleanup. */
export async function replay(root: HTMLElement, open: (restart: () => void) => Promise<Cleanup>): Promise<Cleanup> {
  const series = openSeries(root), start = () => series.show(() => open(() => void start()));
  await start();
  return series.close;
}
