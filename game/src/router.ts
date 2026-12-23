import { DEV_MODULES } from "./dev/modules";
import { devMenu } from "./screens/devMenu";
import { home } from "./screens/home";
import { el } from "./ui";

/** A screen fills `root`. It returns what must be cleaned when the player leaves it. `path` is the end of the address, for the screen itself. */
export type Screen = (root: HTMLElement, path: string) => void | Cleanup | Promise<void | Cleanup>;
export type Cleanup = () => void;

/** Addresses: `#/`, `#/dev`, `#/dev/<module>/<path>`. */
async function find(address: string): Promise<[Screen, string]> {
  const [area, id, ...path] = address.split("/");
  if (area !== "dev") return [home, ""];
  const module = DEV_MODULES.find((m) => m.id === id);
  return module?.load ? [await module.load(), path.join("/")] : [devMenu, ""];
}

export function startRouter(app: HTMLElement) {
  let visit = 0;
  let cleanup: void | Cleanup;

  async function open() {
    const current = ++visit;
    cleanup?.();
    cleanup = undefined;
    const root = el("div", { className: "screen" });
    app.replaceChildren(root);
    try {
      const [screen, path] = await find(decodeURIComponent(location.hash.replace(/^#\/?/, "")));
      if (current !== visit) return;
      const done = await screen(root, path);
      // The player may have left while the screen was loading.
      if (current === visit) cleanup = done;
      else done?.();
    } catch (error) {
      console.error(error);
      root.replaceChildren(el("div", { className: "panel message" },
        el("h2", {}, "This screen could not open"),
        el("p", {}, error instanceof Error ? error.message : String(error)),
        el("a", { className: "button", href: "#/" }, "Back to the title")));
    }
  }

  addEventListener("hashchange", open);
  void open();
}
