/**
 * Makes whole ships by chance, from a few criteria: size, tier, style (its weapons and machines), silhouette.
 * Numbers are in data/generation.json. Uses the building rules of sim/ship, and never the opposite.
 */
export { generateShip, type GeneratedShip, type Recipe, SIZES, STYLES } from "./generate";
export { SHAPES } from "./shapes";
