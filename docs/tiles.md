# Ship: tiles, components and art direction

Reference for ship building, art direction and component data. General context: [project.md](project.md). Combat rules: [weapons.md](weapons.md). Producing images: [art guide](../art/README.md).

Rules without a mark are decided. **(proposal)** marks what is not decided by the team yet. All numbers are placeholders until balancing.

## 1. Principles

| Word | Meaning |
|---|---|
| **Tile** | One white square of floor. All tiles are identical: corridors and living spaces are just tiles |
| **Component** | A weapon or technical machine placed on several tiles, in a shape cut out of a square of 3x3 tiles at most (up to 4 tiles wide for engines and reinforcements) |
| **Upgrade** | A wall or door placed on the side of a tile |

- The player buys tiles to enlarge the ship, then buys components to fill it.
- **There is no matching puzzle.** Any component fits next to any other.
- Only two things limit the ship: **space** and **money**.
- **Nothing can be reserved in a shop.** Offers change at each jump, and what was not bought is lost.

## 2. Building rules

1. A new tile shares at least one side with the ship.
2. A component needs every tile of its shape to be free. Two families stick out in empty space, where there is no floor. **Weapons** stand in the ship and only their tip, one tile, is in space. **Engines** also stand in the ship and only their nozzles, at the back, are in space: one nozzle per tile, and one more nozzle at each tier. Nothing can be built in the tiles in space, nor right behind a nozzle or in front of a gun **(proposal)**. A reinforcement is always a straight line along the edge, one tile deep, with empty space in front of each of its tiles. The free tiles of a square can hold anything else. It can be rotated by 90°, except engines, which always face the stern.
3. A component that is bought is placed on the ship, or kept in free storage slots (section 4). With neither, the player must enlarge the ship or give up the offer.
4. Crew can walk on every tile, including those with a component **(proposal)**.
5. The ship always has one Bridge. A tile no longer connected to it, side by side, loses power **(proposal)**.
6. Each tile has its own integrity. At zero, it is destroyed and leaves empty space.
7. A component stops working when one of its tiles is destroyed **(proposal)**.

**What makes the layout matter**
- Rockets only hit **outer tiles**: what is placed at the edge is exposed.
- Lasers hit several tiles in a line: grouping precious components is risky.
- Fire, air leaks and boarders spread between tiles that are not separated.
- Weapons, engines and reinforcements compete for the edge of the ship. Depending on their geometry, they need a straight edge, a corner or a tile that sticks out.
- Components have irregular shapes (cross, T, L, U): fitting them together saves space, and leaves useful gaps for corridors, crew and small components.

## 3. Walls and doors

Both exist in T1, T2, T3 and T4 (legendary). A higher tier resists more damage. By default, tiles are open to each other and the outside of the ship is a plain hull.

| Upgrade | Where | Effect |
|---|---|---|
| Wall | Between two tiles | Blocks fire, air leaks, boarders and crew |
| Door | Between two tiles | Blocks fire, air leaks and boarders while closed; crew can pass |

A side holds one upgrade at most. None can be placed inside the area of a component. A wall is stronger than a door of the same tier **(proposal)**.

A **zone** is a group of tiles with no wall or closed door between them: a disaster stays inside its zone until something breaks.

## 4. Components

**A component gets larger with its tier: at least one more tile at each tier.** A better machine is stronger, but takes more room.

`X` is a tile inside the ship, `O` a tile in empty space, `.` a tile left free. Rows go from the front of the ship to the back. "Tiles" gives the tiles in the ship, from T1 to T4.

