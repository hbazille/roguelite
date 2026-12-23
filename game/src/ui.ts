/** Make an HTML element: el("button", { onclick }, "Fire"). */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, options: Partial<HTMLElementTagNameMap[K]> = {}, ...children: (Node | string)[]): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), options);
  node.append(...children);
  return node;
}

/** A row of buttons where one is chosen. */
export function choice<T>(items: [T, string][], now: T, choose: (value: T) => void) {
  return el("div", { className: "choice" }, ...items.map(([value, label]) => {
    const button = el("button", { onclick: () => choose(value) }, label);
    button.setAttribute("aria-pressed", String(value === now));
    return button;
  }));
}
