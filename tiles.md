# Tiles: design and art reference

Basis for generating tile images and writing tile data. General context: [project.md](project.md).

Items marked **(proposal)** are not decided by the team yet. All numbers are placeholders until balancing.

## 1. Core decisions

| Topic | Decision |
|---|---|
| Grid | Square cells, top-down view, bow of the ship pointing up |
| Size | 1x1 only |
| Edges | Every edge is a plain ship part; an edge on the outside simply faces space |
| Assembly | Puzzle based on random connectors, added as a layer **(to be tested)** |
| Protection | Walls, doors and reinforcements (T1 to T3) are bought by the player and added as a layer |
| Energy | One global reserve for the ship; pipes are decorative |
| Images | Layered: only the central module is generated per tile, everything else is reusable |
| Style | Understated pixel art **(proposal)**, still an open question in project.md |

## 2. Connectors

Tiles have no built-in face types. When a tile is offered to the player, the game draws one connector at random for each of the 4 edges. The same laser can therefore have different connectors from one draw to the next.

| Connector | Look | Fits with |
|---|---|---|
| `single` | One lug | `single`, `universal` |
| `double` | Two lugs | `double`, `universal` |
| `universal` | Wide bar | `single`, `double`, `universal` |
| `none` | Bare edge | `none` only |

- **Two matching connectors** link the tiles: crew can pass.
- **Two bare edges** can touch, but do not link the tiles.
- **Any other contact** is forbidden.
- **Facing space**, everything is allowed.

### Drawing rules (proposal)

- Every tile gets at least one connector. Some subtypes require more (`min_connectors`).
- Higher tiers and quest rewards have better odds of `universal`.
- An edge on a clear side (section 3) is always `none`.

| Placeholder odds | `none` | `single` | `double` | `universal` |
|---|---|---|---|---|
| T1 | 35% | 30% | 25% | 10% |
| T2 | 30% | 25% | 25% | 20% |
| T3 | 25% | 20% | 20% | 35% |

### Adding the puzzle later

The puzzle can be switched on once the rest of the game works. This only requires three things from the start:

1. Tile images never show a connector.
2. Connectors are stored in the save file, not in the tile definition.
3. A single function in the code decides whether two edges are compatible.

The first prototype gives every edge a `universal` connector, except on clear sides.

## 3. In-game assembly rules

1. A new tile is linked to the ship by at least one pair of matching connectors.
2. All its other contacts are allowed by the table above.
3. A **clear side** (engine exhaust, gun muzzle, airlock) needs an empty line to the edge of the grid. No tile can be placed in that line later.
4. Tiles rotate by 90°, except those marked `fixed`. Main engines are fixed, with their exhaust toward the stern.
5. The ship has exactly one Bridge. It is the starting tile.
6. A tile no longer linked to the Bridge through connectors is `disconnected`: it loses power, and crew cannot reach it from the Bridge. A wall blocks crew but does not cut power.
7. A destroyed tile leaves an empty cell. The neighboring edges now face space.

### Player upgrades

Bought with resources and shown as overlays. Every upgrade exists in T1, T2 and T3. They never affect which tiles fit together, except for connector changes.

| Upgrade | Where | Effect | T1 / T2 / T3 (proposal) |
|---|---|---|---|
| Wall | On any edge between two tiles | Separates zones; crew cannot pass | Resists more damage and fire at each tier |
| Door | On a link between two tiles | Separates zones while closed; crew can pass | Resists more damage and boarders at each tier |
| Reinforcement | On an edge facing space | Protects the tile from outside damage | Absorbs more damage at each tier |
| Connector change | On any edge except a clear side or an existing link | Adds or replaces a connector; must still respect the table | Installs `single` / `double` / `universal` |

An edge holds either a wall or a door, not both.

### Zones (proposal)

Fire, air leaks and boarders move from tile to tile. What separates two tiles decides how fast:

| Between two tiles | Spread |
|---|---|
| Open link | Fast |
| Two bare edges (thin partition) | Slow for fire and air; boarders cannot pass |
| Closed door | Blocked until the door is destroyed |
| Wall | Blocked until the wall is destroyed; stronger than a door of the same tier |

A **zone** is a group of tiles with no closed door or wall between them. Walls and doors let the player decide where a disaster stops.

**Weak points (proposal).** A connector facing space is airtight but fragile: its breach risk is higher until it is reinforced. This gives the player a reason to care about the outline of the ship.

**Avoiding dead-end draws (proposal).** Always offer several tiles, and guarantee that at least one of them can be placed.

## 4. Categories and subtypes

"Nerve" is the name given to command and technical rooms: the ship's nervous system.

