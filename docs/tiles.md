# Ship: tiles, components and art direction

Reference for ship building, art direction and component data. General context: [project.md](project.md). Combat rules: [weapons.md](weapons.md). Producing images: [art guide](../art/README.md).

Rules without a mark are decided. **(proposal)** marks what is not decided by the team yet. All numbers are placeholders until balancing.

## 1. Principles

| Word | Meaning |
|---|---|
| **Tile** | One white square of floor. All tiles are identical: corridors and living spaces are just tiles |
| **Component** | A weapon or technical machine placed on several tiles, in a shape cut out of a square of 3x3 tiles at most |
| **Upgrade** | A wall, door or reinforcement placed on the side of a tile |

- The player buys tiles to enlarge the ship, then buys components to fill it.
- **There is no matching puzzle.** Any component fits next to any other.
- Only two things limit the ship: **space** and **money**.
- **Nothing can be reserved in a shop.** Offers change at each jump, and what was not bought is lost.

## 2. Building rules

1. A new tile shares at least one side with the ship.
2. A component needs every tile of its shape to be free. Engines and maneuvering thrusters are different: **one tile is inside the ship, the others hang in empty space**, where there is no floor. Nothing can be built in these tiles, nor right behind a nozzle **(proposal)**. The empty tiles of its square can hold anything else. It can be rotated by 90°, except engines, which always face the stern.
3. A component that is bought is placed on the ship, or kept in free storage slots (section 4). With neither, the player must enlarge the ship or give up the offer.
4. Crew can walk on every tile, including those with a component **(proposal)**.
5. The ship always has one Bridge. A tile no longer connected to it, side by side, loses power **(proposal)**.
6. Each tile has its own integrity. At zero, it is destroyed and leaves empty space.
7. A component stops working when one of its tiles is destroyed **(proposal)**.

**What makes the layout matter**
- Rockets only hit **outer tiles**: what is placed at the edge is exposed.
- Lasers hit several tiles in a line: grouping precious components is risky.
- Fire, air leaks and boarders spread between tiles that are not separated.
- Thrusters need the edge of the ship: a straight stern, a corner or a narrow part, depending on their geometry.
- Components have irregular shapes (cross, T, L, U): fitting them together saves space, and leaves useful gaps for corridors, crew and small components.

## 3. Walls, doors and reinforcements

All three exist in T1, T2, T3 and T4 (legendary). A higher tier resists more damage. By default, tiles are open to each other and the outside of the ship is a plain hull.

| Upgrade | Where | Effect |
|---|---|---|
| Wall | Between two tiles | Blocks fire, air leaks, boarders and crew |
| Door | Between two tiles | Blocks fire, air leaks and boarders while closed; crew can pass |
| Reinforcement | On a side facing space | Absorbs part of the damage from outside |

A side holds one upgrade at most. None can be placed inside the area of a component. A wall is stronger than a door of the same tier **(proposal)**.

A **zone** is a group of tiles with no wall or closed door between them: a disaster stays inside its zone until something breaks.

## 4. Components

`X` is a tile inside the ship, `O` a tile in empty space, `.` a tile left free. Rows go from the front of the ship to the back. The shape of a geometry is the same in every tier.