| Component | Function | Tiles | Geometry | T1 | T2 | T3 | T4 | Idea |
|---|---|---|---|---|---|---|---|---|
| `weapon_ion` | Turns off shields and components | 2, 3, 4, 5 + 1 in space | `v1` | `.O`<br>`XX` | `.O.`<br>`XXX` | `XO.`<br>`XXX` | `XOX`<br>`XXX` | Squat cannon between dynamos |
|  |  |  | `v2` | `O`<br>`X`<br>`X` | `O.`<br>`X.`<br>`XX` | `O.`<br>`XX`<br>`XX` | `O..`<br>`XX.`<br>`XXX` | Very long coil, turbine at its foot |
|  |  |  | `v3` | `.O`<br>`XX` | `..O`<br>`XXX` | `..O`<br>`XXX`<br>`X..` | `..O`<br>`XXX`<br>`XX.` | Bent, large flat coil, gear and dynamo |
| `weapon_laser` | Damages tiles and crew | 2, 3, 4, 5 + 1 in space | `v1` | `.O`<br>`XX` | `.O.`<br>`XXX` | `.O.`<br>`.X.`<br>`XXX` | `.O.`<br>`XX.`<br>`XXX` | Turret between radiators |
|  |  |  | `v2` | `O`<br>`X`<br>`X` | `O.`<br>`X.`<br>`XX` | `O.`<br>`XX`<br>`XX` | `O..`<br>`XX.`<br>`XXX` | Very long barrel with focus rings, large drum |
|  |  |  | `v3` | `.O`<br>`XX` | `.O`<br>`XX`<br>`.X` | `.O.`<br>`XXX`<br>`.X.` | `.O.`<br>`XXX`<br>`.XX` | Twin guns, turbines |
| `weapon_rocket` | Hits outer tiles through the shield | 2, 3, 4, 5 + 1 in space | `v1` | `.O`<br>`XX` | `.O.`<br>`XXX` | `.O.`<br>`XXX`<br>`.X.` | `.O.`<br>`XXX`<br>`XX.` | Giant tube between recoil dampers |
|  |  |  | `v2` | `O`<br>`X`<br>`X` | `O.`<br>`X.`<br>`XX` | `.O.`<br>`.X.`<br>`XXX` | `.O.`<br>`XX.`<br>`XXX` | Very long tube and its aiming gears |
|  |  |  | `v3` | `O.`<br>`XX` | `O.`<br>`XX`<br>`.X` | `O.`<br>`XX`<br>`XX` | `O..`<br>`XXX`<br>`XX.` | Mortar with a large recoil spring |
| `weapon_drone_bay` | Launches 1 to 4 autonomous drones, one hangar each | 2, 3, 4, 5 + 1 in space | `v1` | `O`<br>`X`<br>`X` | `O.`<br>`X.`<br>`XX` | `.O.`<br>`.X.`<br>`XXX` | `.O.`<br>`XX.`<br>`XXX` | Hangars in a row behind the runway |
|  |  |  | `v2` | `O.`<br>`XX` | `O..`<br>`XXX` | `O..`<br>`XXX`<br>`X..` | `O..`<br>`XXX`<br>`XX.` | Runway on the left, hangars along two walls |
|  |  |  | `v3` | `.O`<br>`XX` | `.O.`<br>`XXX` | `.O.`<br>`XXX`<br>`.X.` | `XOX`<br>`XXX` | Hangars on both sides of the runway |
| `power_reactor` | Adds energy to the global reserve; off or on | 4, 5, 6, 7 | `v1` | `.X.`<br>`XXX` | `.X.`<br>`XXX`<br>`.X.` | `XX.`<br>`XXX`<br>`.X.` | `XX.`<br>`XXX`<br>`.XX` | Vessel, magnets and cooling drums |
|  |  |  | `v2` | `XX`<br>`XX` | `XX`<br>`XX`<br>`X.` | `XX`<br>`XX`<br>`XX` | `XX.`<br>`XXX`<br>`XX.` | Fusion ring and its injector |
|  |  |  | `v3` | `X..`<br>`XXX` | `X.X`<br>`XXX` | `X.X`<br>`XXX`<br>`X..` | `X.X`<br>`XXX`<br>`X.X` | Huge lying drum, cooling towers |
| `power_battery` | Temporary extra energy: 2, 4, 6, 8 charges | 1, 2, 3, 4 | `v1` | `X` | `X`<br>`X` | `X.`<br>`XX` | `X.`<br>`X.`<br>`XX` | Rack of short cells |
|  |  |  | `v2` | `X` | `X`<br>`X` | `X`<br>`X`<br>`X` | `XX`<br>`XX` | Very long cells |
| `shield_generator` | 1 to 4 shield levels, one charge each | 2, 3, 4, 5 | `v1` | `X`<br>`X` | `XXX` | `.X.`<br>`XXX` | `.X.`<br>`XXX`<br>`.X.` | Dome and curved emitters |
|  |  |  | `v2` | `X`<br>`X` | `X.`<br>`XX` | `XX`<br>`XX` | `XX`<br>`XX`<br>`X.` | Dome held by claws and its converter |
|  |  |  | `v3` | `XX` | `XX`<br>`X.` | `XXX`<br>`X..` | `XXX`<br>`X.X` | Hexagonal cells, like honeycomb |
| `thruster_engine` | Charges the jump, helps escape | 2, 3, 4, 5 + 1, 2, 3, 4 in space | `v1` | `X`<br>`X`<br>`O` | `X.`<br>`XX`<br>`OO` | `.X.`<br>`XXX`<br>`OOO` | `.X..`<br>`XXXX`<br>`OOOO` | Bank of engines side by side |
|  |  |  | `v2` | `XX`<br>`.O` | `XX`<br>`XO`<br>`O.` | `XXX`<br>`OXO`<br>`.O.` | `XXXX`<br>`OXOO`<br>`.O..` | Stepped engines, one nozzle further back |
|  |  |  | `v3` | `X`<br>`X`<br>`O` | `XX`<br>`OX`<br>`.O` | `XXX`<br>`OOX`<br>`..O` | `XXX.`<br>`OOXX`<br>`..OO` | Jet cylinders in two steps, square nozzles |
|  |  |  | `v4` | `X`<br>`X`<br>`O` | `XX`<br>`XO`<br>`O.` | `XXX`<br>`XOO`<br>`O..` | `XXXX`<br>`XOOO`<br>`O...` | Magnetic coils and fuel drum in a corner, spike nozzles |
| `life_oxygen` | Produces oxygen for the whole ship | 2, 3, 4, 5 | `v1` | `XX` | `XX`<br>`.X` | `XX`<br>`XX` | `XX`<br>`XX`<br>`X.` | Turbine, compressor and bottles |
|  |  |  | `v2` | `X`<br>`X` | `X`<br>`X`<br>`X` | `X.`<br>`X.`<br>`XX` | `XX`<br>`X.`<br>`XX` | Tall glass column of bubbling oxygen |
|  |  |  | `v3` | `XX` | `XXX` | `XXX`<br>`.X.` | `.X.`<br>`XXX`<br>`.X.` | Greenhouse full of plants |
| `life_infirmary` | Heals the crew on its effect tiles | 2, 3, 4, 5 | `v1` | `X`<br>`X` | `XX`<br>`X.` | `XX`<br>`XX` | `XX`<br>`XX`<br>`X.` | Ward with beds |
|  |  |  | `v2` | `X`<br>`X` | `X`<br>`X`<br>`X` | `X.`<br>`X.`<br>`XX` | `XX`<br>`X.`<br>`XX` | Operating table and surgeon arms |
|  |  |  | `v3` | `X`<br>`X` | `XX`<br>`.X` | `XXX`<br>`.X.` | `XXX`<br>`.X.`<br>`.X.` | Healing pod full of serum |
| `life_extinguisher` | Puts out fires on its effect tiles | 2, 3, 4, 5 | `v1` | `XX` | `XX`<br>`X.` | `XX`<br>`XX` | `XX`<br>`XX`<br>`X.` | Fire station: bottles, hose, sprinkler |
|  |  |  | `v2` | `XX` | `XXX` | `.X.`<br>`XXX` | `.X.`<br>`XXX`<br>`.X.` | Water cannon between its tanks |
|  |  |  | `v3` | `X`<br>`X` | `X`<br>`X`<br>`X` | `X.`<br>`X.`<br>`XX` | `X..`<br>`X..`<br>`XXX` | Foam pump, sprinkler and hose |
| `nerve_bridge` | Controls the ship; unique, present from the start | 2, 3, 4, 5 | `v1` | `X`<br>`X` | `XX`<br>`.X` | `XXX`<br>`.X.` | `.X.`<br>`XXX`<br>`.X.` | Wide desk and its seat |
|  |  |  | `v2` | `X`<br>`X` | `X`<br>`X`<br>`X` | `X.`<br>`X.`<br>`XX` | `X..`<br>`X..`<br>`XXX` | Command table, used standing |
|  |  |  | `v3` | `X`<br>`X` | `XX`<br>`X.` | `XX`<br>`XX` | `XXX`<br>`XX.` | Desk around the captain's seat |
| `nerve_sensors` | Reveals the enemy ship and the map | 2, 3, 4, 5 | `v1` | `XX` | `XX`<br>`X.` | `XX`<br>`XX` | `XXX`<br>`XX.` | Radar dish, very large from T3 |
|  |  |  | `v2` | `X`<br>`X` | `X`<br>`X`<br>`X` | `X.`<br>`X.`<br>`XX` | `X..`<br>`X..`<br>`XXX` | Long telescope and its desk |
|  |  |  | `v3` | `XX` | `XXX` | `.X.`<br>`XXX` | `.X.`<br>`XXX`<br>`.X.` | One dish per direction |
| `nerve_hacking` | Disrupts an enemy component | 2, 3, 4, 5 | `v1` | `X`<br>`X` | `X.`<br>`XX` | `X.`<br>`X.`<br>`XX` | `XX`<br>`X.`<br>`XX` | Computer in several cabinets |
|  |  |  | `v2` | `X`<br>`X` | `XX`<br>`X.` | `XX`<br>`XX` | `XXX`<br>`XX.` | Giant coding typewriter |
|  |  |  | `v3` | `XX` | `XXX` | `XXX`<br>`.X.` | `XXX`<br>`.X.`<br>`.X.` | Long console and its keyboard |
| `storage` | Holds any item: 4, 8, 12, 16 slots | 1, 2, 3, 4 | `v1` | `X` | `XX` | `XX`<br>`X.` | `XX`<br>`XX` | Square container with locking bars |
|  |  |  | `v2` | `X` | `X`<br>`X` | `X`<br>`X`<br>`X` | `X.`<br>`X.`<br>`XX` | Tall shelf with braces |
|  |  |  | `v3` | `X` | `XX` | `XXX` | `XXX`<br>`.X.` | Counter with drawers |
|  |  |  | `v4` | `X` | `X`<br>`X` | `.X`<br>`XX` | `.XX`<br>`XX.` | Crates locked together |
| `storage_missile` | Holds 2, 4, 6, 8 missiles | 1, 2, 3, 4 | `v1` | `X` | `XX` | `XX`<br>`X.` | `XX`<br>`XX` | Armored block with hazard strips |
|  |  |  | `v2` | `X` | `XX` | `XXX` | `XXX`<br>`.X.` | Long rack with its hoist |
| `storage_drone` | Holds 1, 2, 3, 4 drones | 1, 2, 3, 4 | `v1` | `X` | `XX` | `XX`<br>`X.` | `XX`<br>`XX` | Docks in a square frame |
|  |  |  | `v2` | `X` | `X`<br>`X` | `X`<br>`X`<br>`X` | `X.`<br>`X.`<br>`XX` | Docks along a wall |
| `hull_reinforcement` | Absorbs part of the damage from outside | 1, 2, 3, 4 + 1, 2, 3, 4 in space | `v1` | `O`<br>`X` | `OO`<br>`XX` | `OOO`<br>`XXX` | `OOOO`<br>`XXXX` | One long armored slab on springs |

