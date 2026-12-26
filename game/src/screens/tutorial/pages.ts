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
    el("p", {}, t("Each chapter takes a few minutes. You can play them in any order.")),
    el("ol", {}, ...CHAPTERS.map(card)));
}
