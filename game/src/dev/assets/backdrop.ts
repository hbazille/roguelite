import type { GameObject } from "../../sim/objects";

/** Behind an object: shared ones can be as dark as the night. */
export const backdrop = (object: GameObject) => object.tiles ? "#322D49" : "#8D8798";
