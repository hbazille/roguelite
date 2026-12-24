import { Application } from "pixi.js";
import { NIGHT } from "./colors";

/** A PixiJS drawing area that fills an element. */
export async function openCanvas(host: HTMLElement): Promise<Application> {
  const app = new Application();
  await app.init({ resizeTo: host, background: NIGHT, antialias: true, autoDensity: true, resolution: devicePixelRatio });
  host.append(app.canvas);
  return app;
}

export const closeCanvas = (app: Application) => app.destroy(true, { children: true });

/** Calls `draw` at each frame, with the seconds since the start. */
export function eachFrame(app: Application, draw: (seconds: number) => void) {
  let seconds = 0;
  app.ticker.add(({ deltaMS }) => draw(seconds += deltaMS / 1000));
}
