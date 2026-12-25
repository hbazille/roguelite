import type { Spoils } from "../battle";
import type { Recipe } from "../generator";
import type { Cargo, Post } from "../live";
import type { Objects } from "../objects";
import type { Ship } from "../ship";

/** Where the player is, between two battles. */
export interface Run {
  readonly objects: Objects;
  /** The same seed gives the same enemies. */
  readonly seed: number;
  /** As the last battle left it: some of it can be cut off. */
  readonly ship: Ship;
  readonly hold: Cargo;
  /** Components that are not on the ship: bought, won, removed, or fallen with their floor. It follows the ship at each jump, and holds RESERVE_SIZE. */
  readonly reserve: Cargo;
  /** Names of those who are alive. */
  readonly crew: readonly string[];
  /** Where they were at the end of the last battle, by name: they start the next one there. */
  readonly posts: Readonly<Record<string, Post>>;
  /** Names of the dead: they never come back. */
  readonly dead: readonly string[];
  /** Enemies already met, and beaten. */
  readonly met: number;
  readonly wins: number;
  /** Criteria of every enemy, when they were chosen instead of following the list. */
  readonly foe?: Recipe;
  /** What the player can still take on the last enemy. */
  readonly spoils?: Spoils;
  /** What is for sale until the next jump. */
  readonly shop?: readonly Offer[];
}

/** What a shop sells: items of the storage, components, or someone who looks for a ship. */
export interface Offer {
  readonly kind: "item" | "component" | "crew";
  /** As in the storage: an item of cargo.json, or an object. For the crew, a name. */
  readonly id: string;
  /** For one, in money. */
  readonly price: number;
  /** How many are left. */
  readonly left: number;
}
