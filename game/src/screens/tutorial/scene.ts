import { isBeaten } from "../../sim/battle";
import { objectOf } from "../../sim/objects";
import { t } from "../../text";
import type { Catalog } from "../../view/objects";
import { openFlight } from "../flight/flight";
import type { Cleanup } from "../screen";
import { openShipyard } from "../shipyard/shipyard";
import { openBriefing } from "./briefing";
import type { Chapter } from "./chapters";
import { coach } from "./coach";
import type { Signpost, Step } from "./lesson";
import { launchLesson, shipOf, stopOf } from "./plans";

interface Options {
  catalog: Catalog;
  chapter: Chapter;
  again: () => void;
  skip: () => void;
  over: () => void;
}

/** A chapter in the real screens of the game, with its lesson over the ship. */
export async function openScene(root: HTMLElement, { catalog, chapter, again, skip, over }: Options): Promise<Cleanup> {
  const { objects } = catalog, { id, name: title } = chapter, exit = { label: t("Chapters"), href: "#/tutorial" };
  let lesson: ReturnType<typeof coach> | undefined, isEnded = () => false;
  const teach = (steps: Step[], point: (at: Signpost) => void, isStopped?: () => boolean) => {
    // The window of a battle that has ended closes the chapter itself, once the lesson is read.
    lesson = coach({ steps, isStopped, point, again, skip, over: () => { if (!isEnded()) over(); } });
    return lesson.root;
  };

  function open(): Promise<Cleanup> {
    if (chapter.on === "yard") return openShipyard(root, {
      catalog, ship: shipOf(id), parts: chapter.parts.map((part) => objectOf(objects, part)), title, exit,
      guide: (editor) => teach(chapter.steps(editor), (at) => editor.pointTo(at.own)),
    });
    if (chapter.on === "stop") return openShipyard(root, {
      catalog, ship: shipOf(id), trip: { run: stopOf(id, objects), depart: over }, title, exit,
      guide: (editor, depot) => teach(chapter.steps(depot!), (at) => editor.pointTo(at.own)),
    });
    const { live, battle } = launchLesson(id, objects);
    isEnded = () => !!battle?.end;
    return openFlight(root, {
      catalog, live, title, exit,
      fight: battle && {
        battle, finish: () => isBeaten(battle, 0) ? again() : over(), waits: () => !!lesson?.isReading(),
      },
      guide(helm) {
        // Nothing happens before the player has read what to do.
        helm.clock.speed = 0;
        return teach(chapter.steps(helm), (at) => { helm.hints = at; }, () => !helm.clock.speed);
      },
    });
  }

  // Shown at once with its briefing: without it, the lesson would flash before the window covers it.
  root.style.visibility = "hidden";
  const close = await open().finally(() => { root.style.visibility = ""; });
  // The player may have left in the meantime.
  if (lesson?.root.isConnected) openBriefing(chapter, lesson.root, lesson.start);
  return () => {
    lesson?.stop();
    close();
  };
}
