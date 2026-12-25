import { idOf, objectOf, type Objects, stateIn } from "../../sim/objects";
import type { Shot } from "../../sim/ship";
import { ObjectView, texture } from "../objects";

/** How far behind its nose a long shot is held, in pixels: it is the nose that hits, not the flame. */
const NOSE = 64;

/** Something that flies, with its flame: it goes up when it is not turned. Its images must be loaded. */
export class ShotView extends ObjectView {
  constructor(objects: Objects, { look }: Shot, tier: number) {
    const object = objectOf(objects, idOf(`shot_${look}`, tier)), { width, height } = texture(object.image);
    super(object);
    this.pivot.set(width / 2, Math.min(height / 2, NOSE));
  }

  /** `seconds`: the time of the ship. */
  fly(seconds: number) { this.update(stateIn("running", 0), seconds); }
}
