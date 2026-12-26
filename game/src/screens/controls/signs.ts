import { drawing } from "./icons";

/** A symbol of the machines, drawn around 0, 0 as in SIGNS of art/kit/shapes.py: what is painted on a machine is what stands for it here, in one color. */
const enamel = (symbol: string) => `<g transform="translate(12 12) scale(.72)" stroke-width="2.6">${symbol}</g>`;
/** Its light and its full parts. */
const PALE = 'fill="currentColor" fill-opacity=".25"', FULL = 'fill="currentColor" stroke="none"';
/** The same drawing, turned around the middle. */
const turned = (drawing: string, ...angles: number[]) => angles.map((angle) => `<g transform="rotate(${angle})">${drawing}</g>`).join("");

const MISSILE = enamel(`<path d="M0-14C5-9 5-3 5 4l5 5v4H-10V9l5-5C-5-3-5-9 0-14z" ${PALE}/><circle cy="-4" r="2.400" ${FULL}/>`);
const DRONE = enamel(`<path d="M-8-8L8 8M8-8L-8 8" stroke-width="3.400"/><rect x="-4.500" y="-5" width="9" height="10" rx="3" ${FULL}/>` +
  [[-8, -8], [8, -8], [-8, 8], [8, 8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.300" ${FULL}/>`).join(""));

/** What stands for a component, an item, the crew or a quality of the ship when there is no room for a picture. By id, on 24x24. */
const SIGNS: Record<string, string> = {
  weapon_laser: enamel(`<g transform="translate(-3)">${turned('<path d="M0-6.500v-5"/>', 0, 45, 135, 180, 225, 270, 315)}` +
    `<path d="M4 0h13" stroke-width="4.200"/><circle r="4.600" ${FULL}/></g>`),
  weapon_ion: enamel(`${turned('<ellipse rx="14" ry="5.200" stroke-width="2.200"/>', 30, 90, 150)}<circle r="4" ${FULL}/>`),
  weapon_rocket: MISSILE,
  weapon_drone_bay: DRONE,
  power_reactor: enamel(turned(`<path d="M-7.200-12.500A14.400 14.400 0 017.200-12.500L2.600-4.400A5 5 0 00-2.600-4.400z" ${FULL}/>`, 0, 120, 240) +
    `<circle r="3.100" ${FULL}/>`),
  shield_generator: enamel('<path d="M0-13.500Q5.500-9.500 11.500-9.500V0C11.500 7.500 5.500 12 0 14.500' +
    '-5.500 12-11.500 7.500-11.500 0v-9.500Q-5.500-9.500 0-13.500z"/>' +
    `<path d="M0-9.500Q-4-6.800-8-6.500V0c0 5 4 8.500 8 10.500z" ${FULL}/>`),
  thruster_engine: enamel(`<path d="M-4.500-14h9l4 9.500h-17z" ${PALE}/>` +
    '<path d="M-7.500-.5h15C7.500 5.500 2.500 8 0 15.500-2.500 8-7.500 5.500-7.500-.5z"/>' +
    `<path d="M-3.500.5h7C3.500 4 1.200 5 0 9-1.200 5-3.500 4-3.500.5z" ${FULL}/>`),
  life_oxygen: enamel('<ellipse cx="-5" cy="-1" rx="6" ry="8" stroke-width="3.800"/>' +
    '<path d="M5.200 3.500c.5-4 7.200-3.600 6.600.8C11.300 7 6.700 8.800 5.500 12.500h7"/>'),
  life_infirmary: enamel(`<path d="M0 14C-9.500 6.500-14 1-14-5-14-13-4-14 0-7.500 4-14 14-13 14-5 14 1 9.500 6.500 0 14z" ${PALE}/>` +
    `<path d="M-2.300-7.500h4.600v4.200h4.200v4.600H2.300v4.200h-4.600V1.300h-4.200v-4.600h4.200z" ${FULL}/>`),
  life_extinguisher: enamel('<path d="M1-14.500C3-8 11.500-4.500 11.500 4 11.500 10.500 6.500 14.500 0 14.500S-11.500 10.500-11.500 4C-11.500-.5-8-3-6.500-7' +
    `-5-5.300-3.700-3.800-3-2-.5-5 1.500-9 1-14.500z" ${PALE}/>` +
    `<path d="M.5-2.500C2 1 5.500 2.500 5.500 6.500 5.500 10 3 11.800 0 11.800S-5.500 10-5.500 6.500C-5.500 4-3.500 3-3 1-1.500 2-.5.5.5-2.500z" ${FULL}/>`),
  // The flight stick that every bridge has: nothing is painted on it.
  nerve_bridge: enamel(`<ellipse cy="8.500" rx="12" ry="5.500" ${PALE}/><path d="M0 8.500L2-4" stroke-width="4.200"/>` +
    `<circle cx="2.500" cy="-8.500" r="5" ${FULL}/>`),
  nerve_sensors: enamel(`<circle cx="-8" cy="8" r="3.400" ${FULL}/><path d="M-8 0A8 8 0 010 8M-8-6A14 14 0 016 8M-8-12A20 20 0 0112 8"/>`),
  nerve_hacking: enamel(`<path d="M-5.500-1.500v-5.500a5.500 5.500 0 0111-1.500" stroke-width="3.200"/>` +
    `<path fill-rule="evenodd" d="M-7.500-1.500h15a2 2 0 012 2v11a2 2 0 01-2 2h-15a2 2 0 01-2-2v-11a2 2 0 012-2z` +
    `M-1.300 6.500v4h2.600v-4a2.600 2.600 0 10-2.600 0z" ${FULL}/>`),
  nerve_storage: enamel(`<rect x="-12" y="-12" width="24" height="24" rx="2" ${PALE}/><path d="M-12-4h24M-12 4h24M0-12v8M0 4v8"/>`),
  rocket: MISSILE,
  drone: DRONE,
  scrap: '<path d="M7.500 4h9l4.500 8-4.500 8h-9L3 12z" fill="currentColor" fill-opacity=".25"/><circle cx="12" cy="12" r="3"/>',
  money: '<circle cx="12" cy="12" r="9"/>' +
    '<path d="M12 6.500Q12.500 11.500 17.500 12 12.500 12.500 12 17.500 11.500 12.500 6.500 12 11.500 11.500 12 6.500z" fill="currentColor"/>',
  crew: '<circle cx="12" cy="7.500" r="4" fill="currentColor" fill-opacity=".25"/><path d="M4 20.500c0-4.500 3.500-7 8-7s8 2.500 8 7"/>',
  damage: '<path d="M4 4h16v16H4z" fill="currentColor" fill-opacity=".25"/><path d="M13 4l-3 5.500 4.500 3-3.500 7.500"/>',
  dodge: '<path d="M3 17.500c7 0 4-11 11-11h6M16.500 3L20 6.500 16.500 10"/>',
};

const STAR = '<path d="M12 4Q12.700 11.300 20 12 12.700 12.700 12 20 11.300 12.700 4 12 11.300 11.300 12 4z"/>';

/** The sign of a component, an item or a quality of the ship. A small star for those that have none yet. */
export const sign = (id: string): SVGSVGElement => drawing(SIGNS[id] ?? STAR);
