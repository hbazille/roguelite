import { t } from "../../text";
import { el } from "../../ui";
import { type Chapter, CHAPTERS } from "./chapters";

/**
 * Before a chapter, a window at the very place of the instructions: what the player will learn, and that these must be followed.
 * Everything else waits. `start`: once it is read.
 */
export function openBriefing(chapter: Chapter, guide: HTMLElement, start: () => void) {
  const place = t("Chapter {count} of {all}", { count: CHAPTERS.indexOf(chapter) + 1, all: CHAPTERS.length });
  const go = el("button", { className: "trial", autofocus: true, onclick: () => root.close() }, t("Start"));
  const root = el("dialog", { className: "plate briefing" }, el("small", {}, place), el("h2", {}, chapter.name), el("p", {}, chapter.goal),
    el("ul", {}, el("li", {}, t("Your instructions are always here. Do what they say: the next step then comes.")),
      el("li", {}, t("What to click has a pink arrow, and beats.")),
      ...(chapter.on === "flight" ? [el("li", {}, t("Time is stopped at the start: take the time to read."))] : [])), go);
  root.setAttribute("aria-label", t("Instructions"));
  const { left, top, width } = guide.getBoundingClientRect();
  Object.assign(root.style, { left: `${left}px`, top: `${top}px`, width: `${width}px` });
  root.onclose = () => {
    root.remove();
    start();
  };
  guide.after(root);
  root.showModal();
}