| Component | Function | Tiles | Geometry | Shape | Idea |
|---|---|---|---|---|---|
| `weapon_ion` | Turns off shields and components | 4 | `v1_cannon` | `.X.`<br>`XXX` | Standard cannon between two banks of capacitors |
|  |  |  | `v2_lance` | `X.`<br>`X.`<br>`XX` | Long accelerator, bank at its foot |
|  |  |  | `v3_storm` | `XX`<br>`XX` | Lightning gathers between four coils |
| `weapon_laser` | Damages tiles and crew | 5 | `v1_turret` | `.X.`<br>`.X.`<br>`XXX` | Standard turret |
|  |  |  | `v2_lance` | `X.`<br>`XX`<br>`XX` | Very long barrel with lenses, energy bank on its side |
|  |  |  | `v3_broadside` | `XXX`<br>`X.X` | Row of small guns, like an old warship |
| `weapon_rocket` | Hits outer tiles through the shield | 5 | `v1_pods` | `X.X`<br>`XXX` | Two pods around a control station |
|  |  |  | `v2_silo` | `XX`<br>`XX`<br>`X.` | Round plate and its loader |
|  |  |  | `v3_rail` | `X..`<br>`X..`<br>`XXX` | Big rocket on a track, spares at its foot |
| `weapon_drone_bay` | Launches 1 to 4 autonomous drones | 5 | `v1_hangar` | `X.X`<br>`XXX` | Two pads on each side of a tower |
|  |  |  | `v2_runway` | `X..`<br>`X..`<br>`XXX` | Straight strip along the hull, tower at its foot |
|  |  |  | `v3_nest` | `.X.`<br>`XXX`<br>`.X.` | One pad at the end of each arm |
| `power_reactor` | Adds energy to the global reserve | 5 | `v1_cross` | `.X.`<br>`XXX`<br>`.X.` | Vessel, magnets and cooling tanks |
|  |  |  | `v2_tokamak` | `XX`<br>`XX`<br>`X.` | Fusion ring and its injector |
|  |  |  | `v3_towers` | `X.X`<br>`XXX` | Vessel between two cooling towers |
| `power_battery` | Temporary extra energy | 3 | `v1_cells` | `X.`<br>`XX` | Three linked jars |
|  |  |  | `v2_voltaic_pile` | `X`<br>`X`<br>`X` | Long stack of discs |
| `shield_generator` | 1 to 4 shield levels | 5 | `v1_cross` | `.X.`<br>`XXX`<br>`.X.` | Dome and four towers |
|  |  |  | `v2_dome` | `XX`<br>`XX`<br>`X.` | Heavy dome and its control post |
|  |  |  | `v3_arc` | `XXX`<br>`X.X` | Arch that stands around a room |
| `thruster_engine` | Charges the jump, helps escape | 4 (1 in the ship) | `v1_long` | `XO`<br>`O.`<br>`O.` | Single long engine, fuel ball hanging on its side |
|  |  |  | `v2_twin` | `X.`<br>`OO`<br>`.O` | Two staggered nozzles, one shared fuel ball |
|  |  |  | `v3_cluster` | `.X.`<br>`OOO` | Three nozzles for a wide stern |
| `thruster_maneuver` | Helps avoid shots | 3 (1 in the ship) | `v1_corner` | `O.`<br>`XO` | Pushes in two directions, for a corner of the ship |
|  |  |  | `v2_lateral` | `OXO` | Pushes left and right |
| `nerve_bridge` | Controls the ship; unique, present from the start | 4 | `v1_helm` | `XXX`<br>`.X.` | Wide desk and its seat |
|  |  |  | `v2_cockpit` | `X.`<br>`X.`<br>`XX` | Narrow, map table at the back |
|  |  |  | `v3_command` | `XX`<br>`XX` | Two seats side by side |
| `nerve_sensors` | Reveals the enemy ship and the map | 4 | `v1_dish` | `XX`<br>`XX` | Large radar dish |
|  |  |  | `v2_telescope` | `X.`<br>`X.`<br>`XX` | Long tube and its observer's desk |
|  |  |  | `v3_array` | `XXX`<br>`.X.` | Three small dishes and their motor |
| `nerve_hacking` | Disrupts an enemy component | 4 | `v1_mainframe` | `X.`<br>`X.`<br>`XX` | Computer tower with a desk |
|  |  |  | `v2_cipher` | `XX`<br>`XX` | Giant coding typewriter |
|  |  |  | `v3_console` | `XXX`<br>`.X.` | Long console and its keyboard |
| `nerve_engineering` | Speeds up repairs | 5 | `v1_horseshoe` | `XXX`<br>`X.X` | Bench on three sides |
|  |  |  | `v2_bench` | `XXX`<br>`X..`<br>`X..` | Bench that follows a corner |
|  |  |  | `v3_forge` | `.X.`<br>`XXX`<br>`.X.` | Furnace, anvil, water, coal and bellows |
| `storage` | Holds any item, 16 slots | 4 | `v1_carousel` | `XX`<br>`XX` | Rotating drum |
|  |  |  | `v2_rack` | `X.`<br>`X.`<br>`XX` | Shelf for the angle of a room |
|  |  |  | `v3_shelf` | `XXX`<br>`.X.` | Counter against a wall |
|  |  |  | `v4_chests` | `.XX`<br>`XX.` | Four chests lashed together |

