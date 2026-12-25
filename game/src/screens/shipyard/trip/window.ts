import { t } from "../../../text";
import { el } from "../../../ui";

/** A window in the middle of the screen, over everything: a title, then `body`. Escape, the cross or a click beside it closes it. */
export function dialogWindow(className: string, title: string, ...head: HTMLElement[]) {
  const root = el("dialog", { className: `plate window ${className}` });
  const close = el("button", { className: "round", title: t("Close"), onclick: () => root.close() }, "×");
  const body = el("div", { className: "body" }, el("header", {}, el("h2", {}, title), ...head, close));
  close.setAttribute("aria-label", t("Close"));
  root.setAttribute("aria-label", title);
  root.append(body);
  root.onclick = (e) => { if (e.target === root) root.close(); };
  return { root, body, open: () => root.showModal() };
}
