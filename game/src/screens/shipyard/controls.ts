import { type GameObject, TIERS } from "../../sim/objects";
import { el, press } from "../../ui";
import type { Editor } from "./editor";
import { type Icon, icon } from "./icons";

/** Makes a still picture of an object. `scale`: pixels for a tile. */
export type Picture = (object: GameObject, scale: number) => HTMLElement;

/** A button with an icon, its name and its shortcut. */
export function toolButton(image: Icon, label: string, key: string, run: () => void, className = "") {
  const parts = [icon(image), el("span", {}, label), el("kbd", {}, key)];
  return el("button", { className: `tool ${className}`, title: `${label} (${key})`, onclick: run }, ...parts);
}

/** T1 to T4, each in its metal. */
export function tierPicker(label: (tier: number) => string, now: () => number, pick: (tier: number) => void) {
  const buttons = TIERS.map((tier) => el("button", { className: `tier t${tier}`, title: label(tier), onclick: () => pick(tier) }, `T${tier}`));
  return { root: el("div", { className: "tiers" }, ...buttons), update: () => buttons.forEach((b, i) => press(b, now() === TIERS[i])) };
}

/** The tier of what is built next. */
export const partTier = (editor: Editor) => tierPicker((tier) => `Tier ${tier} (${tier})`, () => editor.tier, (tier) => editor.setTier(tier));

/** The tier of an object, in its metal. */
export const tierBadge = (tier?: number) => el("span", { className: `tier t${tier}` }, `T${tier}`);
