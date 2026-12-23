import { Application } from "pixi.js";

/** A PixiJS drawing area that fills an element. */
export async function openCanvas(host: HTMLElement): Promise<Application> {
  const app = new Application();
  await app.init({ resizeTo: host, background: "#1B1829", antialias: true, autoDensity: true, resolution: devicePixelRatio });
  host.append(app.canvas);
  return app;
}

export const closeCanvas = (app: Application) => app.destroy(true, { children: true });
