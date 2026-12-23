import type { Container, PointData } from "pixi.js";

interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Drag to move, click to choose. The wheel zooms; on a long sheet, it scrolls, and zooms with Ctrl. */
export class Camera {
  private drag?: { x: number; y: number; moved: boolean };
  private events = new AbortController();
  private content?: Area;

  constructor(private world: Container, private canvas: HTMLCanvasElement, private onClick: (point: PointData) => void, wheel: "zoom" | "scroll" = "zoom") {
    const { signal } = this.events;
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      if (wheel === "scroll" && !e.ctrlKey) this.scroll(e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY);
      else this.zoom(Math.exp(-e.deltaY * .0015), e.offsetX, e.offsetY);
    }, { signal, passive: false });
    canvas.addEventListener("pointerdown", (e) => {
      if (e.button > 1) return;
      canvas.setPointerCapture(e.pointerId);
      this.drag = { x: e.clientX, y: e.clientY, moved: false };
    }, { signal });
    canvas.addEventListener("pointermove", (e) => {
      const { drag } = this;
      if (!drag || !drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5) return;
      world.x += e.clientX - drag.x;
      world.y += e.clientY - drag.y;
      this.drag = { x: e.clientX, y: e.clientY, moved: true };
    }, { signal });
    canvas.addEventListener("pointerup", (e) => {
      if (this.drag && !this.drag.moved) this.onClick(this.toWorld(e.offsetX, e.offsetY));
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

  private toWorld(x: number, y: number): PointData {
    const { position, scale } = this.world;
    return { x: (x - position.x) / scale.x, y: (y - position.y) / scale.y };
  }

  private zoom(factor: number, x: number, y: number) {
    const point = this.toWorld(x, y), scale = Math.min(4, Math.max(.05, this.world.scale.x * factor));
    this.world.scale.set(scale);
    this.world.position.set(x - point.x * scale, y - point.y * scale);
  }
}
