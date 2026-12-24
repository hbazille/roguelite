import { STEP } from "./step";

/** Turns the time of the screen into steps of the simulation. */
export class Clock {
  /** 0 is a pause. */
  speed = 1;
  /** Time of the simulation, smooth between two steps. */
  seconds = 0;
  private late = 0;

  constructor(private readonly run: () => void) {}

  /** To call at each frame. A long freeze is not caught up. */
  pass(seconds: number) {
    const passed = Math.min(seconds, .25) * this.speed;
    this.seconds += passed;
    for (this.late += passed; this.late >= STEP; this.late -= STEP) this.run();
  }
}
