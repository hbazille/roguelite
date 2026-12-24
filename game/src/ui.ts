/** Make an HTML element: el("button", { onclick }, "Fire"). */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K, options: Partial<HTMLElementTagNameMap[K]> = {}, ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), options);
  node.append(...children);
  return node;
}

/** Show if a button is the chosen one. */
export const press = (button: HTMLElement, on: boolean) => button.setAttribute("aria-pressed", String(on));

/** A row of buttons where one is chosen. */
export function choice<T>(items: [T, string][], now: T, choose: (value: T) => void) {
  return el("div", { className: "choice" }, ...items.map(([value, label]) => {
    const button = el("button", { onclick: () => choose(value) }, label);
    press(button, value === now);
    return button;
  }));
}

/** Change the content of a panel, but not where the reader is: same scroll, same button in focus. */
export function replace(panel: HTMLElement, nodes: Node[], scroller = panel) {
  const buttons = () => [...panel.querySelectorAll<HTMLElement>("button")];
  const focus = buttons().indexOf(document.activeElement as HTMLElement);
  const { scrollTop } = scroller;
  panel.replaceChildren(...nodes);
  scroller.scrollTop = scrollTop;
  if (focus >= 0) buttons()[focus]?.focus({ preventScroll: true });
}