**Geometries.** The same component exists in several geometries (only one for the reinforcement), numbered `v1`, `v2`..., each a different machine with its own shapes, one per tier.
- **At the same tier, all geometries of a component take the same number of tiles**, inside the ship and in space, and have the same number of slots or charges, so that no offer is better than another. Only the shape differs. `art/build.py` refuses a geometry that breaks this rule.
- The T4 shapes of a component are all different. In the lower tiers, two geometries can have the same shape, since there are few shapes of 1 to 3 tiles.
- At the same tier, they have the same price and the same effect, slots included **(proposal)**.
- The shop offers one geometry at random **(proposal)**, so the player adapts the ship to what is found.

"Nerve" is the name of command and technical machines: the ship's nervous system.

**Storage.** A slot of the ordinary storage holds any item, spare weapons included. Two storages are specialized: one for missiles, one for drones. Their places have the shape of the item and hold nothing else.
- **The capacity grows with the size**: each tile holds 4 ordinary slots, 2 missiles or 1 drone, from 1 tile in T1 to 4 tiles in T4. Every place is open: there are no closed slots.
- A stored component takes one slot, whatever its size, and does not work until it is placed.
- Missiles and drones can also go in ordinary storage **(proposal)**.
- When a storage is destroyed, its content is lost.

- **Places fill one by one**: one item, one more image. Never tile by tile.

