import type { Helm } from "../../flight/helm";
import type { Editor } from "../../shipyard/editor";
import type { Depot } from "../../shipyard/trip";
import type { Step } from "../lesson";
import type { LessonId } from "../plans";

/** A chapter of the tutorial. Its ships are in data/tutorial.json, under the same id. */
export type Chapter = {
  id: LessonId;
  name: string;
  /** What it is about and what the player does there, said before it starts. */
  goal: string;
  /** What the player learned, one rule in each sentence, said once it is over. */
  learned: string[];
  /** The components it presents, by their signs. */
  about: string[];
} & (
  /** On a ship that lives, with an enemy when the data has one. */
  | { on: "flight"; steps: (helm: Helm) => Step[] }
  | { on: "yard"; parts: string[]; steps: (editor: Editor) => Step[] }
  /** At a stop of a run. It ends with the jump. */
  | { on: "stop"; steps: (depot: Depot) => Step[] }
);
