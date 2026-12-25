import { t } from "../../../text";
import { el } from "../../../ui";
import type { Helm } from "../helm";

/** Bottom right: what happened, the last thing first. */
export function logPanel(helm: Helm) {
  const root = el("ol", { className: "log" });
  let told = helm.log;
  root.setAttribute("aria-label", t("Log"));
  return {
    root,
    update() {
      if (told === helm.log) return;
      told = helm.log;
      root.replaceChildren(...told.map((text) => el("li", {}, text)));
    },
  };
}
