# Ship: tiles, components and art direction

Reference for ship building, art direction and component data. General context: [project.md](project.md). Combat rules: [weapons.md](weapons.md). Producing images: [art guide](../art/README.md).

Rules without a mark are decided. **(proposal)** marks what is not decided by the team yet. All numbers are placeholders until balancing.

## 1. Principles

| Word | Meaning |
|---|---|
| **Tile** | One white square of floor. All tiles are identical: corridors and living spaces are just tiles |
| **Component** | A weapon or technical machine placed on several tiles, in a shape cut out of a square of 3x3 tiles at most (up to 4 tiles wide for engines) |
| **Upgrade** | A wall or door placed on the side of a tile |

- The player buys tiles to enlarge the ship, then buys components to fill it.
- **There is no matching puzzle.** Any component fits next to any other.
- Only two things limit the ship: **space** and **money**.
- **Nothing can be reserved in a shop.** Offers change at each jump, and what was not bought is lost.

## 2. Building rules

1. A new tile shares at least one side with the ship. The ship, tips and nozzles included, stays inside a square yard of 26 x 26 tiles **(proposal)**.
2. A component needs every tile of its shape to be free. Two families stick out in empty space, where there is no floor. **Weapons** stand in the ship and only their tip, one tile, is in space. **Engines** also stand in the ship and only their nozzles, at the back, are in space: one nozzle per tile, and one more nozzle at each tier. Nothing can be built in the tiles in space, nor right behind a nozzle or in front of a gun **(proposal)**. The free tiles of a square can hold anything else. It can be rotated by 90°, except engines, which always face the stern.
3. A component that is bought is placed on the ship, or kept in free storage slots (section 4). With neither, the player must enlarge the ship or give up the offer.
4. Crew can walk on every tile, including those with a component **(proposal)**.
5. To fly, a ship needs at least an engine, a reactor, a battery, an oxygen generator, and its Bridge. It never has two Bridges. A tile no longer connected to it, side by side, loses power **(proposal)**.
6. Each tile has its own integrity. At zero, it is destroyed and leaves empty space.
7. A component stops working when one of its tiles is destroyed **(proposal)**.

**What makes the layout matter**
- Rockets only hit **outer tiles**: what is placed at the edge is exposed.
- Lasers hit several tiles in a line: grouping precious components is risky.
- Fire, air leaks and boarders spread between tiles that are not separated.
- Weapons and engines compete for the edge of the ship. Depending on their geometry, they need a straight edge, a corner or a tile that sticks out.
- Components have irregular shapes (cross, T, L, U): fitting them together saves space, and leaves useful gaps for corridors, crew and small components.

## 3. Walls and doors

Both exist in T1, T2, T3 and T4 (legendary). A higher tier resists more damage. By default, tiles are open to each other and the outside of the ship is a plain hull.

**The hull** is drawn automatically around the ship, on every side of a tile that faces space: a thick dark steel body with a bright edge, that sticks out 28 px in space. It gives the ship its silhouette **(proposal)**: a tapered front, armored flanks, a stern with its pipes. Each piece depends only on the tiles next to it, so a new tile changes nothing further away. Its shape gives no bonus and takes no place: a tile or a gun can always be built there. **A straight channel is cut in it for each gun**, 72 px wide, with nothing across its end, so that what is shot flies straight out. The hull is no deeper than the side of this channel (28 px): both line up, even in a slope. It is drawn under the components. **There is no hull in front of the nozzles of an engine**: it stops on each side, and only the thin edge of the floor remains.

**The player upgrades the hull of the whole ship at once**, from T1 to T4. It keeps its shape and only changes color: dark steel, silver, gold, amethyst. A better hull absorbs more of the damage from outside **(proposal)**.

| Image | Use |
|---|---|
| `hull_front`, `hull_flank`, `hull_back` | One side of a tile: front, left or right, stern. `hull_window` and `hull_vent` alternate with them |
| `hull` | The same, plain, beside the line of a gun |
| `hull_port`, `hull_slope_port`, `hull_notch_port` | The same side, slope or gap, with a straight channel for a gun |
| `hull_corner` | Corner that sticks out, cut at 45° |
| `hull_slope` | Hollow of a step, filled on one tile: a staircase becomes a straight slope |
| `hull_notch` | Gap one tile wide between two parts of the ship, plated |
| `hull_nose` | Prow, on a front of a single tile |
| `hull_fin` | Tail fin, on a rear corner with free space around it |
| `hull_end` | Where the hull stops, next to a nozzle |
| `hull_lip`, `hull_post` | Edge of the floor behind a nozzle, and its corners |

