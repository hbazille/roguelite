import { objectOf } from "../../../sim/objects";
import { hasTile, outOfReach } from "../../../sim/ship";
import { t } from "../../../text";
import type { Editor } from "../../shipyard/editor";
import { doorOf, placesOf } from "../plans";
import type { Chapter } from "./chapter";
import type { Signpost, Step } from "../lesson";

/** How far the launcher is turned: its tip then points to the right. */
const TURNED = 90;
/** A tab that can be opened. */
const OTHER = ':not([hidden], [aria-pressed="true"])';

/** Marked tiles, and a component to place on them. `turned`: once it is turned. */
function placing(editor: Editor, component: string, place: string, turned = false): Pick<Step, "isDone" | "show"> {
  const { family } = [...editor.objects.values()].find((o) => o.component === component)!, tiles = placesOf("build", place);
  const isIt = ({ id }: { id: string }) => objectOf(editor.objects, id).component === component;
  const mustTurn = () => [editor.held, editor.chosen].some((c) => turned && c && isIt(c) && c.rotation !== TURNED);
  return {
    isDone: () => !editor.held?.from && editor.ship.components.some((c) => isIt(c) && (!turned || c.rotation !== 0)),
    show: (): Signpost => mustTurn() ? { click: ".tool.turn" } : editor.held && isIt(editor.held) ? { own: { tiles } }
      : { own: { tiles }, click: `[data-family="${family}"]${OTHER}, [data-kind="${component}"]${OTHER}, .card[data-id^="${component}"]` },
  };
}

export const build: Chapter = {
  id: "build", name: t("Build"), on: "yard", parts: ["thruster_engine_v1_t1", "weapon_laser_v2_t1", "weapon_rocket_v2_t1"],
  about: ["nerve_bridge", "thruster_engine", "weapon_laser"],
  goal: t("A ship is made of floor tiles, and its machines are placed on them. In this chapter, you finish a ship: floor, engine, weapons and a door."),
  learned: [
    t("Machines are placed on floor tiles. Two machines cannot share a tile."),
    t("The nozzle of an engine and the tip of a weapon must stick out into space."),
    t("R turns a machine. Only engines cannot turn."),
    t("The crew needs doors to go through walls."),
    t("To fly, a ship needs a bridge, a reactor, an engine and an oxygen generator."),
  ],
  steps: (editor) => {
    const floor = placesOf("build", "engine"), door = doorOf("build"), withTool = (tool: string) => editor.tool === tool ? undefined : `.tool.${tool}`;
    return [
      {
        text: t("Click the Floor tool, then click the two marked places to add floor."), why: t("Machines can only be placed on floor."),
        isDone: () => floor.every((tile) => hasTile(editor.ship, tile)),
        show: () => ({ click: withTool("floor"), own: { tiles: floor.filter((tile) => !hasTile(editor.ship, tile)) } }),
      },
      {
        text: t("Drag the engine from the list to the marked tiles."),
        why: t("Its nozzle must stick out into space, at the back of the ship."),
        ...placing(editor, "thruster_engine", "engine"),
      },
      {
        text: t("Open the Weapons tab, then drag the laser to the marked tiles."),
        why: t("The tip of a weapon must stick out into space: the shots leave from there."),
        ...placing(editor, "weapon_laser", "laser"),
      },
      {
        text: t("Click the missile launcher, press R to turn it to the right, then place it on the marked tiles."),
        why: t("R, or the Turn button, turns a machine by a quarter turn. Only engines cannot turn."),
        ...placing(editor, "weapon_rocket", "launcher", true),
      },
      {
        text: t("Nobody can enter the infirmary: take the Door tool, then click the marked wall to replace it."),
        why: t("The crew goes through doors, not through walls. A door opens when someone passes, then closes."),
        isDone: () => !editor.held?.from && !outOfReach(editor.ship, editor.objects).components.length,
        show: () => ({ click: withTool("door"), own: { edge: door } }),
      },
    ];
  },
};