**Geometries.** The same component exists in several geometries, numbered `v1`, `v2`..., each a different machine with its own shape.
- **All geometries of a component take the same number of tiles**, inside the ship and in space, in every tier, so that no offer is better than another. Only the shape differs. `art/build.py` refuses a geometry that breaks this rule, or two geometries with the same shape.
- At the same tier, they have the same price and the same effect, slots included **(proposal)**.
- The shop offers one geometry at random **(proposal)**, so the player adapts the ship to what is found.

"Nerve" is the name of command and technical machines: the ship's nervous system.

**Storage.** All storage works the same way: a slot holds any item. There is no storage reserved for weapons; a spare weapon is simply an item in a slot. **(proposal)**
- A stored component takes one slot, whatever its size, and does not work until it is placed.
- Rockets and other resources stack in a slot.
- When a storage is destroyed, its content is lost.

**Energy.** Reactors feed one reserve for the whole ship, which the player shares between components. Without energy, a component stops.

## 5. Art direction: "Bottled Starlight"

**Steampunk and cartoon.** The stars are dying, so people burn what is left of them: bottled starlight, in patched-up boilers. The ship is a warm, noisy, lovable machine lost in a cold galaxy.

### The five rules

1. **Thick ink.** A very thick dark brown outline `#2A1A1F`, medium lines inside. Never pure black.
2. **Chunky toys.** Few parts, oversized: huge rivets, fat pipes, one gauge. No tiny details.
3. **Flat colors.** Two tones per color and small white highlights. No gradients, no realistic textures.
4. **Real machines.** Each object is built from parts one could name: tanks, pipes, coils, valves, girders, nozzles. No abstract symbol, no solid colored background: the floor shows around and between the parts.
5. **Metal tells the tier, paint tells the family.** Energy shows through glass, which goes dark without power.

### Families: one shape, one color

| Family | Color | Shape | Signature |
|---|---|---|---|
| `weapon` | Crimson `#E0393E` | Armored, cut corners | Barrels, tubes, swivel mounts |
| `power` | Green `#4CCB5A` | Circles, cylinders | Glowing rods and liquid, wound magnets |
| `shield` | Cyan `#35C9EE` | Hexagon | Glass dome, Tesla towers |
| `thruster` | Orange `#FF7A2E` | Bells, tanks | Nozzles, fuel tanks, fire |
| `nerve` | Violet `#8E5BEF` | Furniture and instruments | Violet only on screens, lamps and the pilot seat |
| `storage` | Royal blue `#3B63D6` | Varied | Visible slots |

Cyan is also used by ion weapons, because they act on shields.

### Tiers: one metal and different parts

| Tier | Metal | Details | How the object changes |
|---|---|---|---|
| T1 | **Copper** `#C96C3C` | Green patina, dark iron bolts | Few parts, some broken or missing, repair plates, worn paint |
| T2 | **Silver** `#BEC8D9` | Gunmetal bolts | The complete machine |
| T3 | **Gold** `#F5B92E` | Bronze bolts, strong glow | More and larger parts, gauges |
| T4 legendary | **Obsidian** `#2B2538` | Sharp facets, pale starlight threads | A captured star at work, constellations inlaid in the glass |

- The metal of a tier never appears in another one, not even on small parts. Large coils are in the metal of the tier.
- Each object file draws its own four tiers. A higher tier has other parts, not only another metal.
- The shape, in tiles, and the paint color stay the same in every tier, so that the object remains recognizable.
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

## 6. Image sizes

| Element | Final size |
|---|---|
| Tile | 128x128 px |
| Component | 128 px per tile, minus 32 px, for each side of its square: 96, 224 or 352 px |
| Wall, door, reinforcement | 128x32 px, centered on the side of the tile |

