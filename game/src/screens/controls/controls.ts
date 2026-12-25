import { type GameObject, TIERS } from "../../sim/objects";
import { translate } from "../../text";
import { el, press } from "../../ui";
import { type Icon, icon } from "./icons";

/** Makes a still picture of an object. `scale`: pixels for a tile. */
export type Picture = (object: GameObject, scale: number) => HTMLElement;

export interface Link { label: string; href: string }

/** Top left of a screen: the way back, and its name, or something to choose the ship. */
export const brand = (title: string | HTMLElement, exit: Link) =>
  el("div", { className: "brand" }, el("a", { className: "back", href: exit.href }, `← ${exit.label}`), el("h1", {}, title));

/** A button with an icon, its name and its shortcut, if it has one. */
export function toolButton(image: Icon, label: string, key: string, run: () => void, className = "") {
  const parts = [icon(image), el("span", {}, label), ...(key ? [el("kbd", {}, translate(key))] : [])];
  return el("button", { className: `tool ${className}`, title: key ? `${label} (${translate(key)})` : label, onclick: run }, ...parts);
}

/** T1 to T4, each in its metal. */
export function tierPicker(label: (tier: number) => string, now: () => number, pick: (tier: number) => void) {
  const buttons = TIERS.map((tier) => el("button", { className: `tier t${tier}`, title: label(tier), onclick: () => pick(tier) }, `T${tier}`));
  return { root: el("div", { className: "tiers" }, ...buttons), update: () => buttons.forEach((b, i) => press(b, now() === TIERS[i])) };
}

/** The tier of an object, in its metal. */
export const tierBadge = (tier?: number) => el("span", { className: `tier t${tier}` }, `T${tier}`);

export interface Gauge { root: HTMLElement; set: (value: number, max: number) => void }

/** A bar with its name and its numbers. */
export function gauge(name: string): Gauge {
  const text = el("b"), fill = el("i"), root = el("div", { className: "gauge" }, el("span", {}, name), text, el("u", {}, fill));
  return {
    root,
    set(value, max) {
      text.textContent = `${Math.ceil(value)} / ${max}`;
      fill.style.width = `${max > 0 ? Math.min(100, value / max * 100) : 0}%`;
      root.classList.toggle("low", value < max * .35);
    },
  };
}

/** A round button with an icon only. */
export function roundButton(image: Icon, label: string, key: string, run: () => void) {
  const button = el("button", { className: "round", title: `${label} (${translate(key)})`, onclick: run }, icon(image));
  button.setAttribute("aria-label", label);
  return button;
}
