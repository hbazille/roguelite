/** Icons of the screens: thick strokes, as the ink of the machines. Drawn on 24x24. */
const PATHS = {
  select: '<path d="M5 3l13 8-6 1.6L9 19z" fill="currentColor" fill-opacity=".25"/>',
  floor: '<path d="M4 4h16v16H4z" fill="currentColor" fill-opacity=".25"/><path d="M12 8.5v7M8.5 12h7"/>',
  wall: '<path d="M2.5 9h19v6h-19z" fill="currentColor" fill-opacity=".25"/><path d="M9 9v6M15 9v6"/>',
  door: '<path d="M2.5 8.5H7v7H2.5zM17 8.5h4.500v7H17z" fill="currentColor" fill-opacity=".25"/><path d="M9.500 12h5" stroke-dasharray="1.500 3"/>',
  arrow: '<path d="M12 4v14M5.500 12L12 18.500 18.500 12"/>',
  erase: '<path d="M6 6l12 12M18 6L6 18"/>',
  undo: '<path d="M8 5L4 9l4 4M4.500 9H14a5 5 0 010 10H9"/>',
  redo: '<path d="M16 5l4 4-4 4M19.500 9H10a5 5 0 000 10h5"/>',
  power: '<path d="M13 2.500L5.500 13.500H11L10 21.500 18.500 10H13z" fill="currentColor" fill-opacity=".25"/>',
  center: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><circle cx="12" cy="12" r="1.500" fill="currentColor"/>',
  turn: '<path d="M19.500 12a7.500 7.500 0 11-2.300-5.400M19.500 3v4.500H15"/>',
  move: '<path d="M12 3v18M3 12h18M9.500 5.500L12 3l2.500 2.500M9.500 18.500L12 21l2.500-2.500' +
    'M5.500 9.500L3 12l2.500 2.500M18.500 9.500L21 12l-2.500 2.500"/>',
  copy: '<path d="M8 8h12v12H8z" fill="currentColor" fill-opacity=".25"/><path d="M16 5V4H4v12h1"/>',
  dice: '<path d="M4 4h16v16H4z" fill="currentColor" fill-opacity=".25"/><path d="M8.500 8.500h.01M15.500 8.500h.01M12 12h.01' +
    'M8.500 15.500h.01M15.500 15.500h.01"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  target: '<circle cx="12" cy="12" r="7"/><path d="M12 2.500v5M12 16.500v5M2.500 12h5M16.500 12h5"/>',
  eye: '<path d="M2.500 12s3.500-6 9.500-6 9.500 6 9.500 6-3.500 6-9.500 6-9.500-6-9.500-6z"/><circle cx="12" cy="12" r="2.500" fill="currentColor"/>',
  repair: '<path d="M9 3v6H3v6h6v6h6v-6h6V9h-6V3z" fill="currentColor" fill-opacity=".25"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
};
export type Icon = keyof typeof PATHS;

/** A drawing on 24x24, from the inside of its SVG. */
export function drawing(paths: string): SVGSVGElement {
  const box = document.createElement("template");
  const stroke = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
  box.innerHTML = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" ${stroke}>${paths}</svg>`;
  return box.content.firstElementChild as SVGSVGElement;
}

export const icon = (name: Icon) => drawing(PATHS[name]);