**Life support.** Oxygen generators, infirmaries and fire extinguishers work all the time and store nothing. The first adds to the oxygen production of the ship, a value shared by the whole ship. The two others act on effect tiles.

**Effect tiles.** Beside the tiles in the ship and in space, some components have effect tiles: the tiles around them where they act. They are not occupied, and anything can be built there.
- The area grows with the tier: up to 1 tile away in T1, 2 in T2, 3 in T3, and **the whole ship in T4**. The distance is counted from side to side, not diagonally.
- The tiles of the component itself are also affected.
- Infirmaries heal the crew there; fire extinguishers put out fires there.
- The number of effect tiles changes a little with the shape (18 or 20 in T2, 36 or 39 in T3) **(proposal)**.

**Energy.** Reactors feed one reserve for the whole ship, which the player shares between components. A reactor is off or on, with nothing in between. Without energy, a component stops.

## 5. Art direction: "Bottled Starlight"

**Steampunk and cartoon.** The stars are dying, so people burn what is left of them: bottled starlight, in patched-up boilers. The ship is a warm, noisy, lovable machine lost in a cold galaxy.

### The five rules

1. **Thick ink.** A very thick dark brown outline `#2A1A1F`, medium lines inside. Never pure black.
2. **Chunky toys.** Few parts, oversized: huge rivets, fat pipes, one gauge. No tiny details.
3. **Flat colors.** Two tones per color and small white highlights. No gradients, no realistic textures.
4. **Real machines, for a warship.** Each object has its place in a combat spaceship, seen from straight above, and is built from parts one could name: tanks, pipes, coils, valves, girders, nozzles. No abstract symbol, no solid colored background: the floor shows around and between the parts.
5. **Metal tells the tier, paint tells the family.** Energy shows through glass, which goes dark without power.

