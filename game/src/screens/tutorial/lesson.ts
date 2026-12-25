import type { Hint } from "../../view/ship";

/** What shows the player where to act: buttons, by a CSS selector, and places on each ship. */
export interface Signpost { click?: string; own?: Hint; foe?: Hint }

/** One thing to do. */
export interface Step {
  /** What to do, in one sentence. */
  text: string;
  /** The rule behind it, in one more. */
  why?: string;
  /** What happens to the ship when the step starts. */
  begin?: () => void;
  /** The player has done it. Read all the time. */
  isDone: () => boolean;
  /** It follows what the player does. */
  show?: () => Signpost;
}

/** Seconds to read that a step is done, before the next one. */
export const REST = 1.2;

/** The steps of a chapter, one after the other. No display. */
export class Lesson {
  index = 0;
  /** The step is done, and the next one is about to come. */
  isDone = false;
  private rest = 0;

  constructor(readonly steps: readonly Step[]) {
    this.step?.begin?.();
  }

  /** The step to do now. Nothing once the lesson is over. */
  get step(): Step | undefined { return this.steps[this.index]; }

  /** To call again and again, with the seconds since the last call. */
  pass(seconds: number) {
    const { step } = this;
    if (!step) return;
    if (!this.isDone) {
      this.isDone = step.isDone();
      this.rest = REST;
    } else if ((this.rest -= seconds) <= 0) {
      this.index++;
      this.isDone = false;
      this.step?.begin?.();
    }
  }
}
