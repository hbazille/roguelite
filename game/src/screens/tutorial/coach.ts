import { t } from "../../text";
import { el } from "../../ui";
import { icon } from "../controls/icons";
import { Lesson, type Signpost, type Step } from "./lesson";

interface Options {
  steps: Step[];
  /** Shows the places on the ships. */
  point: (at: Signpost) => void;
  /** Starts the chapter again, or leaves it for the next one. */
  again: () => void;
  skip: () => void;
  /** Once the last step is done. */
  over: () => void;
}

/** Seconds between two looks at what the player does. */
const PACE = .1;

/** Over the ship: what to do now, and the rule behind it. It checks the player all the time, and makes what to click beat. */
export function coach({ steps, point, again, skip, over }: Options) {
  const lesson = new Lesson(steps), text = el("p"), why = el("small"), dots = steps.map(() => el("i"));
  const restart = el("button", { className: "round", title: t("Start again"), onclick: again }, icon("undo"));
  restart.setAttribute("aria-label", t("Start again"));
  const root = el("section", { className: "plate guide" }, el("div", { className: "says" }, text, why), el("div", { className: "steps" }, ...dots),
    restart, el("button", { className: "plain", title: t("Go to the next chapter"), onclick: skip }, t("Skip")));
  root.setAttribute("aria-label", t("Tutorial"));
  text.setAttribute("aria-live", "polite");
  let timer: ReturnType<typeof setInterval> | undefined, shown = "";

  /** Marks the buttons to click. The panels draw some of them again: this is done at each look. */
  function light(selector?: string) {
    const wanted = new Set(selector ? document.querySelectorAll(selector) : []);
    for (const old of document.querySelectorAll("[data-lit]")) if (!wanted.has(old)) old.removeAttribute("data-lit");
    for (const button of wanted) button.setAttribute("data-lit", "");
  }

  function show() {
    const { step, index, isDone } = lesson, at = step && !isDone ? step.show?.() ?? {} : {}, now = JSON.stringify([index, isDone, at]);
    light(at.click);
    if (now === shown) return;
    shown = now;
    point(at);
    root.classList.toggle("done", isDone);
    dots.forEach((dot, i) => { dot.className = i < index || i === index && isDone ? "on" : i === index ? "now" : ""; });
    if (step) [text.textContent, why.textContent] = [step.text, step.why ?? ""];
  }

  return {
    root,
    /** Once the screen is there. */
    start() {
      show();
      timer = setInterval(() => {
        lesson.pass(PACE);
        show();
        if (!lesson.step) over();
      }, PACE * 1000);
    },
    stop: () => clearInterval(timer),
  };
}
