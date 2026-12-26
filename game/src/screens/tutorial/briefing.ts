import { t } from "../../text";
import { el } from "../../ui";
import { type Chapter, CHAPTERS } from "./chapters";
import { addressOf } from "./pages";

/** A window in the middle of the screen, over a chapter: everything else waits. */
function open(chapter: Chapter, guide: HTMLElement, className: string, ...content: HTMLElement[]): HTMLDialogElement {
  const place = t("Chapter {count} of {all}", { count: CHAPTERS.indexOf(chapter) + 1, all: CHAPTERS.length });
  const root = el("dialog", { className: `plate briefing ${className}` }, el("small", {}, place), ...content);
  root.setAttribute("aria-label", chapter.name);
  guide.after(root);
  root.showModal();
  return root;
}

/** Before a chapter: what it is about. `start`: once it is read. */
export function openBriefing(chapter: Chapter, guide: HTMLElement, start: () => void) {
  const go = el("button", { className: "trial", autofocus: true, onclick: () => root.close() }, t("Start"));
  const root = open(chapter, guide, "", el("h2", {}, chapter.name), el("p", {}, chapter.goal), go);
  root.onclose = () => {
    root.remove();
    start();
  };
}

/** After a chapter: what the player learned, then the next one. Escape goes back to the list. */
export function openSummary(chapter: Chapter, guide: HTMLElement, again: () => void) {
  const next = CHAPTERS[CHAPTERS.indexOf(chapter) + 1], list = { className: "plain", href: "#/tutorial" };
  const go = el("a", { className: "trial", href: next ? addressOf(next) : "#/", autofocus: true },
    next ? t("Next: {name}", { name: next.name }) : t("Back to the title"));
  const root = open(chapter, guide, "summary", el("h2", {}, t("{name}: done", { name: chapter.name }), el("i", {}, "✓")),
    el("h3", {}, t("What you learned")), el("ul", {}, ...chapter.learned.map((rule) => el("li", {}, rule))),
    el("div", { className: "ways" }, go, el("button", { className: "plain", onclick: again }, t("Play again")), el("a", list, t("Chapters"))));
  root.onclose = () => { location.hash = list.href; };
}
