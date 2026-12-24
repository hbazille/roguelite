/** A screen fills `root`. It returns what must be cleaned when the player leaves it. `path` is the end of the address, for the screen itself. */
export type Screen = (root: HTMLElement, path: string) => void | Cleanup | Promise<void | Cleanup>;
export type Cleanup = () => void;

/** Screens that follow each other in the same place: each one closes the one before. */
export function openSeries(root: HTMLElement) {
  let shown: Cleanup | undefined, visit = 0;
  const close = () => {
    visit++;
    shown?.();
    shown = undefined;
  };
  return {
    close,
    async show(open: () => Promise<Cleanup>) {
      close();
      const current = visit;
      root.replaceChildren();
      const done = await open();
      // Another screen was asked in the meantime.
      if (current === visit) shown = done;
      else done();
    },
  };
}
