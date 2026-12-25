import { whyIdle } from "../../../sim/live";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { cardOf, machineOf, PAUSE } from "./flying";

export const time: Chapter = {
  id: "time", name: t("Time"), on: "flight", about: ["weapon_laser"],
  goal: t("Stop time, give orders, start it again: this is how you fight."),
  remember: t("Space stops time, whenever you want. Your orders still work."),
  steps: ({ live, clock }) => {
    const laser = machineOf(live, "weapon_laser"), isReady = () => !whyIdle(live, laser);
    return [
      {
        text: t("Look around: the mouse wheel zooms, and dragging moves the view. Try it!"),
        why: t("Lost? Home, or the button at the top right, centers your ship again."), show: () => ({ look: ".top .center" }),
      },
      {
        text: t("Time is stopped. Press Space to start it."), why: t("Or click the pause button, at the top, in the middle."),
        isDone: () => clock.speed > 0, show: () => PAUSE,
      },
      {
        text: t("Wait for the end of the cycle: the bar of the laser fills up."),
        why: t("Weapons work in cycles. A laser is ready every {seconds} s.", { seconds: laser.spec.reload! }),
        isDone: isReady, show: () => ({ look: cardOf("weapon_laser") }),
      },
      {
        text: t("The laser is ready. Press Space to stop time."), why: t("Do it in each battle, to look and to think. Nothing moves anymore."),
        isDone: () => !clock.speed, show: () => PAUSE,
      },
      {
        text: t("Time is stopped, but you can give orders: click Shoot."), why: t("The bar is then empty: a new cycle begins."),
        isDone: () => laser.state.acting > 0, show: () => isReady() ? { click: '[data-component="weapon_laser"] .now' } : PAUSE,
      },
      {
        text: t("Click ×2: time starts again, twice as fast."), why: t("Useful to wait for the end of a cycle."),
        isDone: () => clock.speed === 2, show: () => ({ click: ".fast" }),
      },
    ];
  },
};