| Category | Role | Color | Icon |
|---|---|---|---|
| `corridor` | Movement | Light grey `#8A93A0` | Two parallel lines |
| `nerve` | Command and technical control | Violet `#9B6BFF` | Eye |
| `power` | Energy production and storage | Yellow `#FFC83D` | Lightning bolt |
| `weapon` | Attack | Red `#E5484D` | Crosshair |
| `shield` | Protection | Cyan `#3DD6F5` | Hexagon |
| `thruster` | Movement and evasion | Orange `#FF8A3D` | Flame |
| `storage` | Resources and ammunition | Tan `#B08A5A` | Crate |
| `living` | Crew needs and care | Green `#5FC97A` | Bed |
| `plating` | Armor and filler | Dark steel `#5B6470` | Chevron |

The "Image cue" column describes the generated module.

### Corridor

| Subtype | Function | Image cue |
|---|---|---|
| `walkway` | Cheap link, at least 2 connectors | Metal walkway, floor grating, guide lights |
| `junction` | Links in every direction, 4 connectors | Round hub, floor grating, direction lights |
| `airlock` | Boarding and spacewalks; needs one clear side | Round hatch, suits, warning stripes |

### Nerve

| Subtype | Function | Image cue |
|---|---|---|
| `bridge` | Ship control, unique | Captain's chair, curved consoles, star map |
| `sensors` | Reveals enemy ships and the map | Dish, radar table |
| `comms` | Quests, trade, diplomacy | Antenna mast, transmitter racks |
| `engineering` | Repairs and defect control | Workbench, tools, cable panels |
| `hacking` | Disrupts an enemy tile | Server ring, holographic lock |

### Power

| Subtype | Function | Image cue |
|---|---|---|
| `reactor` | Adds to the reserve | Glowing round core, cooling rods |
| `battery` | Temporary extra energy | Rows of glowing cells |
| `solar` | Weak and free; output drops as stars die | Panels folded over the hull |

### Weapon

Inspired by FTL. The key question for each weapon is how it interacts with shields.

| Subtype | Against shields | Effect | Ammo | Image cue |
|---|---|---|---|---|
| `laser` | Each shot removes one layer | Balanced damage | No | Twin barrels, red lenses |
| `ion` | Strong: disables layers | Shuts tiles down, no structural damage | No | Tesla coils, cyan arcs |
| `beam` | Weakened by each layer | Cuts across several tiles | No | Long prism lens |
| `missile` | Ignores shields | Heavy damage, breach risk | Yes | Open silo, pointed warheads |
| `flak` | Removes several layers | Wide, inaccurate | No | Short clustered barrels |
| `mine` | Ignores shields | Delayed damage in an area | Yes | Drop rack, spiked spheres |
| `drone_bay` | Depends on the drone | Attack, defense or repair drones | Yes | Launch pad, docked drones |
| `railgun` | Pierces one layer | Damages a line of tiles | Yes | Long magnetic rails |

Two mounting types:
- **Fixed gun** (`beam`, `railgun`, `laser`): needs a clear side in front of the muzzle.
- **Top mount** (all others): fires from above, needs no clear side, and can sit inside the ship.

### Shield

| Subtype | Function | Image cue |
|---|---|---|
| `generator` | Adds shield layers around the whole ship | Hexagonal emitter, cyan dome |
| `capacitor` | Layers recharge faster | Stacked hexagonal coils |
| `bulwark` | Extra protection for adjacent tiles only | Four emitters pointing outward |

A shield layer absorbs one hit and then recharges. Mines and missiles ignore layers.

### Thruster

| Subtype | Function | Image cue |
|---|---|---|
| `main_engine` | Evasion and jump charge; `fixed` | Large nozzle, orange glow |
| `maneuver` | Evasion only, can face any direction | Small paired nozzles |
| `jump_drive` | Faster or longer jumps, needs no clear side | Suspended ring, warped light |

### Storage

| Subtype | Function | Image cue |
|---|---|---|
| `cargo` | General resources | Strapped crates |
| `ammo` | Missiles, mines, drones; explodes if destroyed | Shell racks, hazard stripes |
| `fuel` | Jump fuel; can catch fire | Round tanks, valves |
| `vault` | Protects rare goods | Heavy circular door |

### Living

| Subtype | Function | Image cue |
|---|---|---|
| `quarters` | Crew capacity | Bunks, personal items |
| `medbay` | Healing | Medical beds, scanner arm |
| `mess` | Morale; food later | Table, kitchen counter |
| `life_support` | Oxygen later | Air tanks, fans, plants |
| `training` | Crew skills | Mats, simulator pod |

