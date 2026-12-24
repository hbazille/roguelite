import type { Screen } from "../screens/screen";
import { el } from "../ui";
import { DEV_MODULES } from "./modules";

export const devMenu: Screen = (root) => {
  root.append(el("main", { className: "devmenu" },
    el("a", { className: "back", href: "#/" }, "← Title"),
    el("h1", {}, "Development"),
    el("p", {}, "Each module shows one part of the game on its own."),
    el("nav", {}, ...DEV_MODULES.map((m) => m.load
      ? el("a", { className: "button", href: `#/dev/${m.id}` }, m.name, el("small", {}, m.about))
      : el("button", { className: "button", disabled: true }, m.name, el("small", {}, `${m.about} Not ready yet.`))))));
};
