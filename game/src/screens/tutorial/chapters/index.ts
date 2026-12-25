/** The chapters of the tutorial, in order. To add one: its file here, its ships in data/tutorial.json, and its place in this list. */
import { attack } from "./attack";
import { build } from "./build";
import type { Chapter } from "./chapter";
import { crew } from "./crew";
import { energy } from "./energy";
import { hazards } from "./hazards";
import { journey } from "./journey";
import { missiles } from "./missiles";
import { spying } from "./spying";

export type { Chapter } from "./chapter";
export const CHAPTERS: readonly Chapter[] = [build, energy, crew, hazards, attack, missiles, spying, journey];