| Upgrade | Where | Effect |
|---|---|---|
| Wall | Between two tiles | Blocks fire, air leaks, boarders and crew |
| Door | Between two tiles | Blocks fire, air leaks and boarders while closed; crew can pass |

**Pillars** (`wall_post`) stand where walls and doors end, turn, cross or change tier, and on each side of a door. The game adds them, in the best metal of what they join.

A side holds one upgrade at most. None can be placed inside the area of a component. A wall is stronger than a door of the same tier **(proposal)**.

A **zone** is a group of tiles with no wall or closed door between them: a disaster stays inside its zone until something breaks.

## 4. Components

**A component gets larger with its tier: at least one more tile at each tier.** A better machine is stronger, but takes more room.

"Tiles" gives the tiles in the ship, from T1 to T4. The shape of every version is visible in the game (Development, Assets), and written in `art/objects/`.

| Component | Function | Tiles | Versions | Machines |
|---|---|---|---|---|
| `weapon_ion` | Turns off shields and components | 2, 3, 4, 5 + 1 in space | 15 | Squat cannon between dynamos; long lance; storm projector with a flat coil |
| `weapon_laser` | Damages tiles and crew | 2, 3, 4, 5 + 1 in space | 15 | Turret and radiators; sniper with focus rings; cooled cannon and pumps |
| `weapon_rocket` | Hits outer tiles through the shield | 2, 3, 4, 5 + 1 in space | 15 | Giant tube and dampers; very long tube and rams; mortar with a recoil spring |
| `weapon_drone_bay` | Launches 1 to 4 autonomous drones, one hangar each | 2, 3, 4, 5 + 1 in space | 15 | Runway and its hangars |
| `power_reactor` | Adds energy to the global reserve; off or on | 4, 5, 6, 7 | 8 | Vessel, magnets and drums; fusion ring; huge drum and cooling towers |
| `power_battery` | Temporary extra energy: 2, 4, 6, 8 charges | 1, 2, 3, 4 | 6 | Rack of short cells; very long cells |
| `shield_generator` | 1 to 4 shield levels, one charge each | 2, 3, 4, 5 | 11 | Dome and emitters; dome and converters; hexagonal cells |
| `thruster_engine` | Charges the jump, helps escape | 2, 3, 4, 5 + 1, 2, 3, 4 in space | 12 | Round nozzles; cooled engines; jet cylinders with square nozzles; magnetic coils with spikes |
| `life_oxygen` | Produces oxygen for the whole ship | 2, 3, 4, 5 | 11 | Turbine and bottles; glass column; greenhouse |
| `life_infirmary` | Heals the crew on its effect tiles | 2, 3, 4, 5 | 11 | Ward with beds; operating table; healing pod |
| `life_extinguisher` | Puts out fires on its effect tiles | 2, 3, 4, 5 | 11 | Fire station; water cannon; foam pump |
| `nerve_bridge` | Controls the ship; unique, present from the start | 2, 3, 4, 5 | 11 | Desk and its seat; command table; desk around the captain |
| `nerve_sensors` | Reveals the enemy ship and the map | 2, 3, 4, 5 | 11 | Large radar dish; long telescope; one dish per direction |
| `nerve_hacking` | Disrupts an enemy component | 2, 3, 4, 5 | 11 | Mainframe computer; giant coding typewriter; console |
| `storage` | Holds any item: 4, 8, 12, 16 slots | 1, 2, 3, 4 | 6 | Container with locking bars; shelf with braces; counter with drawers; crates locked together |
| `storage_missile` | Holds 2, 4, 6, 8 missiles | 1, 2, 3, 4 | 6 | Armored magazine; rack with its hoist |
| `storage_drone` | Holds 1, 2, 3, 4 drones | 1, 2, 3, 4 | 6 | Docks in one frame; docks locked together |

**Geometries.** The same component exists in many geometries, or versions, numbered `v1`, `v2`... A component has one to four machines, each used in several shapes.
- **At the same tier, all versions of a component take the same number of tiles**, inside the ship and in space, and have the same number of slots or charges, so that no offer is better than another. Only the shape and the machine differ.
- **Every sensible T4 shape exists once**, mirrored ones included, since a component can be rotated but not flipped. In T1 to T3 there are fewer possible shapes, so some versions look the same and only differ later.
- A higher tier of a version keeps the shape of the lower one when possible, with one more tile.
- `art/build.py` refuses absurd shapes:
  - The tiles in the ship hold together by their sides, and never enclose a free tile that nobody can reach.
  - A weapon has a single tile in space, straight in front of its gun, and no part of the machine is level with it or ahead of it.
  - All the nozzles of an engine point to the back, each right behind its own engine, with nothing behind it.
  - Other components have no tile in space.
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