### Silhouettes: massive machines, one clear feature

One big object per machine, recognizable when the image is very small. What we take from other games:

| Game | What we take |
|---|---|
| *Galaxy Trucker* | Real, chunky objects: big battery cells, a corkscrew coil on a squat cannon, a dome held by metal claws |
| *FTL* | Compact weapons whose tip tells what they fire |
| *Space Haven* | Lying drums with ribs, vents, machines set in heavy housings |
| *The Last Starship* | A glowing reactor vessel in an armored block, warning stripes on the decks |

Most machines are a **casing**: a thick painted housing that follows the shape, with cut corners, a metal edge, and dark bays where the parts are visible. No thin parts scattered over the floor, no row of identical circles.

- **Ion cannons** are a corkscrew coil that ends in a cyan crystal between two prongs; dynamos or a turbine in the casing.
- **Lasers** are red jackets with metal bands, a metal barrel and a ruby tip. Like ion cannons, they are wide at the back and end in a sharp point at the front.
- **Missile launchers** are thick lying tubes. Seen from above, a cylinder is a plain rectangle: a flat metal collar at the front, metal bands, no mouth and no hole.
- **Engines** are thick blocks with turbines, in the ship, and large metal nozzles in space, one per tile, from 1 to 4; the flames, which end in a point, are separate images.
- **Drone bays** are casings with a launch runway toward the front and closed hangar doors.
- **Reactors** show a green vessel or ring, dark when off and glowing when on; **batteries** show their cells and how full they are.
- **Shield generators** show glowing cyan glass: dome in claws, curved emitters or hexagonal cells.
- **Oxygen generators** show turbines, pale blue bubbles or plants, **infirmaries** show beds, a white cross and a heartbeat, **fire extinguishers** show red bottles, a rolled hose and a sprinkler.
- **Storages** are full frames with visible slots. Spare ammunition is only there, never on a weapon.

