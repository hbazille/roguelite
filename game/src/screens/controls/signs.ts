import { drawing } from "./icons";

const BOLT = '<path d="M13 2.500L5.500 13.500H11L10 21.500 18.500 10H13z" fill="currentColor" fill-opacity=".25"/>';
const ROCKET = '<path d="M12 2.500c3 2.500 4 5.500 4 9v5H8v-5c0-3.500 1-6.500 4-9z" fill="currentColor" fill-opacity=".25"/>' +
  '<path d="M8 12.500l-3.500 4V19H8M16 12.500l3.500 4V19H16M12 19.500v2"/>';
const DRONE = '<circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M9.500 9.500L6.500 6.500M14.500 9.500l3-3M9.500 14.500l-3 3M14.500 14.500l3 3"/>' +
  '<circle cx="5" cy="5" r="1.500"/><circle cx="19" cy="5" r="1.500"/><circle cx="5" cy="19" r="1.500"/><circle cx="19" cy="19" r="1.500"/>';

/** What stands for a component, an item, the crew or a quality of the ship when there is no room for a picture. By id, on 24x24. */
const SIGNS: Record<string, string> = {
  weapon_laser: '<path d="M3 8h8v8H3z" fill="currentColor" fill-opacity=".25"/><path d="M11 12h4M18 12h3.500M17 7.500l2-2M17 16.500l2 2"/>',
  weapon_ion: '<circle cx="12" cy="12" r="2.500" fill="currentColor"/><ellipse cx="12" cy="12" rx="10" ry="4.200" transform="rotate(-35 12 12)"/>' +
    '<ellipse cx="12" cy="12" rx="10" ry="4.200" transform="rotate(35 12 12)"/>',
  weapon_rocket: ROCKET,
  weapon_drone_bay: DRONE,
  power_reactor: BOLT,
  shield_generator: '<path d="M12 3l7.500 2.500v6c0 4.500-3 7.500-7.500 9.500-4.500-2-7.500-5-7.500-9.500v-6z" fill="currentColor" fill-opacity=".25"/>',
  thruster_engine: '<path d="M8 3h8l2.500 9h-13z" fill="currentColor" fill-opacity=".25"/><path d="M8.500 15.500l3.500 6 3.500-6"/>',
  life_oxygen: '<circle cx="9" cy="10.500" r="6"/><path d="M16.500 15.500c.5-1.800 4-1.500 4 .5 0 1.600-4 2.700-4 5h4.300"/>',
  life_infirmary: '<path d="M9 3v6H3v6h6v6h6v-6h6V9h-6V3z" fill="currentColor" fill-opacity=".25"/>',
  life_extinguisher: '<path d="M12 3c3.500 4.500 6 7.500 6 11a6 6 0 01-12 0c0-3.500 2.500-6.500 6-11z" fill="currentColor" fill-opacity=".25"/>',
  nerve_bridge: '<circle cx="12" cy="12" r="5.500"/><path d="M12 2.500v19M3.800 7.300l16.400 9.400M20.200 7.300L3.800 16.700"/>',
  nerve_sensors: '<path d="M2.500 12s3.500-6 9.500-6 9.500 6 9.500 6-3.500 6-9.500 6-9.500-6-9.500-6z"/>' +
    '<circle cx="12" cy="12" r="2.500" fill="currentColor"/>',
  nerve_hacking: '<path d="M7.500 7l-5 5 5 5M16.500 7l5 5-5 5M13.500 5l-3 14"/>',
  nerve_storage: '<path d="M4 4.500h16v15H4z" fill="currentColor" fill-opacity=".25"/><path d="M4 9.500h16M10 14h4"/>',
  rocket: ROCKET,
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
