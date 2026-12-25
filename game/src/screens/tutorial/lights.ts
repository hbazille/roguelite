import { el } from "../../ui";
import { icon } from "../controls/icons";
import type { Signpost } from "./lesson";

/** Half of an arrow, and the most room it needs beside a button, in pixels. */
const HALF = 24, ROOM = 64;
/** The panels on the left are this wide: there, an arrow stands on the right of what it shows. */
const LEFT = 330;

/** Marks a set of elements with an attribute, and no other. */
function mark(name: string, wanted: Set<Element>) {
  for (const old of document.querySelectorAll(`[${name}]`)) if (!wanted.has(old)) old.removeAttribute(name);
  for (const element of wanted) element.setAttribute(name, "");
}

const find = (selector?: string) => new Set(selector ? document.querySelectorAll<HTMLElement>(selector) : []);

/** Where an arrow stands around what it shows, without going out of the screen: the side, then its middle. */
function placeOf({ left, right, top, bottom, width, height }: DOMRect): [side: string, x: number, y: number] {
  if (bottom + ROOM > innerHeight || top > innerHeight * .6 && right > LEFT) return ["above", left + width / 2, top - HALF - 10];
  if (right < LEFT) return ["right", right + HALF + 10, top + height / 2];
  return top < ROOM * 2 ? ["below", left + width / 2, bottom + HALF + 10] : ["above", left + width / 2, top - HALF - 10];
}

/** Among the buttons, what the lesson talks about: what to click beats, with an arrow against it; what to read only has a frame. */
export function lights() {
  const arrows = new Map<HTMLElement, HTMLElement>();
  function drop(target: HTMLElement) {
    arrows.get(target)?.remove();
    arrows.delete(target);
  }
  return {
    /** The panels draw some buttons again: to call all the time. */
    show({ click, look }: Signpost) {
      const wanted = find(click);
      mark("data-lit", wanted);
      mark("data-seen", find(look));
      for (const target of [...arrows.keys()]) if (!wanted.has(target) || !target.offsetWidth) drop(target);
      for (const target of wanted) if (target.offsetWidth) {
        const arrow = arrows.get(target) ?? el("div", { className: "lure" }, icon("arrow")), [side, x, y] = placeOf(target.getBoundingClientRect());
        arrow.dataset.side = side;
        Object.assign(arrow.style, { left: `${x - HALF}px`, top: `${y - HALF}px` });
        if (arrows.has(target)) continue;
        arrows.set(target, arrow);
        // A window that is open covers all the rest: the arrow goes with it.
        (target.closest("dialog") ?? document.body).append(arrow);
      }
    },
    clear() { for (const target of [...arrows.keys()]) drop(target); },
  };
}
