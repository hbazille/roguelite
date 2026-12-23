import type { Screen } from "../router";

interface DevModule {
  /** Its address: `#/dev/<id>`. */
  id: string;
  name: string;
  about: string;
  /** Loads its screen, only when it is opened. Without it, the module is announced but closed. */
  load?: () => Promise<Screen>;
}

/** The development menu. To add a module: a folder next to this file, and an entry here. */
export const DEV_MODULES: DevModule[] = [
  { id: "assets", name: "Assets", about: "Every object, put together and animated as in the game.", load: async () => (await import("./assets/assets")).assets },
  { id: "ship", name: "Ship editor", about: "Build a ship tile by tile." },
];
