import { devMenu } from "./dev/menu";
import { DEV_MODULES } from "./dev/modules";
import { home } from "./screens/home";
import type { Cleanup, Screen } from "./screens/screen";
import { t } from "./text";
import { el } from "./ui";

/**
 * Addresses: `#/`, `#/arcade/<difficulty>`, `#/arcade/resume`, `#/tutorial`, `#/tutorial/<chapter>`, `#/rules`, `#/rules/<page>`,
 * `#/dev`, `#/dev/<module>/<path>`.
 */
async function find(address: string): Promise<[Screen, string]> {
  const [area, id, ...path] = address.split("/");
  if (area === "arcade") return [(await import("./screens/run/arcade")).arcade, id ?? ""];
  if (area === "tutorial") return [(await import("./screens/tutorial")).tutorial, id ?? ""];
  if (area === "rules") return [(await import("./screens/wiki")).wiki, id ?? ""];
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
        el("h2", {}, t("This screen could not open")),
        el("p", {}, error instanceof Error ? error.message : String(error)),
        el("a", { className: "button", href: "#/" }, t("Back to the title"))));
    }
  }

  addEventListener("hashchange", open);
  void open();
}
