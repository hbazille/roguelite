import { Application } from "pixi.js";
import { NIGHT } from "./colors";

/** A PixiJS drawing area that fills an element. */
export async function openCanvas(host: HTMLElement, background = NIGHT): Promise<Application> {
  const app = new Application();
  await app.init({ resizeTo: host, background, antialias: true, autoDensity: true, resolution: devicePixelRatio });
  host.append(app.canvas);
  return app;
}

export const closeCanvas = (app: Application) => app.destroy(true, { children: true });

/** Calls `draw` at each frame, with the seconds since the start, and since the last frame. */
export function eachFrame(app: Application, draw: (seconds: number, passed: number) => void) {
  let seconds = 0;
  app.ticker.add(({ deltaMS }) => draw(seconds += deltaMS / 1000, deltaMS / 1000));
}
