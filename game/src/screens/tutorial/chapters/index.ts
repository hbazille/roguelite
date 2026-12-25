/** The chapters of the tutorial, in order. To add one: its file here, its ships in data/tutorial.json, and its place in this list. */
import { attack } from "./attack";
import { build } from "./build";
import type { Chapter } from "./chapter";
import { crew } from "./crew";
import { energy } from "./energy";
import { hazards } from "./hazards";
import { journey } from "./journey";
import { levels } from "./levels";
import { missiles } from "./missiles";
import { spoils } from "./spoils";
import { spying } from "./spying";
import { storage } from "./storage";
import { time } from "./time";

export type { Chapter } from "./chapter";
export const CHAPTERS: readonly Chapter[] = [time, build, energy, crew, levels, attack, spoils, hazards, missiles, spying, storage, journey];