### Signs: what the machine does

A round enamel sign in a metal ring of the tier, on a solid part of the machine. It has the same color and symbol in every tier and geometry, and there is one per machine (two on the longest battery). It is painted, never a light, and nothing hides it.

| Sign | Look | On |
|---|---|---|
| `energy` | Yellow lightning on dark violet | Batteries |
| `radioactivity` | Black trefoil on yellow | Reactors |
| `shield` | Cyan shield on dark blue | Shield generators |
| `fire` | Orange flame on dark red | Fire extinguishers |
| `health` | Pink heart with a white cross, on white | Infirmaries |
| `oxygen` | White O2 on blue | Oxygen generators |
| `laser` | Red beam on cream | Lasers |

### Families: one dominant color

The body of a machine is painted in the color of its family, in every tier. It must be recognized at first sight, without reading the shape. **Command machines are the exception: the metal of the tier dominates**, and violet is only an accent.

| Family | Color | Signature |
|---|---|---|
| `weapon` | Red | Barrels and tubes |
| `power` | Green | Glowing rods, liquid and plasma |
| `shield` | Cyan blue | Glowing glass |
| `thruster` | Orange | Turbines, exhausts, fire |
| `life` | Pink **(proposal)** | Air, plants, beds, white cross, red bottles |
| `nerve` | Metal of the tier, violet edge and glass | Desks, screens, dishes, keyboards |
| `storage` | Royal blue frame | Visible slots |
| `hull`, walls, doors | Bare metal of the tier | Thick plates |

Ion weapons are red like the other weapons; only their crystal is cyan, because they act on shields.

### Tiers: one metal and different parts

| Tier | Metal | Details | How the object changes |
|---|---|---|---|
| T1 | **Copper** `#C96C3C` | Green patina | Small, few parts, a repair plate, worn paint. Complete: nothing missing or closed |
| T2 | **Silver** `#BEC8D9` | Clean, polished | Larger, clean |
| T3 | **Gold** `#F5B92E` | Strong glow | More and larger parts, gauges |
| T4 legendary | **Obsidian** `#2B2538` | Sharp facets, pale starlight threads | A captured star at work, constellations inlaid in the glass |

- The metal of the tier is on the edges, bands, bolts, rings and coils of painted machines, and on the whole body of storages, reinforcements, walls and doors. It never appears in another tier.
- Each object file draws its own four tiers. A higher tier has other parts, not only another metal.
- **Objects grow with the tier**: at least one more tile each time (section 4), and each new tile holds a new part of the machine or more places. Never draw a closed or unusable place to show a low tier: make the object smaller. Walls and doors keep their size, because they must line up.
- **The gun of a weapon also gets longer and thicker**, because it does more damage. The number of guns stays the same, because it does not fire more shots. Drone bays are the exception: one hangar door per drone, from 1 to 4. Engines too: one nozzle per tile in space, from 1 to 4.
- The paint color and the main part stay the same in every tier, so that the object remains recognizable.
- How legendary objects are found (quests, bosses, rare offers) is not decided.

### Contrast with the enemy (proposal)

