import { t } from "../text";
import { el } from "../ui";
import "./dialog.css";

/** A window over the title, with its name and a button to close it. Open it with showModal(). */
export function titleDialog(name: string, ...content: HTMLElement[]): HTMLDialogElement {
  const root = el("dialog", { className: "panel over-title" });
  root.setAttribute("aria-label", name);
  root.append(el("h2", {}, name), ...content, el("button", { className: "button", onclick: () => root.close() }, t("Close")));
  // A click beside it closes it, as Escape does.
  root.onclick = (e) => { if (e.target === root) root.close(); };
  return root;
}
