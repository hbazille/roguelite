/** Chance that can be played again: the same seed always gives the same numbers. */
export class Random {
  constructor(public state: number) {}

  /** From 0 to 1, 1 excluded (mulberry32). */
  next = () => {
    this.state = (this.state + 0x6D2B79F5) | 0;
    let t = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  /** Another draw, from its own seed. */
  again = (seed: number) => new Random(seed);
  between = (from: number, to: number) => from + this.next() * (to - from);
  /** A whole number, both ends included. */
  whole = (from: number, to: number) => Math.floor(this.between(from, to + 1));
  chance = (odds: number) => this.next() < odds;
  /** Around a value, rarely far from it: a bell curve. `spread` is its standard deviation. */
  around = (value: number, spread: number) => value + spread * Math.sqrt(-2 * Math.log(1 - this.next())) * Math.cos(2 * Math.PI * this.next());
  pick = <T>(list: readonly T[]): T => list[Math.floor(this.next() * list.length)]!;

  /** One of the names, more often when its weight is large. */
  weighted(weights: Record<string, number>): string {
    const names = Object.keys(weights);
    let left = this.next() * names.reduce((sum, name) => sum + weights[name]!, 0);
    return names.find((name) => (left -= weights[name]!) < 0) ?? names.at(-1)!;
  }
}