- **Ion cannons** are a corkscrew coil that ends in a cyan crystal between two prongs; dynamos and transformers in the casing.
- **Lasers** are red jackets with metal bands, a metal barrel and a ruby tip. Like ion cannons, they are wide at the back and end in a sharp point at the front. **One gun per weapon**, never two heads on one tile.
- **Missile launchers** are thick lying tubes. Seen from above, a cylinder is a plain rectangle: a flat metal collar at the front, metal bands, no mouth and no hole.
- **Engines** are thick blocks with fuel tanks or a fuel pump, in the ship, and large metal nozzles in space, one per tile, from 1 to 4; the flames, which end in a point, are separate images.
- **Drone bays** are casings with a launch runway toward the front and closed hangar doors.
- **Reactors** show a green vessel or ring, dark when off and glowing when on; **batteries** show their cells and how full they are.
- **Shield generators** show glowing cyan glass: dome in claws, curved emitters or hexagonal cells.
- **Telescopes** lie flat and look forward: from above, a tube made of rectangles, whose lens is only a thin strip at the end. Radar dishes face up, so they are round.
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
| `ion` | Blue atom on cream | Ion cannons |
| `missile` | Red missile on cream | Missile launchers, missile storages |
| `drone` | Drone on cream | Drone bays, drone storages |
| `thrust` | Nozzle and its flame on cream | Engines |
| `command` | White ship's wheel on violet | Bridges |
| `hacking` | White open padlock on violet | Hacking stations |
| `sensors` | White waves on violet | Sensors |
| `crate` | Crate on blue | Ordinary storages |

Every component has one. On a storage of one tile, it is small and stays above the items.

### Families: one dominant color

The body of a machine is painted in the color of its family, in every tier. It must be recognized at first sight, without reading the shape. **Command machines are the exception: the metal of the tier dominates**, and violet is only an accent.

| Family | Color | Signature |
|---|---|---|
| `weapon` | Red | Barrels and tubes |
| `power` | Green | Glowing rods, liquid and plasma |
| `shield` | Cyan blue | Glowing glass |
| `thruster` | Orange | Fuel tanks, exhausts, fire |
| `life` | Pink **(proposal)** | Air, plants, beds, white cross, red bottles |
| `nerve` | Metal of the tier, violet edge and glass | Desks, screens, dishes, keyboards |
| `storage` | Royal blue frame | Visible slots |
| Walls, doors | Bare metal of the tier | Thick plates |
| Hull | Dark steel, silver, gold, then in T4 bright amethyst on an obsidian frame, because plain obsidian cannot be seen in space; bright edge, wine red stripe, cyan in T4 | Thick plates cut at 45°, windows, vents, prow, fins |

Ion weapons are red like the other weapons; only their crystal is cyan, because they act on shields.

### Tiers: one metal and different parts

| Tier | Metal | Details | How the object changes |
|---|---|---|---|
| T1 | **Copper** `#C96C3C` | Green patina | Small, few parts, a repair plate, worn paint. Complete: nothing missing or closed |
| T2 | **Silver** `#BEC8D9` | Clean, polished | Larger, clean |
| T3 | **Gold** `#F5B92E` | Strong glow | More and larger parts, gauges |
| T4 legendary | **Obsidian** `#2B2538` | Sharp facets, pale starlight threads | A captured star at work, constellations inlaid in the glass |

- The metal of the tier is on the edges, bands, bolts, rings and coils of painted machines, and on the whole body of storages, walls and doors. It never appears in another tier.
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
| On fire, breached, ionized | See-through image laid over the tile: flames, hole showing space, cyan lightning |

### Still image and moving parts

An object is drawn empty and still. What fills, empties or moves is a **separate image**, linked in the JSON with its place. The game puts the machine together: the main image alone has no fan, no plant and no charge.

