import type { Container, PointData } from "pixi.js";

/** Drag to move, wheel to zoom, click to choose. */
export class Camera {
  private drag?: { x: number; y: number; moved: boolean };
  private events = new AbortController();

  constructor(private world: Container, private canvas: HTMLCanvasElement, private onClick: (point: PointData) => void) {
    const { signal } = this.events;
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      this.zoom(Math.exp(-e.deltaY * .0015), e.offsetX, e.offsetY);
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

  /** Put a point of the world at the top left, with this width in view. */
  show(x: number, y: number, width: number) {
    const scale = this.canvas.clientWidth / width;
    this.world.scale.set(scale);
    this.world.position.set(-x * scale, -y * scale);
  }

  destroy() {
    this.events.abort();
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