- 16 px of floor stay visible around each component. The tiles outside its shape stay fully transparent.
- Every image has a transparent background.
- Every storage slot is 36x36 px, so that any item fits in any slot. Slot positions are in the JSON of each storage.
- Light comes from straight above, with no cast shadows, so that components can be rotated.
- Order, bottom to top: floor, component, walls and doors, damage, information, shots.

## 7. Component data

`art/build.py` writes one JSON file per image, with the same name, in `art/output/`. They are never modified during a run. Prices, energy and effects come from `art/objects/<component>/properties.json`; all their values are placeholders until balancing.

```json
{
  "schema_version": 1,
  "id": "thruster_engine_v3_cluster_t1",
  "name": "Engine",
  "category": "thruster",
  "function": "Charges the jump, helps escape",
  "component": "thruster_engine",
  "geometry": "v3_cluster",
  "tier": 1,
  "metal": "copper",
  "legendary": false,
  "image": {
    "file": "thruster_engine_v3_cluster_t1.png",
    "size": [352, 224],
    "offset": [16, 16]
  },
  "placement": {
    "size": [3, 2],
    "shape": [".X.", "OOO"],
    "tiles": [
      {"position": [1, 0], "where": "ship"},
      {"position": [0, 1], "where": "space"},
      {"position": [1, 1], "where": "space"},
      {"position": [2, 1], "where": "space"}
    ],
    "rotation": "fixed",
    "exhaust": [
      {"position": [0, 1], "side": "south"},
      {"position": [1, 1], "side": "south"},
      {"position": [2, 1], "side": "south"}
    ]
  },
  "unique": false,
  "price": 50,
  "energy": -1,
  "props": {"jump_charge": 1, "evasion": 1}
}
```

| Field | Values |
|---|---|
| `component`, `geometry` | Names of the tables in section 4 |
| `tier`, `metal`, `legendary` | 1 to 4, and its metal; 4 is legendary |
| `image` | File, size in pixels, and offset from the top-left corner of the square |
| `placement.shape` | One text per row of tiles, before rotation. 3x3 at most |
| `placement.tiles` | Each tile taken, with `where`: `ship` needs a floor tile, `space` needs empty space |
| `placement.rotation` | `free` or `fixed` |
| `placement.exhaust` | Sides where fire comes out |
| `placement.on` | For walls, doors and reinforcements: where they are placed |
| `unique` | True when a ship can only have one |
| `energy` | Negative when used, positive when produced |
| `props` | Specific to the category |
| `slots`, `pads` | Center of each storage slot and landing pad, in pixels of the image |

| Category | `props` |
|---|---|
| `weapon` | See [weapons.md](weapons.md), section 8 |
| `power` | `burst` (battery only) |
| `shield` | `levels` |
| `thruster` | `evasion`, `jump_charge` |
| `nerve` | `effect`, `value` |
| `storage` | `slots` |

### The ship in the save file

```json
{
  "tiles": [
    { "position": [4, 2], "integrity": 3, "states": [] },
    { "position": [4, 3], "integrity": 3, "states": ["fire"] }
  ],
  "components": [
    { "id": "weapon_laser_v1_turret_t1", "position": [3, 2], "rotation": 0 },
    { "id": "storage_v4_chests_t1", "position": [6, 2], "rotation": 0,
      "items": [{ "id": "rocket", "count": 5 }, { "id": "weapon_ion_v2_lance_t2" }, null, null] }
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
2. Can a component be upgraded from T1 to T2, or only replaced?
3. Does the price of a new tile rise with the size of the ship?
4. Do crew healing and rest need a component, or do simple tiles suffice?
5. Does a damaged tile weaken its component before it is destroyed?
6. How does the player find legendary components?
7. Should some geometries change the rules (for example a laser `broadside` that hits tiles side by side), and not only the shape?
8. Can the parts of a thruster that hang in space be hit, and do they have their own integrity?
9. Should other components also need space, for example drone pads or long gun barrels?
