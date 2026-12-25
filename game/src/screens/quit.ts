import { t } from "../text";
import { el } from "../ui";
import { titleDialog } from "./dialog";

/** What to say when the browser does not let the game close its page. Open it with showModal(). */
const farewell = () => titleDialog(t("See you soon"), el("p", {}, t("You can close this page.")));

/** Closes the game. Started by play.mjs, it closes its window; in a tab, only the browser decides. `root`: the screen that is open. */
export async function quit(root: HTMLElement) {
  const isClosing = await fetch("quit", { method: "POST" }).then((answer) => answer.ok, () => false);
  if (isClosing || !root.isConnected) return;
  close();
  const dialog = farewell();
  root.append(dialog);
  dialog.onclose = () => dialog.remove();
  dialog.showModal();
}
