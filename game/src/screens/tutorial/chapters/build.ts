import { objectOf } from "../../../sim/objects";
import { hasTile, outOfReach } from "../../../sim/ship";
import { t } from "../../../text";
import type { Editor } from "../../shipyard/editor";
import { doorOf, placesOf } from "../plans";
import type { Chapter } from "./chapter";
import type { Signpost, Step } from "../lesson";

/** Tiles to lay, a component to place on them. */
function placing(editor: Editor, component: string, place: string): Pick<Step, "isDone" | "show"> {
  const { family } = [...editor.objects.values()].find((o) => o.component === component)!, tiles = placesOf("build", place);
  const isIt = ({ id }: { id: string }) => objectOf(editor.objects, id).component === component;
  return {
    isDone: () => !editor.held?.from && editor.ship.components.some(isIt),
    show: (): Signpost => editor.held && isIt(editor.held) ? { own: { tiles } }
      : { own: { tiles }, click: `[data-family="${family}"]:not([aria-pressed="true"]), .card[data-id^="${component}"]` },
  };
}

export const build: Chapter = {
  id: "build", name: t("Build"), on: "yard", parts: ["thruster_engine_v1_t1", "weapon_laser_v2_t1"],
  about: ["nerve_bridge", "thruster_engine", "weapon_laser"],
  goal: t("Lay tiles, and place machines on them: this is how your ship grows."),
  remember: t("To fly, a ship needs a bridge, a reactor, an engine and an oxygen generator."),
  steps: (editor) => {
    const floor = placesOf("build", "engine"), door = doorOf("build"), withTool = (tool: string) => editor.tool === tool ? undefined : `.tool.${tool}`;
    return [
      {
        text: t("Take the floor tool, then lay the two marked tiles."), why: t("Space is precious: every machine needs its own tiles."),
        isDone: () => floor.every((tile) => hasTile(editor.ship, tile)),
        show: () => ({ click: withTool("floor"), own: { tiles: floor.filter((tile) => !hasTile(editor.ship, tile)) } }),
      },
      {
        text: t("Drag the engine to the marked tiles."), why: t("Its nozzle sticks out in space, always toward the stern."),
        ...placing(editor, "thruster_engine", "engine"),
      },
      {
        text: t("In Weapons, take the laser, and drag it to the marked tiles."), why: t("Its tip must be in space. R turns it."),
        ...placing(editor, "weapon_laser", "laser"),
      },
      {
        text: t("The infirmary is out of reach: put a door in place of the marked wall."), why: t("The crew goes through doors, never through walls."),
        isDone: () => !editor.held?.from && !outOfReach(editor.ship, editor.objects).components.length,
        show: () => ({ click: withTool("door"), own: { edge: door } }),
      },
    ];
  },
};