### Plating

| Subtype | Function | Image cue |
|---|---|---|
| `armor` | High integrity, no other function | Thick layered plates |
| `strut` | Cheap link between sections | Open metal truss |

## 5. Tiers and special tiles

Tier is shown by **material and shape, never by color**, because color already means category.

| Level | Material | Shape | Marker |
|---|---|---|---|
| T1 Salvaged | Patched scrap, light rust, visible bolts | Uneven panels | 1 notch |
| T2 Standard | Clean brushed steel | Straight, regular panels | 2 notches |
| T3 Advanced | Pale ceramic, thin light seams | Beveled, precise | 3 notches |
| Legendary | Black alloy veined with captured starlight | Asymmetrical, slightly alien | Broken star |
| Quest | Takes the material of its tier | Adds a painted anarchist emblem | Emblem |

- Walls, doors and reinforcements use the same T1 to T3 materials and notches as tiles.
- From one tier to the next, the same subtype keeps its silhouette. The module becomes denser and cleaner.
- Each legendary tile is unique and has one special rule, not just better numbers.
- A quest tile is tied to the story and cannot be sold.

## 6. Visual language

Each piece of information has its own channel, so they never compete.

| Information | Shown by | Position |
|---|---|---|
| Category | Accent color (about 20% of the module) and icon | Top-left corner |
| Tier | Edge material and notches | Top-right corner |
| Energy | Pips: one per unit consumed | Bottom-left corner |
| State | Damage overlay and small symbol | Bottom-right corner |
| Possible connections | Shape of the connector, never its color | Middle of each edge |
| Player upgrades | Wall, door or reinforcement overlay; tier shown by material and notches | Edges |

**Energy**
- Consumer: warm white pips `#FFF1C2`, lit when powered, hollow when not.
- Producer: pips with a "+" sign.
- No energy needed: no pips.
- Unpowered tile: module darkened and desaturated, lights off.

**Shields**
- Cyan is reserved for shields and for ion weapons, which counter them.
- Weapons that ignore shields (missile, mine) carry a pointed marker crossing a hexagon.
- Shield layers are drawn by the game around the ship, never in tile images.

**States**

| State | Overlay |
|---|---|
| Damaged | Cracks, sparks |
| Breached | Hole showing space, escaping air |
| Impassable | Debris across the passages |
| Disconnected | Lights off, broken link symbol |
| Contaminated | Green-brown haze and spores |

**Placement feedback:** compatible edges glow white. Incompatible edges show a red cross, so the signal does not rely on color alone.

## 7. Visual assembly rules

Reference size: **64x64 px per cell**. All values are at final size.

| Zone | Size |
|---|---|
| Edge band | 8 px on each side, left empty by the module |
| Module area | 48x48 px, centered |
| Connector and opening | 32 px wide, centered on the cell edge |
| Corner markers | 12x12 px, no important detail beneath them |

The game chooses how to draw each edge from its situation:

| Situation | Drawn |
|---|---|
| Faces space | Outer hull, plus the connector if there is one |
| Two matching connectors | 32 px opening, plus a door or wall if bought |
| Two bare edges | Thin partition, sometimes with decorative pipes, plus a wall if bought |

1. All connectors and openings have the same width and position, so they line up between all tiers.
2. Each tile draws its own half of a wall. Two neighbors form a 16 px wall.
3. Connectors look the same on every tier, so they are recognized at a glance.
4. Light comes from directly above, with no cast shadows. Otherwise rotated tiles would look wrong.
5. Modules rotate with the tile. Corner markers always stay upright.
6. A module may extend into the edge band only on a clear side (nozzle, gun barrel).
7. Any edge can become a passage, so the module leaves some floor visible near the middle of each side, except on a clear side.

### Layers, bottom to top

| # | Layer | Produced |
|---|---|---|
| 1 | Floor | Once per material |
| 2 | **Module** | **Generated for each subtype and tier** |
| 3 | Edges | 3 pieces (hull, wall, opening) x 4 materials = 12 images |
| 4 | Connectors | 3 images: single, double, universal |
| 5 | Player upgrades | 3 types (wall, door, reinforcement) x 3 tiers = 9 images |
| 6 | Damage and state overlays | Once per state |
| 7 | Corner markers | Once per icon |
| 8 | Glow, shields, animation | By the game |

## 8. Image generation

Only the module is generated by AI. Edges and markers need exact pixels: draw them by hand or with a script.

**Process**
1. Generate at 1024x1024 on a flat magenta background `#FF00FF`, a color unused in the palette.
2. Remove the background, then crop.
3. Reduce to the size of the module area and limit to the shared palette.
4. Check in a test ship: rotation, neighbors, readability at 100% zoom.

