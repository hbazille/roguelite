import { t } from "../../text";
import { el } from "../../ui";
import { type Chapter, CHAPTERS } from "./chapters";

/** Before a chapter, a window in the middle of the screen: what the player will learn. Everything else waits. `start`: once it is read. */
export function openBriefing(chapter: Chapter, guide: HTMLElement, start: () => void) {
  const place = t("Chapter {count} of {all}", { count: CHAPTERS.indexOf(chapter) + 1, all: CHAPTERS.length });
  const go = el("button", { className: "trial", autofocus: true, onclick: () => root.close() }, t("Start"));
  const root = el("dialog", { className: "plate briefing" }, el("small", {}, place), el("h2", {}, chapter.name), el("p", {}, chapter.goal), go);
  root.setAttribute("aria-label", chapter.name);
  root.onclose = () => {
    root.remove();
    start();
  };
  guide.after(root);
  root.showModal();
}
