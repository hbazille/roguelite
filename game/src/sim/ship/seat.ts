import type { GameObject } from "../objects";
import { type Position, tileUnder } from "./grid";
import { type PlacedComponent, sizeOf } from "./ship";

/** A place on the grid of the ship, in tiles with decimals, and where one looks from there, in degrees. */
export interface Seat { x: number; y: number; turn: number; tile: Position }

/** The seat of a component on the ship, if it has one. */
export function seatOf({ seat, ...object }: GameObject, { position: [left, top], rotation }: PlacedComponent): Seat | undefined {
  if (!seat) return undefined;
  const { x, y } = seat, [w, h] = sizeOf(object, 0);
  const [a, b] = { 0: [x, y], 90: [h - y, x], 180: [w - x, h - y], 270: [y, w - x] }[rotation] as Position, place = { x: left + a, y: top + b };
  return { ...place, turn: (seat.rotation + rotation) % 360, tile: tileUnder(place) };
}
