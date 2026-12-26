import rules from "../../data/run.json";
import { NAMES, roomFor } from "../live";
import { isShared, TIERS } from "../objects";
import { Random } from "../random";
import { isFull, setAside, withOneMore } from "./hold";
import type { Offer, Run } from "./run";
import { t } from "../../text";

/** Some of a list, by chance, never twice the same. */
function draw<T>(random: Random, list: readonly T[], count: number): T[] {
  const left = [...list], drawn: T[] = [];
  while (drawn.length < count && left.length) drawn.push(left.splice(random.whole(0, left.length - 1), 1)[0]!);
  return drawn;
}

/** The shop of a stop: always the same for the same run. `tier`: the one of its components. Sometimes the first one is a tier above. */
export function openShop({ seed, met, crew, dead, objects }: Pick<Run, "seed" | "met" | "crew" | "dead" | "objects">, tier: number): Offer[] {
  const random = new Random(seed + met), { items, components, crew: people } = rules.shop;
  const recruits = draw(random, NAMES.filter((name) => !crew.includes(name) && !dead.includes(name)), people.count);
  const machines = [...objects.values()].filter((o) => !isShared(o)), best = random.chance(components.betterOdds) ? Math.min(TIERS.length, tier + 1) : tier;
  // First a kind of machine, then one of its shapes: a kind with many shapes is not sold more often.
  const kinds = draw(random, [...new Set(machines.map((o) => o.component))], components.count);
  return [
    ...items.map((item): Offer => ({ kind: "item", ...item })),
    ...kinds.map((kind, i): Offer => {
      const its = i ? tier : best, { id } = random.pick(machines.filter((o) => o.component === kind && o.tier === its));
      return { kind: "component", id, price: components.pricePerTier * its, left: 1 };
    }),
    ...recruits.map((id): Offer => ({ kind: "crew", id, price: people.price, left: 1 })),
  ];
}

const offerOf = ({ shop }: Run, id: string) => shop?.find((o) => o.id === id && o.left > 0);

/** Why an offer cannot be bought, or nothing. */
export function whyNotBuy(run: Run, id: string): string | undefined {
  const offer = offerOf(run, id);
  if (!offer) return t("Nothing left");
  if ((run.hold.money ?? 0) < offer.price) return t("Not enough money");
  if (offer.kind === "crew") return run.crew.length >= roomFor(run.ship) ? t("No room for more crew: enlarge the ship") : undefined;
  if (offer.kind === "component") return isFull(run.reserve) ? t("The reserve is full") : undefined;
  return withOneMore(run, id) ? undefined : t("The storage is full");
}

/** Buys one of an offer. Returns the same run when it cannot. */
export function buy(run: Run, id: string): Run {
  const offer = offerOf(run, id);
  if (!offer || whyNotBuy(run, id)) return run;
  const { kind, price } = offer, hold = kind === "item" ? withOneMore(run, id)! : run.hold;
  return {
    ...(kind === "component" ? setAside(run, id) : run), hold: { ...hold, money: (hold.money ?? 0) - price },
    shop: run.shop?.map((o) => o === offer ? { ...o, left: o.left - 1 } : o),
    crew: kind === "crew" ? [...run.crew, id] : run.crew,
  };
}
