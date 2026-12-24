/** A screen fills `root`. It returns what must be cleaned when the player leaves it. `path` is the end of the address, for the screen itself. */
export type Screen = (root: HTMLElement, path: string) => void | Cleanup | Promise<void | Cleanup>;
export type Cleanup = () => void;
