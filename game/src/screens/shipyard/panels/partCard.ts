import type { GameObject } from "../../../sim/objects";
import { el } from "../../../ui";
import type { Picture } from "../../controls/controls";
import type { Editor } from "../editor";

/** Moves the component taken over the board; `drop` when it is released. */
export type Carry = (e: PointerEvent, drop: boolean) => void;

/** One component to build with. Hold the button and drag to the board, or click, then click on the board. */
export function partCard(editor: Editor, object: GameObject, label: string, scale: number, { picture, carry }: { picture: Picture; carry: Carry }) {
  const { id, name, geometry, tier } = object, button = el("button", { className: "card" }, picture(object, scale), el("span", {}, label));
  button.setAttribute("aria-label", `${name} ${geometry.toUpperCase()} T${tier}`);
  button.dataset.id = id;
  button.onpointerdown = (e) => take(editor, e, id, carry);
  // By the keyboard only: the pointer already took it.
  button.onclick = (e) => { if (e.detail === 0) editor.hold(id); };
  return button;
}

function take(editor: Editor, e: PointerEvent, id: string, carry: Carry) {
  if (e.button !== 0) return;
  (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
  editor.hold(id);
  const from = { x: e.clientX, y: e.clientY }, events = new AbortController(), { signal } = events;
  const far = (now: PointerEvent) => Math.hypot(now.clientX - from.x, now.clientY - from.y) > 8;
  addEventListener("pointermove", (now) => { if (far(now)) carry(now, false); }, { signal });
  for (const end of ["pointerup", "pointercancel"] as const) addEventListener(end, (now) => {
    events.abort();
    if (end === "pointerup" && far(now)) carry(now, true);
  }, { signal });
}

/** The same scale for all, as large as the largest allows. */
export const scaleFor = (objects: GameObject[]) => Math.min(40, 72 / Math.max(...objects.flatMap((o) => o.size!)));
