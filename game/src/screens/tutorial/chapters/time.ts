import { whyIdle } from "../../../sim/live";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { cardOf, machineOf, PAUSE } from "./flying";

export const time: Chapter = {
  id: "time", name: t("Time"), on: "flight", about: ["weapon_laser"],
  goal: t("You can stop time at any moment to give your orders. This chapter shows how to stop it, start it again and speed it up."),
  learned: [
    t("The mouse wheel zooms, and dragging with the mouse moves the view."),
    t("The space bar stops time, then starts it again."),
    t("You can give orders while time is stopped."),
    t("A weapon can shoot when its bar is full."),
    t("×2 makes time pass twice as fast."),
  ],
  steps: ({ live, clock }) => {
    const laser = machineOf(live, "weapon_laser"), isReady = () => !whyIdle(live, laser);
    return [
      {
        text: t("Zoom with the mouse wheel, and drag with the mouse to move the view."),
        why: t("The button at the top right, or the Home key, puts your ship back in the middle."), show: () => ({ look: ".top .center" }),
      },
      {
        text: t("Time is stopped. Press the space bar to start it."), why: t("The pause button, at the top right, does the same."),
        isDone: () => clock.speed > 0, show: () => PAUSE,
      },
      {
        text: t("Wait until the laser is ready: its bar must be full."),
        why: t("A weapon recharges after each shot. This laser needs {seconds} s.", { seconds: laser.spec.reload! }),
        isDone: isReady, show: () => ({ look: cardOf("weapon_laser") }),
      },
      {
        text: t("The laser is ready. Press the space bar to stop time."),
        why: t("While time is stopped, nothing moves: you can look at the ships and decide what to do."),
        isDone: () => !clock.speed, show: () => PAUSE,
      },
      {
        text: t("Time is stopped, but you can give orders: click Shoot."), why: t("The laser then recharges: its bar starts again from zero."),
        isDone: () => laser.state.acting > 0, show: () => isReady() ? { click: '[data-component="weapon_laser"] .now' } : PAUSE,
      },
      {
        text: t("Click ×2 to start time again, twice as fast."), why: t("This is useful when you wait for a weapon or a repair."),
        isDone: () => clock.speed === 2, show: () => ({ click: ".fast" }),
      },
    ];
  },
};
