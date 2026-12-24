import { type GameObject, isStorage, type Part } from "../../sim/objects";
import { effectOf } from "../../sim/ship";
import { choice, el } from "../../ui";
import { imageUrl } from "../../view/objects";

/** The prompt of a drawing, in public/objects/prompts.json. See art/README.md. */
export interface Prompt {
  /** File of art/objects/, without extension. */
  source: string;
  names: string[];
  brief: string;
  notes: Record<string, string>;
}

/** What the machines are doing: nothing, running, or running and doing what they are made for. */
export type Mode = "off" | "running" | "action";

export interface Detail {
  object: GameObject;
  /** The other tiers of the same version. */
  tiers: GameObject[];
  color: string;
  prompt?: Prompt;
  mode: Mode;
  level: number;
  select(object: GameObject): void;
  setMode(mode: Mode): void;
  setLevel(level: number): void;
  /** Show a part on the preview. */
  point(part?: Part): void;
}

const TRIGGERS: Record<string, string> = { shoot: "Shooting", launch: "Launching", thrust: "Thrusting", scan: "Scanning", hack: "Hacking", extinguish: "Putting out" };

/** Everything about the selected object, below its preview. */
export function drawDetail(detail: Detail): Node[] {
  const { object: o, tiers, prompt } = detail;
  const nodes: Node[] = [];
  if (tiers.length > 1) nodes.push(choice(tiers.map((t) => [t, `T${t.tier}`]), o, detail.select));
  nodes.push(el("h1", {}, o.name), el("code", {}, o.id));
  if (o.tiles) nodes.push(drawTiles(o));
  if (o.trigger) {
    const action = o.trigger !== "powered" && o.trigger, modes: [Mode, string][] = [["off", "Off"], ["running", "Running"]];
    if (action) modes.push(["action", TRIGGERS[action] ?? action]);
    nodes.push(el("h2", {}, "State"), choice(modes, detail.mode === "action" && !action ? "running" : detail.mode, detail.setMode));
  }
  if (o.levels) nodes.push(...drawLevel(detail, o.levels));
  if (o.parts) nodes.push(el("h2", {}, "Separate parts"), el("div", { className: "parts" }, ...o.parts.map((p) => drawPart(p, detail))));
  if (prompt) nodes.push(...drawPrompt(detail, prompt));
  nodes.push(el("details", {}, el("summary", {}, "JSON"), el("pre", {}, JSON.stringify(o, null, 2))));
  return nodes;
}

function drawTiles(o: GameObject) {
  const tiles = o.tiles!, effect = effectOf(o), count = (type: string) => tiles.filter((t) => t.type === type).length;
  const shape = el("div", { className: "shape" }, ...tiles.map((t) => {
    const tile = el("i", { className: t.type });
    tile.style.gridArea = `${t.y + 1} / ${t.x + 1}`;
    return tile;
  }));
  const lines = [count("ship") && `${count("ship")} in the ship`, count("space") && `${count("space")} in space`, effect && `${effect.does} ${effect.range === "ship" ? "in the whole ship" : `up to ${effect.range} away`}`];
  return el("div", { className: "tiles" }, shape, el("div", {}, ...lines.filter((l) => !!l).map((l) => el("div", {}, String(l)))));
}

/** One box per charge or item. Click a box to fill up to it, click the last full one to empty it. */
function drawLevel({ object, level, color, setLevel }: Detail, max: number) {
  const now = Math.min(level, max), what = isStorage(object) ? "Stored items" : "Charges";
  const boxes = el("div", { className: "level" }, ...Array.from({ length: max }, (_, i) => {
    const box = el("button", { className: i < now ? "full" : "", title: `${i + 1} of ${max}`, onclick: () => setLevel(i + 1 === now ? i : i + 1) });
    box.setAttribute("aria-label", `${i + 1} of ${max}`);
    box.setAttribute("aria-pressed", String(i < now));
    return box;
  }));
  boxes.style.setProperty("--fill", color);
  const step = (label: string, name: string, value: number) => {
    const button = el("button", { onclick: () => setLevel(value), disabled: value === now || value < 0 || value > max }, label);
    button.setAttribute("aria-label", name);
    return button;
  };
  return [
    el("h2", {}, what, el("output", {}, `${now} of ${max}`)), boxes,
    el("div", { className: "choice" }, step("Empty", "Empty", 0), step("−", "One less", now - 1), step("+", "One more", now + 1), step("Full", "Full", max)),
  ];
}

function drawPart(part: Part, { point }: Detail) {
  const move = part.animation, [w, h] = part.size, thumb = el("span", { className: "thumb" }), image = el("i");
  // Only the first drawing of a strip.
  const scale = Math.min(1, 48 / Math.max(w, h));
  Object.assign(image.style, { width: `${w * scale}px`, height: `${h * scale}px`, backgroundImage: `url("${imageUrl(part.image)}")`, backgroundSize: `${(move?.type === "frames" ? move.count : 1) * 100}% 100%` });
  thumb.append(image);
  const seen = { always: "always there", level: "by level", powered: "only while running" }[part.visible] ?? `only on ${part.visible}`;
  const moves = move ? `${move.type}, ${move.period} s${move.trigger === "always" ? ", always" : move.trigger === "powered" ? ", while running" : `, on ${move.trigger}`}` : "still";
  const card = el("a", { href: imageUrl(part.image), target: "_blank", title: part.image }, thumb,
    el("span", {}, el("strong", {}, `${part.kind} × ${part.at.length}`), el("small", {}, moves), el("small", {}, `${seen} · ${w}×${h} px`)));
  card.onpointerenter = card.onfocus = () => point(part);
  card.onpointerleave = card.onblur = () => point();
  return card;
}

function drawPrompt({ object: o }: Detail, { source, brief, notes }: Prompt) {
  const name = `${o.component}/${o.geometry}`, lines = Object.entries(notes).map(([tier, text]) => `T${tier}: ${text}`);
  const text = `/redraw ${name}${source === name ? "" : ` (drawn in ${source}.py)`}\nCurrent drawing: ${brief}\n${lines.join("\n")}\nWhat to change: `;
  const copy = el("button", { className: "copy", onclick: async () => {
    const done = await navigator.clipboard.writeText(text).then(() => true, () => false);
    copy.textContent = done ? "Copied: paste it in Claude Code" : "Copy failed";
  } }, "Copy prompt");
  return [
    el("h2", {}, "Prompt"), el("p", {}, brief),
    el("ul", {}, ...Object.entries(notes).map(([tier, note]) => el("li", { className: Number(tier) === o.tier ? "on" : "" }, `T${tier}: ${note}`))),
    copy,
  ];
}