The robots that drain the stars are the opposite: smooth, geometric, dark, silent, with no rivets, no visible ink details and one cold white light.

### Information on screen

| Information | Shown by |
|---|---|
| Family | Paint color and shape |
| Tier | Metal |
| Energy used | Small round lamps, one per unit, lit or dark |
| No power | Glass dark, colors faded |
| Turned off by an ion shot | Cyan sparks |
| Damaged, on fire, breached | Cracks, flames, hole showing space |

### Everything is drawn empty

An object is drawn empty and still. What fills, empties or moves is a **separate image**, linked in the JSON with its place, so that the game can show it, hide it, or animate it.

| Kind | Where |
|---|---|
| `charge` | Battery cells, small glasses and hexagons of the shields |
| `dome`, `emitter` | Light of the shields: center, and one charge per emitter |
| `crate`, `missile`, `drone` | Storage slots, a crate stands for any item |
| `flame`, `spark` | Engines, tip of the ion cannons |

**Levels.** Batteries, shields and all storages also have one full image per level, from empty (`n0`) to full. Their content is made of **charges that are counted**, never of a percentage or a brighter light:
- One level per charge: 6 battery cells give `n0` to `n6`. A charge is there or not, never half full.
- `dome` is not a charge: it lights up as soon as there is one charge.
- **Reactors have no levels**: two images, `off` and `on`.
- **Weapons and engines have no charges**: their only separate parts are sparks and flames. A **weapon** must not even suggest a charge: no cell, no lit glass, no gauge, no row of lights, no slot, no visible ammunition or drone. It is a solid machine, whose legendary version has stars inlaid in the metal and a solid crystal.
- **Life support does not fill either**: oxygen generators, infirmaries and fire extinguishers have a permanent effect. They are drawn running, in a single image, with no parts.

Small lamps and round glasses that only give the color of the family stay in the drawing.

### Balance between family and tier

Both must be read at first sight, and neither may hide the other.

- **About 60% family paint**: the casing, the drums, the jackets of the guns.
- **About 25% tier metal**: always a continuous edge around the casing, plus one or two large parts (coil, barrel, ribs, claws, blades).
- **About 15% light and dark**: glowing glass, dark bays, gauges.
- When worn paint looks like the metal (orange and copper), change the paint: see `WORN_BODY` in the kit.
- Exceptions, where the tier dominates: command machines (metal body, violet edge, screens and leather), and storages, reinforcements, walls and doors (bare metal).

## 6. Image sizes

| Element | Final size |
|---|---|
| Tile | 128x128 px |
| Component | 128 px per tile, minus 32 px, for each side of its rectangle: 96, 224 or 352 px, and 480 px for the widest engines and reinforcements |
| Wall, door | 128x32 px, centered on the side of the tile |

- A separate part has its own size, given in the JSON. A flame can go beyond the square of its engine.
- 16 px of floor stay visible around each component. The tiles outside its shape stay fully transparent.
- Every image has a transparent background.
- Every ordinary storage slot is 36x36 px, so that any item fits. Slot positions are in the JSON (`parts`).
- Light comes from straight above, with no cast shadows, so that components can be rotated.
- Order, bottom to top: floor, component, walls and doors, damage, information, shots.

## 7. Component data

`art/build.py` writes one JSON file per object and tier in `art/output/`. For now it only says what the object is, which tiles it takes, which separate parts go on it, and its stages. Prices, energy and the strength of effects will be added later.

**File names** say everything: `power_battery_v1_t2_n3.png` is the battery, geometry `v1`, tier 2, level 3.

| Part of the name | Meaning |
|---|---|
| `v1`, `v2`... | Version (geometry) |
| `t1` to `t4` | Tier |
| `n0`, `n1`... | Filling level: number of charges or items. Only for batteries, shields and storages |
| `off`, `on` | State of a reactor |
| `charge`, `flame`... | Separate part |

