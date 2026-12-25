import { LANGUAGES, language, setLanguage, t } from "../text";
import { choice, el } from "../ui";
import { resetFleet } from "./fleet";
import { titleDialog } from "./dialog";
import "./options.css";

/** The options of the game, over the title. Open it with showModal(). */
export const optionsDialog = () => titleDialog(t("Options"), el("div", { className: "options" },
  el("section", {}, el("h3", {}, t("Language")), choice(LANGUAGES, language, setLanguage)),
  el("section", {}, el("h3", {}, t("Ships")), resetPart())));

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