| Kind | Where | Movement | When |
|---|---|---|---|
| `fan` | Oxygen generators only: a fan blows air | Turns | Always |
| `piston` | Pumps: cooling of the lasers and reactors, fuel, foam | Slides, one after the other | Trigger of the machine |
| `ram`, `recoil` | Missile launchers: ram that pushes the next missile, sleeve around the tube | Slides, jumps back | Shooting |
| `gear`, `wheel`, `arms` | Gear of the radar dish, hand wheel of the telescope, sprinklers | Turn | Trigger of the machine |
| `coil` | Winding of the ion cannons | Climbs | Shooting |
| `spark`, `crystal` | Tip of the ion cannons, ruby of the lasers | Blink, pulse | Visible when shooting |
| `chevron` | Runway of the drone bays | Light up one after the other | Launching |
| `flame` | Engines | Flickers | Visible when thrusting |
| `light` | Reactors, lens of the telescope | Pulses | Visible when powered, when scanning |
| `charge`, `emitter`, `dome` | Batteries, shields | Pulse | Visible by level |
| `bubble`, `plant`, `star` | Oxygen generators, healing pods | Rise, sway, pulse | Always |
| `trace` | Heartbeat of the infirmaries | Runs | Always |
| `sweep`, `orbit`, `helm` | Radars, dishes, ship's wheel | Turn, swings | Scanning |
| `claw` | Surgeon arms of the infirmaries | Swing | Always |
| `reel` | Fire hoses | Turns | Putting out a fire |
| `reel`, `lens`, `lamp` | Hacking stations | Turn, pulse, light up in sequence | Hacking |
| `crate`, `missile`, `drone` | Storage slots, a crate stands for any item | None | Visible by level |
| `cover` | Sign, collar or plate above a moving part | None | Always |

- One image that turns, fades or stretches is enough most of the time. A shape that changes (`coil`, `trace`, `fire`) is a strip of drawings.
- **A moving part does something real there**: no fan, wheel or ring that turns only for show.
- **Every machine has at least one moving part in each tier**, taken from its family. Storages are the exception.
- **Levels** are charges or items that are counted, never a percentage: a charge is there or not. `dome` is not a charge: it lights up with the first one.
- **Weapons and engines have no charges.** A weapon must not even suggest one: no cell, no lit glass, no gauge, no row of lights, no slot, no visible ammunition or drone. It is a solid machine, whose legendary version has stars inlaid in the metal and a solid crystal.

### Fire, breach, ionization

`fire`, `breached` and `ionized` are images of one tile, 128x128, to lay over the floor or over any machine. They have their own parts (flames, arcs). There is no damaged version of the objects.

### Balance between family and tier

Both must be read at first sight, and neither may hide the other.

- **About 60% family paint**: the casing, the drums, the jackets of the guns.
- **About 25% tier metal**: always a continuous edge around the casing, plus one or two large parts (coil, barrel, ribs, claws, blades).
- **About 15% light and dark**: glowing glass, dark bays, gauges.
- When worn paint looks like the metal (orange and copper), change the paint: see `WORN_BODY` in the kit.
- Exceptions, where the tier dominates: command machines (metal body, violet edge, screens and leather), and storages, walls and doors (bare metal).

## 6. Image sizes

| Element | Final size |
|---|---|
| Tile | 128x128 px |
| Component | 128 px per tile, minus 32 px, for each side of its rectangle: 96, 224 or 352 px, and 480 px for the widest engines |
| Wall, door | 128x32 px, centered on the side of the tile. The 20 px at each end can be hidden by a pillar |
| Pillar | 44x44 px, centered on the corner of the tiles |
| Side of the plain hull | 128x72 px, centered on the side of the tile, the outside at the top |
| Corners of the plain hull | Centered on the corner of the tiles. Corner: 72x72 px, ship at the bottom left. Fin: 224x224 px, ship at the top left, mirrored on the left side. End: 32x80 px, the outside at the top. Post: 32x32 px |
| Slope and gap of the plain hull | 176x176 px, centered on the tile in space. Slope: ship on the left and at the bottom. Gap: opening at the top |
| Prow | 256x224 px, centered on the front side of the tile |

- A separate part has its own size, given in the JSON. A flame can go beyond the square of its engine.
- 16 px of floor stay visible around each component. The tiles outside its shape stay fully transparent.
- Every image has a transparent background.
- Every ordinary storage slot is 36x36 px, so that any item fits. Slot positions are in the JSON (`parts`).
- Light comes from straight above, with no cast shadows, so that components can be rotated.
- Order, bottom to top: floor, plain hull, component, walls and doors, damage, information, shots.

## 7. Component data

