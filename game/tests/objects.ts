import { readFileSync } from "node:fs";
import { byId, type CatalogFile } from "../src/sim/catalog";

const file: CatalogFile = JSON.parse(readFileSync(new URL("../public/objects/catalog.json", import.meta.url), "utf8"));

/** The real objects of the game. */
export const objects = byId(file.objects);
