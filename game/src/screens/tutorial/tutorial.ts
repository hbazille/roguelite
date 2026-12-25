import { loadCatalog } from "../../view/objects";
import { openSeries, type Screen } from "../screen";
import { type Chapter, CHAPTERS } from "./chapters";
import { addressOf, chapterEnd, chapterList } from "./pages";
import { finish } from "./progress";
import { openScene } from "./scene";
// Last: it completes the styles of the screens where the lessons take place.
import "./tutorial.css";

/** The tutorial: the list of its chapters, or the one of the address. */
export const tutorial: Screen = async (root, path) => {
  const catalog = await loadCatalog(), chapter = CHAPTERS.find((c) => c.id === path);
  if (!chapter) return root.replaceChildren(chapterList(catalog));
  const series = openSeries(root);
  const play = () => series.show(() => openScene(root, { catalog, chapter, again: () => void play(), skip: () => goAfter(chapter), over }));
  const over = () => {
    finish(chapter.id);
    void series.show(async () => {
      root.append(chapterEnd(chapter, () => void play()));
      return () => {};
    });
  };
  await play();
  return series.close;
};

/** The next chapter, or the list after the last one. */
function goAfter(chapter: Chapter) {
  const next = CHAPTERS[CHAPTERS.indexOf(chapter) + 1];
  location.hash = next ? addressOf(next) : "#/tutorial";
}