**Prompt template**

```text
Top-down orthographic view of a [IMAGE CUE], spaceship room equipment,
[TIER MATERIAL], [CATEGORY COLOR] accent lights on a dark neutral base,
clean pixel art, limited palette, strong readable silhouette, centered,
flat overhead lighting, plain solid magenta background
```

**Avoid:** perspective, isometric view, cast shadows, walls, doors, connectors, floor, characters, text, logos, frame.

**First batch (proposal):** 10 tiles in T1, then `laser` and `generator` in T2 and T3 to validate tier progression.
`junction`, `bridge`, `reactor`, `laser`, `ion`, `missile`, `generator`, `main_engine`, `cargo`, `quarters`.

## 9. Tile JSON

### Definition

One file per tile, never modified during a run. The common part is identical for every tile; `props` holds whatever is specific to the category.

```json
{
  "schema_version": 1,
  "id": "weapon_laser_t1",
  "name": "Salvaged Laser",
  "category": "weapon",
  "subtype": "laser",
  "tier": 1,
  "rarity": "standard",
  "rotation": "free",
  "clear_sides": ["north"],
  "min_connectors": 1,
  "energy": { "consumes": 1, "produces": 0 },
  "integrity": 3,
  "crew_slots": 1,
  "tags": [],
  "props": {
    "damage": 1,
    "shots": 2,
    "cooldown": 10,
    "shield_effect": "remove_layer",
    "ammo": null
  },
  "art": { "module": "modules/weapon_laser_t1.png" }
}
```

| Field | Values |
|---|---|
| `id` | `category_subtype_tN`, unique |
| `tier` | 1, 2 or 3 |
| `rarity` | `standard`, `legendary`, `quest` |
| `rotation` | `free`, `fixed` |
| `clear_sides` | Sides that must face empty space, before rotation; `[]` for most tiles |
| `min_connectors` | Minimum number of connectors drawn |
| `energy` | Units taken from or added to the global reserve |
| `integrity` | Hit points of the tile |
| `crew_slots` | Number of crew who can work there |
| `tags` | Free labels, such as `explosive` or `flammable` |

### `props` by category

| Category | First version |
|---|---|
| `corridor` | none |
| `nerve` | `effect`, `value` |
| `power` | `burst` (battery only) |
| `weapon` | `damage`, `shots`, `cooldown`, `shield_effect`, `ammo` |
| `shield` | `layers`, `recharge`, `radius` (bulwark only) |
| `thruster` | `evasion`, `jump_charge` |
| `storage` | `resource`, `capacity` |
| `living` | `effect`, `value` |
| `plating` | `damage_reduction` |

`shield_effect` values: `remove_layer`, `disable_layers`, `weakened`, `pierce_one`, `ignore`, `by_drone`.

### Tile in the save file

One entry per tile drawn or placed. Everything that varies during a run is here.

```json
{
  "tile": "weapon_laser_t1",
  "position": [4, 2],
  "rotation": 0,
  "integrity": 3,
  "states": [],
  "defects": [],
  "edges": {
    "north": { "connector": "none" },
    "east": { "connector": "single" },
    "south": { "connector": "universal", "door": 2 },
    "west": { "connector": "none", "reinforcement": 1 }
  }
}
```

- `edges` has one entry per side, before rotation.
- `rotation` is 0, 90, 180 or 270, clockwise.
- `door`, `wall` and `reinforcement` hold the tier of the upgrade: 1, 2 or 3.
- A door or a wall sits between two tiles: it is stored on one of the two edges only.

### Keeping it extensible

- The game ignores unknown fields and gives missing ones a default value. Adding sleep later means adding one field in `props`.
- A validation script checks the allowed values, that `min_connectors` is at most the number of sides without a clear side, and that the image exists.

## 10. Open questions

1. Combat in real time with pause, or turn-based? This sets the unit of `cooldown` and `recharge`.
2. Can a tile be moved or removed after placement, and at what cost?
3. When is the ship built: between sectors, after each fight, or at stations?
4. Can tiles be upgraded from T1 to T2, or only replaced?
5. Do adjacent tiles give bonuses (for example, ammo storage next to a missile launcher)? This would strengthen the "layout must matter" pillar.
6. Are shields global, as written here, or per area of the ship?
7. Does a tile lose efficiency as it is damaged, or only stop working at zero?
8. Is the connector puzzle fun? To be tested in the prototype before it becomes a final rule (section 2).
9. What do doors, reinforcements and connector changes cost, and in which resource?
