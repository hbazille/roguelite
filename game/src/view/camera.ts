import type { Container, PointData } from "pixi.js";

interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Options {
  click?: (point: PointData) => void;
  /** On a long sheet, the wheel scrolls, and zooms with Ctrl. */
  wheel?: "zoom" | "scroll";
  /** Says if a press of the pointer moves the view. By default, the left and middle buttons do. */
  pan?: (e: PointerEvent) => boolean;
  /** Smallest and largest zoom. */
  zoom?: [number, number];
}

/** What hides the sides of a view, in pixels, when only `frame` is left free. */
export function coverOf(host: HTMLElement, frame: HTMLElement) {
  const whole = host.getBoundingClientRect(), free = frame.getBoundingClientRect();
  return { left: free.left - whole.left, right: whole.right - free.right, top: free.top - whole.top, bottom: whole.bottom - free.bottom };
}

/** Moves a world in its canvas: drag, wheel, click. */
export class Camera {
  private drag?: { x: number; y: number; moved: boolean };
  private events = new AbortController();
  private content?: Area;
  /** The last press moved the view: it was not a click. */
  moved = false;
  /** The player chose this view, with the wheel or a drag: it must stay, until the next fit(). */
  isChosen = false;

  constructor(private world: Container, private canvas: HTMLCanvasElement, private options: Options = {}) {
    const { signal } = this.events;
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      if (options.wheel === "scroll" && !e.ctrlKey) this.scroll(e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY);
      else this.zoom(Math.exp(-e.deltaY * .0015), e.offsetX, e.offsetY);
    }, { signal, passive: false });
    canvas.addEventListener("pointerdown", (e) => {
      this.moved = false;
      if (!(options.pan?.(e) ?? e.button <= 1)) return;
      canvas.setPointerCapture(e.pointerId);
      this.drag = { x: e.clientX, y: e.clientY, moved: false };
    }, { signal });
    canvas.addEventListener("pointermove", (e) => {
      const { drag } = this;
      if (!drag || !drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5) return;
      world.x += e.clientX - drag.x;
      world.y += e.clientY - drag.y;
      this.drag = { x: e.clientX, y: e.clientY, moved: true };
      this.moved = this.isChosen = true;
    }, { signal });
    canvas.addEventListener("pointerup", (e) => {
      if (this.drag && !this.drag.moved && e.button === 0) options.click?.(this.toWorld(e.offsetX, e.offsetY));
      this.drag = undefined;
    }, { signal });
    canvas.addEventListener("pointercancel", () => this.drag = undefined, { signal });
  }

  /** Show the top of an area, in its whole width. */
  show(area: Area) {
    const scale = this.canvas.clientWidth / area.width;
    this.content = area;
    this.world.scale.set(scale);
    this.world.position.set(-area.x * scale, -area.y * scale);
  }

  /** Show a whole area in the middle of the canvas, away from what covers its sides. */
  fit({ x, y, width, height }: Area, cover = { left: 0, right: 0, top: 0, bottom: 0 }) {
    const w = this.canvas.clientWidth - cover.left - cover.right, h = this.canvas.clientHeight - cover.top - cover.bottom;
    const scale = this.limit(Math.min(w / width, h / height));
    this.isChosen = false;
    this.world.scale.set(scale);
    this.world.position.set(cover.left + w / 2 - (x + width / 2) * scale, cover.top + h / 2 - (y + height / 2) * scale);
  }

  /** Move just enough to see an area. */
  reveal({ x, y, width, height }: Area) {
    const { position, scale } = this.world, { clientWidth, clientHeight } = this.canvas;
    const shift = (from: number, length: number, view: number) => from < 0 ? -from : Math.min(0, view - from - length);
    position.x += shift(x * scale.x + position.x, width * scale.x, clientWidth);
    position.y += shift(y * scale.y + position.y, height * scale.y, clientHeight);
  }

  destroy() {
    this.events.abort();
  }

  /** Up or down, without leaving the content. */
  private scroll(distance: number) {
    const { position, scale } = this.world, area = this.content;
    if (!area) return;
    const top = -area.y * scale.y, bottom = Math.min(top, this.canvas.clientHeight - (area.y + area.height) * scale.y);
    position.y = Math.min(top, Math.max(bottom, position.y - distance));
  }

  private limit(scale: number) {
    const [low, high] = this.options.zoom ?? [.05, 4];
    return Math.min(high, Math.max(low, scale));
  }

  toWorld(x: number, y: number): PointData {
    const { position, scale } = this.world;
    return { x: (x - position.x) / scale.x, y: (y - position.y) / scale.y };
  }

  private zoom(factor: number, x: number, y: number) {
    const point = this.toWorld(x, y), scale = this.limit(this.world.scale.x * factor);
    this.isChosen = true;
    this.world.scale.set(scale);
    this.world.position.set(x - point.x * scale, y - point.y * scale);
  }
}
