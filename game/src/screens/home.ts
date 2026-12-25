import type { Application } from "pixi.js";
import testShip from "../data/testShip.json";
import { isStorage, stateIn } from "../sim/objects";
import type { Ship } from "../sim/ship";
import { t } from "../text";
import { el } from "../ui";
import { closeCanvas, eachFrame, openCanvas } from "../view/canvas";
import { loadCatalog } from "../view/objects";
import { openShip } from "../view/ship";
import { drawSky } from "../view/sky";
import { optionsDialog } from "./options";
import { playDialogs } from "./play";
import { quit } from "./quit";
import type { Screen } from "./screen";

export const home: Screen = async (root) => {
  const sky = el("div", { className: "sky" }), options = optionsDialog(), { modes, levels } = playDialogs();
  root.append(sky, el("main", { className: "home" },
    el("div", { className: "panel" },
      el("h1", {}, t("Last Hope")),
      el("p", {}, t("The stars are going out. Build your ship, tile by tile.")),
      el("nav", {},
        el("button", { className: "button next", onclick: () => modes.showModal() }, t("Play")),
        el("a", { className: "button", href: "#/tutorial" }, t("Tutorial")),
        el("a", { className: "button", href: "#/rules" }, t("Rules")),
        el("a", { className: "button", href: "#/dev" }, t("Development")),
        el("button", { className: "button", onclick: () => options.showModal() }, t("Options")),
        el("button", { className: "button", onclick: () => void quit(root) }, t("Quit")))),
    modes, levels, options));

  const app = await openCanvas(sky);
  app.stage.addChild(drawSky());
  // The menu works without the ship behind it.
  await showShip(app).catch(console.error);
  return () => closeCanvas(app);
};

/** The test ship, with every machine at work. It is cut by the right edge, to leave room for the menu. */
async function showShip(app: Application) {
  const { objects } = await loadCatalog();
  const ship = await openShip(testShip as Ship, objects);
  const { x, y, width, height } = ship.area;
  app.stage.addChild(ship);
  eachFrame(app, (seconds) => {
    ship.update((_, object) => stateIn("action", Math.ceil((object.levels ?? 0) * (isStorage(object) ? .7 : 1))), seconds);
    const { screen } = app, scale = screen.height * .96 / height;
    ship.scale.set(scale);
    ship.position.set(Math.max(screen.width * .2, screen.width * 1.19 - width * scale) - x * scale, screen.height * .02 - y * scale);
  });
}
