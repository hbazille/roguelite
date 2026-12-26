import { t } from "../../text";
import { el } from "../../ui";
import { icon } from "../controls/icons";
import { Lesson, type Signpost, type Step } from "./lesson";
import { lights } from "./lights";

interface Options {
  steps: Step[];
  /** The player stopped time. Never, in the shipyard. */
  isStopped?: () => boolean;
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
/** The button of a step where there is only something to read. */
const UNDERSTOOD = ".guide .understood";

/** Over the ship: what to do now, and the rule behind it. It checks the player all the time, and makes what to click beat. */
export function coach({ steps, isStopped = () => false, point, again, skip, over }: Options) {
  const lesson = new Lesson(steps), light = lights(), text = el("p"), why = el("small"), dots = steps.map(() => el("i"));
  const place = el("b"), stopped = el("span", {}, icon("pause"), t("Time is stopped: press the space bar to start it"));
  const restart = el("button", { className: "round", title: t("Start again"), onclick: again }, icon("undo"));
  const understood = el("button", { className: "trial understood", onclick: () => { lesson.understood(); show(); } }, t("Understood"));
  restart.setAttribute("aria-label", t("Start again"));
  const root = el("section", { className: "plate guide" }, el("div", { className: "says" }, el("header", {}, place, stopped), text, why),
    el("div", { className: "steps" }, ...dots),
    el("div", { className: "acts" }, understood, restart, el("button", { className: "plain", title: t("Go to the next chapter"), onclick: skip }, t("Skip"))));
  root.setAttribute("aria-label", t("Tutorial"));
  text.setAttribute("aria-live", "polite");
  let timer: ReturnType<typeof setInterval> | undefined, shown = "";

  function show() {
    const { step, index, isDone } = lesson, asked = step && !isDone ? step.show?.() ?? {} : {}, isHeld = isStopped();
    // Nothing else to do than to let time pass.
    const isWaiting = isHeld && step?.isDone && !isDone && !asked.click && !asked.own && !asked.foe && !asked.tell;
    const at: Signpost = isWaiting ? { ...asked, click: ".pause" } : step && !step.isDone ? { ...asked, click: UNDERSTOOD } : asked;
    const now = JSON.stringify([index, isDone, at]);
    light.show(at);
    stopped.hidden = !isHeld;
    if (now === shown) return;
    shown = now;
    point(at);
    root.classList.toggle("done", isDone);
    dots.forEach((dot, i) => { dot.className = i < index || i === index && isDone ? "on" : i === index ? "now" : ""; });
    if (!step) return;
    [text.textContent, why.textContent] = [step.text, at.tell ?? step.why ?? ""];
    why.classList.toggle("tell", !!at.tell);
    place.textContent = t("Step {count} of {all}", { count: index + 1, all: steps.length });
    understood.hidden = !!step.isDone;
  }

  return {
    root,
    /** There is something to read now: a step that is done, or a rule. */
    isReading: () => !!lesson.step && (lesson.isDone || (lesson.step.isDone?.() ?? true)),
    /** Once the player has read what the chapter is about. */
    start() {
      show();
      timer = setInterval(() => {
        lesson.pass(PACE);
        show();
        if (!lesson.step) over();
      }, PACE * 1000);
    },
    stop() {
      clearInterval(timer);
      light.clear();
      point({});
    },
  };
}
