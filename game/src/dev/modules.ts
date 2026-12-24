import type { Screen } from "../screens/screen";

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
  { id: "assets", name: "Assets", about: "Every object, put together and animated as in the game.",
    load: async () => (await import("./assets/assets")).assets },
  { id: "ship", name: "Ship editor", about: "The shipyard of the game, with every part for free, for all your ships.",
    load: async () => (await import("./ship/ship")).ship },
  { id: "test", name: "Ship test", about: "One of your ships, alive: energy, actions, damage, fire and air.",
    load: async () => (await import("./shipTest/shipTest")).shipTest },
  { id: "battle", name: "Battle", about: "A draft of the game: one of your ships, from battle to battle.",
    load: async () => (await import("./battle/battle")).battle },
];
