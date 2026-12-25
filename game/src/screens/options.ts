import { LANGUAGES, language, setLanguage, t } from "../text";
import { choice, el } from "../ui";
import { resetFleet } from "./fleet";
import "./options.css";

/** The options of the game, over the title. Open it with showModal(). */
export function optionsDialog(): HTMLDialogElement {
  const root = el("dialog", { className: "panel options" });
  const languages = choice(LANGUAGES, language, setLanguage);
  root.setAttribute("aria-label", t("Options"));
  root.append(
    el("h2", {}, t("Options")),
    el("section", {}, el("h3", {}, t("Language")), languages),
    el("section", {}, el("h3", {}, t("Ships")), resetPart()),
    el("button", { className: "button", onclick: () => root.close() }, t("Close")));
  // A click beside it closes it, as Escape does.
  root.onclick = (e) => { if (e.target === root) root.close(); };
  return root;
}

/** Deletes the ships of the player, once they said yes. */
function resetPart(): HTMLElement {
  const root = el("div", { className: "reset" });
  const show = (text: string, ...buttons: HTMLElement[]) => root.replaceChildren(el("p", {}, text), ...buttons);
  const button = (text: string, onclick: () => void, className = "") => el("button", { className: `button ${className}`, onclick }, text);
  const about = t("Deletes all your ships, and puts the starter ship back.");

  const start = () => show(about, button(t("Reset the ships"), ask));
  const ask = () => show(about, el("div", { className: "answers" }, button(t("Delete"), run, "danger"), button(t("Cancel"), start)));
  function run() {
    resetFleet();
    show(t("Done: only the starter ship is left."));
  }
  start();
  return root;
}
