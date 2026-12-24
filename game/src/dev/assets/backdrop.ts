import type { GameObject } from "../../sim/objects";
import { CARD } from "../../view/colors";

/** Behind an object: shared ones can be as dark as the night. */
export const backdrop = (object: GameObject) => object.tiles ? CARD : "#8D8798";
