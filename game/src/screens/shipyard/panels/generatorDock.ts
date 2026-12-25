import { t } from "../../../text";
import { el, press } from "../../../ui";
import { icon } from "../../controls/icons";

/** Bottom right corner: the button that makes whole ships, and its panel above. */
export function generatorDock(content: HTMLElement) {
  const panel = el("aside", { className: "plate generator", hidden: true }, content);
  const button = el("button", { onclick: () => show(!!panel.hidden) }, icon("dice"), t("Generate a ship"));
  const show = (open: boolean) => {
    panel.hidden = !open;
    press(button, open);
  };
  show(false);
  return { root: el("div", { className: "maker" }, panel, el("div", { className: "plate" }, button)), close: () => show(false) };
}