`game/public/objects/catalog.json` describes every object and tier, one per line: what it is, which tiles it takes, which separate parts go on it, when they are visible and how they move. `art/build.py` writes it with the images, and `art/publish.py` sends them to the game. Each object also has its `family`; shared objects have `shared` as `component` and their name as `geometry`.

The rules are apart, in `game/src/data/components.json`, so that balancing never needs the images to be made again. For now there is only `effect`; prices and energy will come there.

**File names** say everything: `storage_v1_t2.png` is the storage, geometry `v1`, tier 2.

| Part of the name | Meaning |
|---|---|
| `v1`, `v2`... | Version (geometry) |
| `t1` to `t4` | Tier |
| `charge`, `flame`... | Separate part. `part_` at the start: shared by several objects |

```json
{
  "id": "weapon_laser_v2_t1",
  "image": "weapon_laser_v2_t1.png",
  "family": "weapon",
  "component": "weapon_laser",
  "geometry": "v2",
  "tier": 1,
  "name": "Laser",
  "size": [1, 3],
  "tiles": [
    { "x": 0, "y": 0, "type": "space" },
    { "x": 0, "y": 1, "type": "ship" },
    { "x": 0, "y": 2, "type": "ship" }
  ]
}
```

- `size` is the width and height in tiles, before rotation.
- `type`: `ship` needs a floor tile, `space` needs empty space.
- `effect`, in `components.json`, says what a component does around it, and how far for each tier: a number of tiles, or the whole ship. The game finds the effect tiles from it:

```json
"life_infirmary": { "effect": { "does": "Heals the crew", "range": [1, 2, 3, "ship"] } }
```

- `trigger` is what sets the machine in motion: `powered`, `shoot`, `launch`, `thrust`, `scan`, `hack`, `extinguish`, or `always`. The game starts and stops it. It comes from `properties.json`.
- `parts` lists the separate images, when there are any:

```json
"trigger": "shoot",
"parts": [
  { "kind": "piston", "image": "part_piston_t3.png", "size": [24, 42], "visible": "always",
    "animation": { "type": "slide", "trigger": "shoot", "period": 0.9, "distance": 11 },
    "at": [{ "x": 155, "y": 156, "rotation": 0, "phase": 0 }] },
  { "kind": "spark", "image": "part_spark_t3.png", "size": [70, 26], "visible": "shoot",
    "animation": { "type": "blink", "trigger": "shoot", "period": 0.3 },
    "at": [{ "x": 48, "y": 18, "rotation": 0 }] }
]
```

  - `at` has one entry per copy. `x`, `y` is the center of the part, in pixels from the top-left corner of the component image, before the component is rotated. `rotation` is in degrees, clockwise.
  - `visible`: `always`, the name of a trigger (only while it lasts), or `level`: when the number of charges or items reaches the `level` of the place.
  - `animation.trigger`: `always` for an endless movement, or the trigger that starts it. Without the trigger, the part stays still. No `animation`: it never moves.
  - `phase` (0 to 1), in `at`, shifts one copy in the loop.
  - Parts are drawn above the component, in the order of the list.
  - In an ordinary storage, the crate stands for any item. The game can draw the item itself instead, at the same place, in a slot of 36x36 px.

| `type` | Movement, in a loop of `period` seconds |
|---|---|
| `spin` | One turn, clockwise |
| `sway` | Swings `angle` degrees on each side |
| `pulse` | Opacity goes between the two values of `opacity` |
| `chase` | The same, one copy after the other, with their `phase` |
| `blink` | Appears and disappears by jerks |
| `flicker` | Length goes between the two values of `scale`; the top edge stays in place |
| `slide` | Goes back by `distance` px and returns, along its own rotation |
| `kick` | Jumps back by `distance` px, then returns slowly |
| `rise` | Goes up `distance` px, along its own rotation, fading in and out. `x`, `y` is the start |
| `frames` | The image is a strip of `count` drawings side by side; `size` is one of them |

- `levels` is the number of charges or items of a full machine.
- `overlay` marks the images to lay over a tile: `fire`, `breached`, `ionized`.
- The plain hull, walls, doors and shots have no geometry and no tiles.
- Any field added to `game/src/data/components.json` is a rule of this component, for all its versions.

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
    { "type": "door", "tier": 2, "position": [4, 3], "side": "south", "integrity": 2, "open": false }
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
7. Should some geometries change the rules, and not only the shape?
8. Can the parts of a component that are in space (tip of a weapon, exhaust) be hit, and do they have their own integrity?
9. Do the drones in storage replace those that are lost?
