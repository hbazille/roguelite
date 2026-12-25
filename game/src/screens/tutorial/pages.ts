import { t, translate } from "../../text";
import { el } from "../../ui";
import type { Catalog } from "../../view/objects";
import { sign } from "../controls/signs";
import { type Chapter, CHAPTERS } from "./chapters";
import { finished } from "./progress";

export const addressOf = ({ id }: Chapter) => `#/tutorial/${id}`;

/** Every chapter, to play in any order. The first one that is not finished stands out. */
export function chapterList({ objects }: Catalog): HTMLElement {
  const done = finished(), next = CHAPTERS.find((c) => !done.includes(c.id));
  const nameOf = (id: string) => [...objects.values()].find((o) => o.component === id)?.name ?? translate(id[0]!.toUpperCase() + id.slice(1));
  const card = (chapter: Chapter, i: number) => {
    const isDone = done.includes(chapter.id), signs = chapter.about.map((id) => el("span", { title: nameOf(id) }, sign(id)));
    const link = el("a", { className: `button chapter ${chapter === next ? "next" : ""}`, href: addressOf(chapter) },
      el("b", {}, String(i + 1)), el("span", {}, chapter.name), el("i", { title: isDone ? t("Done") : "" }, isDone ? "✓" : ""), el("div", {}, ...signs));
    return el("li", {}, link);
  };
  return el("main", { className: "chapters" }, el("a", { className: "back", href: "#/" }, `← ${t("Title")}`), el("h1", {}, t("Tutorial")),
    el("p", {}, t("A few minutes, chapter by chapter, in any order.")),
    el("ol", {}, ...CHAPTERS.map(card)));
}

/** Once a chapter is over: the rule to remember, then the next one. */
export function chapterEnd(chapter: Chapter, again: () => void): HTMLElement {
  const index = CHAPTERS.indexOf(chapter), next = CHAPTERS[index + 1];
  const go = next ? el("a", { className: "button next", href: addressOf(next) }, t("Next: {name}", { name: next.name }))
    : el("a", { className: "button next", href: "#/" }, t("Back to the title"));
  const place = t("Chapter {count} of {all}", { count: index + 1, all: CHAPTERS.length });
  const others = el("div", {}, el("button", { className: "button", onclick: again }, t("Play again")),
    el("a", { className: "button", href: "#/tutorial" }, t("Chapters")));
  const root = el("main", { className: "panel message chapter-end" },
    el("small", {}, place), el("h1", {}, `${chapter.name} ✓`), el("p", {}, chapter.remember), go, others);
  // Enter goes on.
  requestAnimationFrame(() => go.focus());
  return root;
}
