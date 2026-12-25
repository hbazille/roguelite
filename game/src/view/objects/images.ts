import { Assets, Rectangle, Texture } from "pixi.js";
import { byId, type CatalogFile, type GameObject, type Objects, type Part } from "../../sim/objects";
import { translate } from "../../text";

/** Address of a file of public/objects/. */
export const imageUrl = (file: string) => new URL(`${import.meta.env.BASE_URL}objects/${file}`, document.baseURI).href;

export interface Catalog {
  families: CatalogFile["families"];
  objects: Objects;
}

let catalog: Promise<Catalog> | undefined;

/** Every object of the game. Read once. */
export function loadCatalog(): Promise<Catalog> {
  return catalog ??= fetch(imageUrl("catalog.json")).then(async (answer) => {
    if (!answer.ok) throw new Error("public/objects/catalog.json is missing.");
    const { families, objects }: CatalogFile = await answer.json();
    const named = Object.entries(families).map(([id, family]) => [id, { ...family, name: translate(family.name) }]);
    return { families: Object.fromEntries(named), objects: byId(objects.map((o) => ({ ...o, name: translate(o.name) }))) };
  }).catch((error) => {
    catalog = undefined; // so that the next visit tries again
    throw error;
  });
}

/** Load the images of some objects. To do before drawing them: loading everything would take 300 MB. */
export async function loadImages(objects: GameObject[]) {
  const files = new Set(objects.flatMap((o) => [o.image, ...(o.parts ?? []).map((p) => p.image)]));
  // Mipmaps keep the ink lines smooth when the camera is far.
  await Promise.all([...files].map((file) => Assets.load({ alias: file, src: imageUrl(file), data: { autoGenerateMipmaps: true } })));
}

export const texture = (file: string) => Assets.get<Texture>(file);

const strips = new Map<string, Texture[]>();

/** The drawings of a part: one, or several side by side in its image. */
export function frames(part: Part): Texture[] {
  if (part.animation?.type !== "frames") return [texture(part.image)];
  let strip = strips.get(part.image);
  if (!strip) {
    const [w, h] = part.size, { source } = texture(part.image);
    strip = Array.from({ length: part.animation.count }, (_, i) => new Texture({ source, frame: new Rectangle(i * w, 0, w, h) }));
    strips.set(part.image, strip);
  }
  return strip;
}