```json
{
  "id": "hull_reinforcement_v1_t1",
  "image": "hull_reinforcement_v1_t1.png",
  "component": "hull_reinforcement",
  "geometry": "v1",
  "tier": 1,
  "name": "Reinforcement",
  "size": [1, 2],
  "tiles": [
    { "x": 0, "y": 0, "type": "space" },
    { "x": 0, "y": 1, "type": "ship" }
  ]
}
```

- `size` is the width and height in tiles, before rotation.
- `type`: `ship` needs a floor tile, `space` needs empty space, `effect` is a tile where the component acts, without taking it. Effect tiles are counted from the same corner, so `x` and `y` can be negative.
- `effect` says what the component does, for those that have effect tiles. In T4, `area` is `ship` and there is no list of tiles. The build makes it from `range` in `properties.json`, one value per tier:

```json
"effect": { "does": "Heals the crew", "area": "tiles", "range": 2 }
"effect": { "does": "Heals the crew", "area": "ship" }
```

- `parts` lists the separate images, when there are any:

```json
"parts": [
  { "kind": "charge", "image": "power_battery_v1_t2_charge.png", "size": [20, 34],
    "at": [{ "x": 34, "y": 48, "rotation": 0 }, { "x": 62, "y": 48, "rotation": 0 }] },
  { "kind": "crate", "image": "crate.png", "size": [32, 32],
    "at": [{ "x": 28, "y": 28, "rotation": 0 }] }
]
```

  - `at` has one entry per copy. `x`, `y` is the center of the part, in pixels from the top-left corner of the component image, before the component is rotated. `rotation` is in degrees, clockwise.
  - In an ordinary storage, the crate stands for any item. The game can draw the item itself instead, at the same place, in a slot of 36x36 px.
  - Parts are drawn above the component, in the order of the list.
- `stages` lists the full images, from empty to full, for the machines that fill. `count` is the number of charges, or of items in a storage. `image` is the empty one. The game can show a level, or place the `parts` itself, for example to animate them. A reactor has `states` instead:

```json
"stages": [
  { "count": 0, "image": "power_battery_v1_t1_n0.png" },
  { "count": 1, "image": "power_battery_v1_t1_n1.png" },
  { "count": 2, "image": "power_battery_v1_t1_n2.png" }
]
"states": { "off": "power_reactor_v1_t1_off.png", "on": "power_reactor_v1_t1_on.png" }
```

- Walls, doors and shots have no geometry and no tiles.
- Any field added to `art/objects/<component>/properties.json` is copied into the JSON files of this component.

### The ship in the save file

```json
{
  "tiles": [
    { "position": [4, 2], "integrity": 3, "states": [] },
    { "position": [4, 3], "integrity": 3, "states": ["fire"] }
  ],
  "components": [
    { "id": "weapon_laser_v1_t1", "position": [3, 2], "rotation": 0 },
    { "id": "storage_v4_t1", "position": [6, 2], "rotation": 0,
      "items": [{ "id": "rocket", "count": 5 }, { "id": "weapon_ion_v2_t2" }, null, null] }
  ],
  "upgrades": [
    { "type": "door", "tier": 2, "position": [4, 3], "side": "south", "integrity": 2 }
  ]
}
```

- `position` of a component is the top-left tile of its square, after rotation, even if that tile is free.
- An upgrade between two tiles is stored once only.
- The game ignores unknown fields and gives missing ones a default value, so adding a property later breaks nothing.

## 8. Open questions

1. Can the player sell or move a component, and at what price?
2. Can a component be upgraded from T1 to T2, or only replaced? An upgrade needs more tiles.
3. Does the price of a new tile rise with the size of the ship?
4. Do walls and closed doors stop effect tiles? What happens when the ship lacks oxygen? Does rest need a component?
5. Does a damaged tile weaken its component before it is destroyed?
6. How does the player find legendary components?
7. Should some geometries change the rules (for example the twin laser `v3` that hits two tiles side by side), and not only the shape?
8. Can the parts of a component that are in space (tip of a weapon, exhaust) be hit, and do they have their own integrity?
9. Do the drones in storage replace those that are lost?
