import type { GameObject } from "../../sim/objects";
import { loadImages } from "../../view/objects";

/**
 * Draws a part of a screen only when what it shows has changed, once the images of its objects are loaded.
 * `key`: says what is shown. When something else is asked in the meantime, only the last one is drawn.
 */
export function painter(root: HTMLElement) {
  let drawn: string | undefined;
  return async (key: string, objects: GameObject[], draw: () => void) => {
    if (drawn === key) return;
    drawn = key;
    if (objects.length) await loadImages(objects);
    if (drawn === key && root.isConnected) draw();
  };
}
