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
2. A component needs every tile of its shape to be free. The empty tiles of its square can hold anything else. It can be rotated by 90°, except engines, which always face the stern.
3. A component that is bought is placed on the ship, or kept in free storage slots (section 4). With neither, the player must enlarge the ship or give up the offer.
4. Crew can walk on every tile, including those with a component **(proposal)**.
5. The ship always has one Bridge. A tile no longer connected to it, side by side, loses power **(proposal)**.
6. Each tile has its own integrity. At zero, it is destroyed and leaves empty space.
7. A component stops working when one of its tiles is destroyed **(proposal)**.

**What makes the layout matter**
- Rockets only hit **outer tiles**: what is placed at the edge is exposed.
- Lasers hit several tiles in a line: grouping precious components is risky.
- Fire, air leaks and boarders spread between tiles that are not separated.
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

`X` is a tile taken by the component, `.` a tile left free. Rows go from the front of the ship to the back. The shape is the same in every tier.

| Component | Shape | Tiles | Function |
|---|---|---|---|
| `weapon_ion` | `.X.`<br>`XXX` | 4 | Turns off shields and components |
| `weapon_laser` | `.X.`<br>`.X.`<br>`XXX` | 5 | Damages tiles and crew |
| `weapon_rocket` | `X.X`<br>`XXX` | 5 | Hits outer tiles through the shield |
| `weapon_drone_bay` | `.X.`<br>`XXX`<br>`X.X` | 6 | Launches 1 to 4 autonomous drones |
| `power_reactor` | `.X.`<br>`XXX`<br>`.X.` | 5 | Adds energy to the global reserve |
| `power_battery` | `X.`<br>`XX` | 3 | Temporary extra energy |
| `shield_generator` | `XXX`<br>`XXX`<br>`XXX` | 9 | 1 to 4 shield levels |
| `thruster_engine` | `X`<br>`X`<br>`X` | 3 | Charges the jump, helps escape |
| `thruster_maneuver` | `X` | 1 | Helps avoid shots |
| `nerve_bridge` | `XXX`<br>`.X.` | 4 | Controls the ship; unique, present from the start |
| `nerve_sensors` | `XX`<br>`XX` | 4 | Reveals the enemy ship and the map |
| `nerve_hacking` | `X.`<br>`X.`<br>`XX` | 4 | Disrupts an enemy component |
| `nerve_engineering` | `XXX`<br>`X.X` | 5 | Speeds up repairs |
| `storage_chest` | `X` | 1 | 4 storage slots |
| `storage_cabinet` | `X`<br>`X` | 2 | 8 storage slots |
| `storage_carousel` | `XX`<br>`XX` | 4 | 15 storage slots |
| `storage_rack` | `X..`<br>`X..`<br>`XXX` | 5 | 28 storage slots |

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
| `power` | Green `#4CCB5A` | Circles, cylinders | Glowing rods and liquid, copper magnets |
| `shield` | Cyan `#35C9EE` | Hexagon | Glass dome, Tesla towers |
| `thruster` | Orange `#FF7A2E` | Bells, tanks | Nozzles, fuel tanks, fire |
| `nerve` | Violet `#8E5BEF` | Furniture and instruments | Violet only on screens, lamps and the pilot seat |
| `storage` | Royal blue `#3B63D6` | Varied | Visible wooden slots |

Cyan is also used by ion weapons, because they act on shields.

### Tiers: one metal and different parts

| Tier | Metal | How the object changes |
|---|---|---|
| T1 | Rusty iron | Few parts, some broken or missing, repair plates, worn paint |
| T2 | Polished steel, copper | The complete machine |
| T3 | Gold, red copper | More and larger parts, gauges, strong glow |
| T4 legendary | Night-blue metal, gold | A captured star at work, constellations inlaid in the metal |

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
- Every storage slot is 36x36 px, so that any item fits in any slot. Slot positions are listed in the storage files of `art/objects/`.
- Coils and thin trim are copper from T1 to T3, and gold in T4.
- Light comes from straight above, with no cast shadows, so that components can be rotated.
- Order, bottom to top: floor, component, walls and doors, damage, information, shots.

## 7. Component data

One file per component and tier, never modified during a run.

```json
{
  "schema_version": 1,
  "id": "weapon_laser_t1",
  "name": "Rusty Laser",
  "category": "weapon",
  "tier": 1,
  "shape": [".X.", ".X.", "XXX"],
  "rotation": "free",
  "price": 40,
  "energy": -1,
  "crew_slots": 1,
  "props": { "type": "laser", "cooldown": 5, "power": 2, "tiles_hit": 1 },
  "art": "weapon_laser_t1.png"
}
```

| Field | Values |
|---|---|
| `tier` | 1 to 4; 4 is legendary |
| `shape` | One text per row of tiles, before rotation: `X` taken, `.` free. 3x3 at most |
| `rotation` | `free` or `fixed` |
| `energy` | Negative when used, positive when produced |
| `props` | Specific to the category |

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
    { "id": "weapon_laser_t1", "position": [3, 2], "rotation": 0 },
    { "id": "storage_chest_t1", "position": [6, 2], "rotation": 0,
      "items": [{ "id": "rocket", "count": 5 }, { "id": "weapon_ion_t2" }, null, null] }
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
