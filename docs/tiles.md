# Ship: tiles, components and art direction

Reference for ship building, components and art direction. Numbers and formats that the code holds are not repeated here. General context: [project.md](project.md). Combat rules: [weapons.md](weapons.md). Producing images: [art guide](../art/README.md).

Rules without a mark are decided. **(proposal)** marks what is not decided by the team yet. All numbers are placeholders until balancing.

## 1. Principles

| Word | Meaning |
|---|---|
| **Tile** | One white square of floor. All tiles are identical and white, so that machines stand out: corridors and living spaces are plain tiles, with no image of their own |
| **Component** | A weapon or technical machine placed on several tiles, in a shape cut out of a square of 3x3 tiles at most (up to 4 tiles wide for engines) |
| **Upgrade** | A wall or door placed on the side of a tile |

- The player buys tiles to enlarge the ship, then buys components to fill it.
- **There is no matching puzzle.** Any component fits next to any other.
- Only two things limit the ship: **space** and **money**.
- **No offer waits for the next stop.** The shop changes at each jump: what was not bought is lost. What was bought is kept (section 5).

## 2. Building rules

1. A new tile shares at least one side with the ship. The ship, tips and nozzles included, stays inside a square yard of 26 x 26 tiles **(proposal)**.
2. A component needs every tile of its shape to be free. Two families stick out in empty space, where there is no floor. **Weapons** stand in the ship and only their tip, one tile, is in space. **Engines** also stand in the ship and only their nozzles, at the back, are in space: one nozzle per tile, and one more nozzle at each tier. Nothing can be built in the tiles in space, nor right behind a nozzle or in front of a gun **(proposal)**. The free tiles of a square can hold anything else. It can be rotated by 90°, except engines, which always face the stern.
3. A component is bought without any room for it on the ship: it waits in the reserve until it is placed (section 5).
4. Crew only walk on tiles without a component, and pass through doors, never through walls. A component is used from a free tile beside it, **also through a door between them**, never through a wall. A ship that is badly laid out can leave crew stuck, or a machine out of reach: the shipyard allows it, and says so under the pointer. The small sign (a crossed-out crew member) is only for a machine that **no free tile touches**: nobody can use it, wherever they are.
5. To fly, a ship needs at least an engine, a reactor, an oxygen generator, and its Bridge. To jump, its engines must carry all its tiles: see [weapons.md](weapons.md), section 8. **It never has two Bridges nor two reactors.** A better reactor takes the place of the old one. A tile no longer connected to it, side by side, loses power **(proposal)**.
6. Damage is local: **each tile and each component has its own points of structure**, more with its tier, and the ship has no global hull points. A tile at zero is destroyed and leaves empty space.
7. **A damaged component stops, even for one point lost, until the crew has fully repaired it.** It then starts again by itself. Only the reactor, that nobody can repair, runs until it is destroyed. At zero, a component is broken: it takes longer to repair, a storage loses its content, and the winner cannot take it. When one of its tiles is destroyed, it stops too. **It can always be repaired**: the tile is laid again first.
8. **A ship carries at most 8 weapons**, drone bays included.

**What makes the layout matter**
- Rockets come straight in from the edge: what is placed there is exposed, and protects what is behind.
- Lasers hit several tiles in a line: grouping precious components is risky.
- Fire, air leaks and boarders spread between tiles that are not separated.
- Weapons and engines compete for the edge of the ship. Depending on their geometry, they need a straight edge, a corner or a tile that sticks out.
- Components have irregular shapes (cross, T, L, U): fitting them together saves space, and leaves useful gaps for corridors, crew and small components.

## 3. Walls and doors

Both exist in T1, T2, T3 and T4 (legendary). A higher tier resists more damage. By default, tiles are open to each other and the outside of the ship is a plain hull.

**The hull** is drawn automatically around the ship, on every side of a tile that faces space: a thick dark steel body with a bright edge, that sticks out 28 px in space. It gives the ship its silhouette **(proposal)**: a tapered front, armored flanks, a stern with its pipes. Each piece depends only on the tiles next to it, so a new tile changes nothing further away. Its shape gives no bonus and takes no place: a tile or a gun can always be built there. **A straight channel is cut in it for each gun and each door**, 72 px wide, with nothing across its end, so that what is shot flies straight out. The hull is no deeper than the side of this channel (28 px): both line up, even in a slope. It is drawn under the components. **There is no hull in front of the nozzles of an engine**: it stops on each side, and only the thin edge of the floor remains.

**The player upgrades the hull of the whole ship at once**, from T1 to T4. It keeps its shape and only changes color: dark steel, silver, gold, amethyst. **Its tier is also the one of the whole floor**: it says how many rockets a tile holds ([weapons.md](weapons.md), section 5).

| Upgrade | Where | Effect |
|---|---|---|
| Wall | Between two tiles | Blocks air leaks, boarders and crew; slows fire down |
| Door | Between two tiles, or in the hull | While closed, blocks air leaks and boarders, and slows fire down less than a wall; crew can pass |

**A door in the hull opens on space.** While it is open, the air of its whole room goes out, faster in a small room: the fire there goes out, and the crew gets hurt. Close the inner doors first, to keep the air of the rest of the ship. Nobody walks through it. There must be nothing right outside, neither a gun nor a nozzle. Its price and its tiers are those of any door **(proposal)**. The enemies have none **(proposal)**.

**A closed door opens by itself for the crew, then closes behind them.** Neither air nor fire passes meanwhile **(proposal)**. A door that the player opened stays open.

**Pillars** (`wall_post`) stand where walls and doors end, turn, cross or change tier, and on each side of a door. The game adds them, in the best metal of what they join.

A side holds one upgrade at most. None can be placed inside the area of a component. A wall is stronger than a door of the same tier **(proposal)**.

A **zone** is a group of tiles with no wall or closed door between them: a disaster stays inside its zone until something breaks, or until the fire goes through.

## 4. Components

**A component gets larger with its tier: at least one more tile at each tier.** A better machine is stronger, but takes more room.

The shapes, tile counts and machines of every version are written in `art/objects/`, and visible in the game (Development, Assets).

| Component | Function |
|---|---|
| `weapon_ion` | Turns off shields and components |
| `weapon_laser` | Damages tiles and crew |
| `weapon_rocket` | Hits from the edge, through the shield; can open a breach |
| `weapon_drone_bay` | Launches 1 to 4 drones that shoot down rockets, one hangar each |
| `power_reactor` | Adds energy to the global reserve; off or on; immune to ions and hacking |
| `shield_generator` | 1 to 4 shield levels, one charge each |
| `thruster_engine` | Carries a number of tiles in a jump; what is left helps to dodge rockets |
| `life_oxygen` | Keeps the oxygen of the whole ship up |
| `life_infirmary` | Heals the crew on its effect tiles |
| `life_extinguisher` | Puts out fires on its effect tiles |
| `nerve_bridge` | Controls the ship: no jump nor evasion without it; unique, present from the start |
| `nerve_sensors` | Reveals the enemy ship step by step, and the map |
| `nerve_hacking` | Takes control of the enemy doors, then of its components |
| `nerve_storage` | Holds missiles and drones: 4, 8, 12, 16 slots |

**Geometries.** The same component exists in many geometries, or versions, numbered `v1`, `v2`... A component has one to four machines, each used in several shapes.
- **At the same tier, all versions of a component take the same number of tiles**, inside the ship and in space, and have the same number of slots or charges, so that no offer is better than another. Only the shape and the machine differ.
- **Every sensible T4 shape exists once**, mirrored ones included, since a component can be rotated but not flipped. In T1 to T3 there are fewer possible shapes, so some versions look the same and only differ later.
- A higher tier of a version keeps the shape of the lower one when possible, with one more tile.
- No absurd shape: the ship part holds together, the gun or the nozzles have free space in front of them. `art/build.py` checks it.
- At the same tier, they have the same price and the same effect, slots included **(proposal)**.
- The shop offers one geometry at random **(proposal)**, so the player adapts the ship to what is found.

"Nerve" is the name of command and technical machines: the ship's nervous system.

**Storage.** There is only one kind. **It only holds missiles and drones, one slot each.** Scrap and money take no room, and are never lost with a storage. Components are never there: they go to the reserve (section 5).
- When every slot is taken, no missile nor drone can be added.
- **The capacity grows with the size**: each tile holds 4 slots, from 1 tile in T1 to 4 tiles in T4. Every place is open: there are no closed slots.
- When a storage is destroyed, its content is lost.
- **Places fill one by one**: one item, one more image, in battle as in the shipyard. Never tile by tile. One storage is full before the next one begins.

**Life support.** Oxygen generators, infirmaries and fire extinguishers work all the time and store nothing. The first makes the oxygen of every tile rise. The two others act on effect tiles.

**Effect tiles.** Beside the tiles in the ship and in space, some components have effect tiles: the tiles around them where they act. They are not occupied, and anything can be built there. **They show in light green when the component is selected**, in the shipyard as in battle, where they follow its level.
- The area grows with the tier: up to 2 tiles away in T1, 3 in T2, 4 in T3, and **the whole ship in T4**. A fire extinguisher reaches 1 tile further **(proposal)**. The distance is counted from side to side, not diagonally.
- The tiles of the component itself are also affected.
- Infirmaries heal the crew there; fire extinguishers put out fires there.
- The number of effect tiles changes a little with the shape: 33 or 36 for an infirmary in T2, 56 or 60 in T3 **(proposal)**.

**Energy.** The reactor feeds one reserve for the whole ship, which the player shares between components. It is off or on, with nothing in between. Without energy, a component stops.
- Every component but the storage needs energy, more with its tier; the player switches each one on or off. **A ship usually cannot run everything at once**: choosing is part of the combat.
- **A shield takes a lot of energy: 3 for each level**, so that several shields on one ship are a bad idea. A reactor has room for one **(proposal)**.
- When the reserve falls, the components switched on last wait for more energy **(proposal)**.

**Crew.** People walk on the ship and are sent by the player to a machine or to a tile.
- **Someone who works on a component gives it 1 more level**, even above T4. One is enough: a second one adds nothing **(proposal)**.
- **They only work on the component that the player chose.** Beside another one, they do nothing for it.
- On the bridge, the extra level makes the ship ready to jump sooner: 10 s instead of 15 **(proposal)**. The level of a boosted component turns green on its sign.
- **Nobody works on a reactor nor repairs it during a battle**: they only put out its fire, and close the breaches and the holes under it.
- They stand against the component they work on. **On a bridge, they sit in its seat**, and are hit there.
- They lose health little by little when **the oxygen of their tile is under 50%**, and when a laser hits their tile. An infirmary heals them. Their health is a green bar above their head, red under 35%.
- **They can put out a fire**, from beside it, a whole component at once, and lose health as long as they do it, or stand in the flames.
- **Someone working at a component is never interrupted without an order**: they only deal with what happens to it. The one exception: **a fire under their feet, that anyone puts out first**. **Those with nothing to do** put out fires, close breaches and repair components and floor beside them, the most urgent first, without an order **(proposal)**.
- A new ship has one person for 15 tiles, 2 at least and 8 at most. It has room for 2 more, recruited on the way **(proposal)**.

## 5. Between two battles

The player builds in the shipyard, with the scrap and the reserve of the ship only, and buys in the shop, a window that a button at the top opens.

- **Scrap buys tiles, and a better hull** for the whole ship. Walls and doors cost a little scrap too **(proposal)**. The price of each thing is written under its button. All of them are in `game/src/data/run.json`.
- What was just built can be taken back for the same price. A tile that was there before gives nothing back **(proposal)**.
- **The reserve has every component that is not on the ship**: bought, won, removed, or left without any floor. It takes no room in the storage. A button at the top, with their number, opens it to place them.
- **The reserve holds 4 components at most.** Once it is full, no component can be bought nor removed from the ship: one must first be placed, or left behind for good. A reward takes the place of one of them, chosen by the player. Only a battle can go over, when machines lose all their floor: the jump is then refused until the surplus is placed or left behind.
- **Storage and reserve are two things**: missiles and drones in the storage, by slots; components in the reserve, 4 at most. A storage cannot be removed when what it holds has no other slot; missiles and drones can be thrown away.
- **Lost tiles stay lost**: they are bought again. Everything else is repaired for free **(proposal)**.
- **A component that lost all its floor is in the reserve**, since the moment of the battle when it happened.
- **One that still holds by a tile stays there**, and the ship cannot jump before its floor is laid again, or before it is moved or put in the reserve.
- **Components only cut off from the ship are still where they stood**: the player moves them, puts them in the reserve, or buys the missing tiles. What does not hold to the bridge at the jump is left behind.
- The dead do not come back, the others are healed **(proposal)**.
- **The crew stays at its post from one battle to the next**: each person starts where they were, on the same machine. They follow it when the player moves or replaces it. Only those who have no post yet choose a machine by themselves.
- **The shop sells missiles, drones, components and crew, for money.** It is there at each stop. It has a limited stock, and what is not bought is gone after the jump **(proposal)**: 12 missiles at 3, 4 drones at 5, 2 people at 30, and 3 components of different kinds at 25 per tier, in the tier of the next enemy. **From time to time, one of the three is a tier above**: about one stop out of three **(proposal)**. Money comes from the enemies: found after a victory, or paid for their life ([weapons.md](weapons.md), sections 8 and 12).
- To be bought, missiles and drones need a free slot, people a place in the crew, components a place in the reserve.
- **The arcade mode has three difficulties. Only the start changes**, the ship and its goods; the enemies are the same, small at first. What each one gives is a **(proposal)**:

  | Difficulty | Ship | Weapons | Besides | Goods |
  |---|---|---|---|---|
  | Easy | Large | Two lasers, two missile launchers | Extinguisher | Much money and scrap |
  | Normal | Medium | Laser, ion cannon, missile launcher | Infirmary | Some |
  | Hard | Small | Laser, ion cannon | Nothing | Almost none |

  All are of tier 1, with a few machines of tier 2, have doors in their hull, and can jump at once.
- **An arcade game is saved by itself**: at the start of each battle, then at each change in the shipyard. A button on the title resumes it there. There is only one save: a new game replaces it, after a warning, and it is erased as soon as the ship is lost. A battle left midway starts again from its beginning **(proposal)**.
- To try the game, the Battle module of the development menu starts one with any saved or generated ship (section 6).
- The jump follows the rules to fly (section 2), then comes the next enemy, a little stronger each time: first small ships of tier 1, then better sizes and tiers. **An enemy follows the same rules as the player**: a run gets harder by the ships it meets, never by changed rules, even if its start is hard. The list is in `game/src/data/run.json`.

## 6. Generated ships

The game makes enemy ships by itself, with the building rules above. A ship comes from a **seed** and four criteria; the same ones always give the same ship. All of this is **(proposal)**.

| Criterion | What it decides |
|---|---|
| Size | Floor, engines, number of weapons and of other machines: small, medium, large, huge |
| Tier | Hull, walls and machines. A few machines are of the tier below. **An enemy of the list of a run sometimes has one machine of the tier above, never more**: something worth taking. Neither its shield, its reactor nor its bridge. A first ship of the player never has one |
| Style | Its weapons and its favorite machines: missiles, missiles and drones, lasers and ions... |
| Shape | Its silhouette: arrow, cruiser, hammerhead, fork, trident, saucer, manta, crab, falcon |

- **It must look like a ship**: the floor is the same on both sides, with a bow, a stern and clean slopes. Engines are balanced, weapons go by pairs when there is room, the bridge is at the front, the reactor on the axis. Nothing of the ship is in front of a gun or behind a nozzle.
- **The crew is never stuck**: every free tile leads to all the others, through doors, and every machine has a free tile beside it, in its own room.
- **Every ship can hurt a ship with a shield: it has a missile launcher, or at least one ion cannon with a laser.** The starter ships too.
- **Every ship has at least one laser**, which needs no ammunition, a shield, sensors and a storage, and most of them have several storages. Every ship can jump.
- **One machine of each kind, a single shield and a single reactor included.** Only weapons and storages can be several, and the engines, since the ship needs enough of them to jump.
- **Ships stay lean**: the size alone sets the number of machines, whatever the tier. A small ship has 2 or 3 weapons, a medium one also, a large one 3 to 5, a huge one 4 to 7. A style with more kinds of weapons than that has one of each.
- The criteria and their numbers are in `game/src/data/generation.json`.

## 7. Art direction: "Bottled Starlight"

**Steampunk and cartoon.** The stars are dying, so people burn what is left of them: bottled starlight, in patched-up boilers. The ship is a warm, noisy, lovable machine lost in a cold galaxy.

### The five rules

1. **Thick ink.** A very thick dark brown outline `#2A1A1F`, medium lines inside. Never pure black.
2. **Chunky toys.** Few parts, oversized: huge rivets, fat pipes, one gauge. No tiny details.
3. **Flat colors.** Two tones per color and small white highlights. No gradients, no realistic textures.
4. **Real machines, for a warship.** Each object has its place in a combat spaceship and a shape that makes sense for it (a telescope is long, a dome is round), and is built from parts one could name: tanks, pipes, coils, valves, girders, nozzles. No abstract symbol, no solid colored background: the floor shows around and between the parts.
5. **Metal tells the tier, paint tells the family.** Energy shows through glass, which goes dark without power.

Everything is seen from straight above, with light from above and no cast shadows, so that components can be rotated: a lying cylinder (gun, launcher, telescope) is a rectangle, never a circle at its end. Backgrounds are transparent, and floor stays visible around each component.

### Silhouettes: massive machines, one clear feature

One big object per machine, recognizable when the image is very small. What we take from other games:

| Game | What we take |
|---|---|
| *Galaxy Trucker* | Real, chunky objects: a corkscrew coil on a squat cannon, a dome held by metal claws |
| *FTL* | Compact weapons whose tip tells what they fire |
| *Space Haven* | Lying drums with ribs, vents, machines set in heavy housings |
| *The Last Starship* | A glowing reactor vessel in an armored block, warning stripes on the decks |

Most machines are a **casing**: a thick painted housing that follows the shape, with cut corners, a metal edge, and dark bays where the parts are visible. No thin parts scattered over the floor, no row of identical circles.

- **Ion cannons** are a corkscrew coil that ends in a cyan crystal between two prongs; dynamos and transformers in the casing.
- **Lasers** are red jackets with metal bands, a metal barrel and a ruby tip. Like ion cannons, they are wide at the back and end in a sharp point at the front. **One gun per weapon**, never two heads on one tile.
- **Missile launchers** are thick lying tubes. Seen from above, a cylinder is a plain rectangle: a flat metal collar at the front, metal bands, no mouth and no hole.
- **Engines** are thick blocks with fuel tanks or a fuel pump, in the ship, and large metal nozzles in space, one per tile, from 1 to 4; the flames, which end in a point, are separate images. **A flame is yellow and orange in every tier**, never blue, for a missile too.
- **Drone bays** are casings with a big round landing pad marked with an H, like the one of a helicopter, a launch runway that starts from it toward the front, and closed hangar doors.
- **Reactors** show a green vessel or ring, dark when off and glowing when on.
- **Shield generators** show glowing cyan glass: dome in claws, curved emitters or hexagonal cells.
- **Telescopes** lie flat and look forward: from above, a tube made of rectangles, whose lens is only a thin strip at the end. Radar dishes face up, so they are round.
- **Oxygen generators** show turbines, pale blue bubbles or plants, **infirmaries** show beds, a white cross and a heartbeat, **fire extinguishers** show red bottles, a rolled hose and a sprinkler.
- **Bridges** have a flight stick with colored buttons on a control panel, and always at least one seat. Never a ship's wheel: it is not a boat.
- **Storages** are full frames with visible slots. Spare ammunition is only there, never on a weapon.

### Signs: what the machine does

A round enamel sign in a metal ring of the tier, on a solid part of the machine. It has the same color and symbol in every tier and geometry, and there is one per machine. It is painted, never a light, and nothing hides it.

The signs are listed in `art/kit/shapes.py` (`SIGNS`). **The interface shows the same symbols**, in one color (`game/src/screens/controls/signs.ts`): change both together.

Every component has one, except bridges: their stick and their seat are enough. On a storage of one tile, it is small and stays above the items.

### Families: one dominant color

The body of a machine is painted in the color of its family, in every tier. It must be recognized at first sight, without reading the shape. **Command machines are the exception: the metal of the tier dominates**, and violet is only an accent.

| Family | Color | Signature |
|---|---|---|
| `weapon` | Red | Barrels and tubes |
| `power` | Green | Glowing rods, liquid and plasma |
| `shield` | Cyan blue | Glowing glass |
| `thruster` | Orange | Fuel tanks, exhausts, fire |
| `life` | Pink **(proposal)** | Air, plants, beds, white cross, red bottles |
| `nerve` | Metal of the tier, violet edge and glass | Desks, screens, dishes, keyboards, storage slots |
| Walls, doors | Bare metal of the tier | Thin plain plates for walls. A door is thicker, with plain bright yellow panels, never striped, and two big lamps, green when closed, yellow when open: it must be seen at first sight |
| Hull | Dark steel, silver, gold, then in T4 bright amethyst on an obsidian frame, because plain obsidian cannot be seen in space; bright edge, wine red stripe, cyan in T4 | Thick plates cut at 45°, windows, vents, prow, fins |

Ion weapons are red like the other weapons; only their crystal is cyan, because they act on shields.

### Tiers: one metal and different parts

| Tier | Metal | Details | How the object changes |
|---|---|---|---|
| T1 | **Copper** | Green patina | Small, few parts, a repair plate, worn paint. Complete: nothing missing or closed |
| T2 | **Silver** | Clean, polished | Larger, clean |
| T3 | **Gold** | Strong glow | More and larger parts, gauges |
| T4 legendary | **Obsidian** | Sharp facets, pale starlight threads | A captured star at work, constellations inlaid in the glass |

- The metal of the tier is on the edges, bands, bolts, rings and coils of painted machines, and on the whole body of storages, walls and doors. It never appears in another tier.
- Each object file draws its own four tiers. A higher tier has other parts, not only another metal.
- **Objects grow with the tier**: at least one more tile each time (section 4), and each new tile holds a new part of the machine or more places. Never draw a closed or unusable place to show a low tier: make the object smaller. Walls and doors keep their size, because they must line up.
- **Each tier of launcher fires its own missile** (`shot_rocket`), known by its outline alone: a short firework, a slender missile, one with two boosters, a captured star with wings.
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
| No power | Glass dark, parts still. **The colors never fade**: a machine must be read at first sight |
| On fire, breached, ionized | See-through image laid over the tile: flames, hole showing space, cyan lightning |
| Hacked | The machine turns violet |

### Pages and panels

**Flat obsidian plates with sharp corners and cream lines.** The interface is sober, so that the ships stay the most colorful thing on screen.

- Night blue and violet backgrounds, panels in dark obsidian. No gradient, no shadow, no metal.
- **A thin cream line all around each panel and each button, with sharp square corners**, neither cut nor rounded. Only the signs of the machines and small counters are round. Every line is closed or goes from one edge of the screen to the other: none stops in the middle of nothing, none ends with an ornament. Titles stand alone, and space separates what a line would. Behind the pages, a calm sky of plain stars, never linked.
- **The ship has the screen, the panels keep to the edges**, as in *FTL*: a thin strip at the top (hold on the left, time on the right), the crew on the left, energy and machines at the bottom. **During a battle, the screen is cut in two**: the ship of the player on the left with 60% of the width, since its crew stands beside it, the enemy on the right on a reddish background. The player drags the line between them to see one larger, and finds it at the same place in the next battle; a double-click puts it back. Nothing is written over the enemy to say how to aim: the pointer, the arrows and the button of the weapon show it. The zoom that the player chose stays until the battle ends, or until the button that centers the ships. Panels never cover each other, from 1280x720 up. Only a choice that stops the game opens in the middle, over a darkened screen: the shop, the end of a battle with its rewards, what a chapter of the tutorial is about, and what it taught.
- A machine is a round sign: cream when it works, hollow when it is off, red when it is broken, with a red sign and a red ring when it is damaged. A ring shows its structure, a number its level. **Several machines of one kind, as the engines, share one sign and one energy bar**, whatever their tiers: each click takes one step more, and once it cannot go higher, starts again from none. One cell of a bar is one energy. Details only show under the pointer.
- Cream button for the next step, violet for what is chosen, thin cream frame for the rest. Gold is for energy and for the tutorial, red for danger, cyan for the shield and what is pointed at. What a lesson talks about has one plain golden frame, never dashed, that stays inside its panel; what it asks to click also has an arrow.
- **The pause button beats as long as time is stopped**: nobody waits for a battle that waits for them.
- Families and tiers keep their own colors: a small mark for a family, a plain badge for a tier.

### Shield bubble

A ship with a shield is wrapped in a see-through bluish bubble: a round shape that holds the whole ship closely, with its nose and its fins. Its front and its back differ, as those of the ship: around a ship in V, it is long at the front and flatter behind the wings, never trailing far behind. It is clear in the middle so that the ship stays readable, brighter toward its edge. **The more shield levels are active, the more marked it is**: fuller, with a thicker and brighter edge. With no active level (no generator, no energy, no charge, turned off by ions) there is no bubble. It is drawn by the game, above the ship, and is not an image of the workshop.

### Still image and moving parts

An object is drawn empty and still. What fills, empties or moves is a **separate image**, linked in the catalog with its place. The game puts the machine together: the main image alone has no fan, no plant and no charge.

The kinds of parts, how they move and when are listed in `art/kit/motion.py`.

- One image that turns, fades or stretches is enough most of the time. A shape that changes (`coil`, `trace`, `fire`) is a strip of drawings.
- **A machine has up to two conditions**: *running*, as long as it has energy, and its *action* (shooting, launching, scanning, hacking, putting out a fire), only while it runs. Each kind of part follows one of them: the ram of a missile launcher works all the time, its sleeve jumps back only at a shot.
- **Engines are only on or off**: their flame is their only moving part.
- **A moving part does something real there**: no fan, wheel or ring that turns only for show.
- **Every machine has at least one moving part in each tier**, taken from its family. Storages are the exception.
- **Levels** are charges or items that are counted, never a percentage: a charge is there or not. `dome` is not a charge: it lights up with the first one.
- **Weapons and engines have no charges.** A weapon must not even suggest one: no cell, no lit glass, no gauge, no row of lights, no slot, no visible ammunition or drone. It is a solid machine, whose legendary version has stars inlaid in the metal and a solid crystal.

### Crew and pointers

- **The crew is seen from above, as the machines**: a padded suit, a round leather cap whose short peak says where they look, never goggles, thick gloves, two small brass bottles on the back. One image for each thing they do: wait, walk, repair, put out a fire, close a hole, run a machine, feed a gun, sit on the bridge. Tools and hands are always toward what they work on.
- **Each person has a color of suit**, painted by the game. The rest never changes.
- **No frame around someone who is chosen**: they throw their arms up with joy for a moment, again at each new click on them, and a small golden arrow floats above them. They stay chosen, whatever is asked of them, until `Esc` or a right click.
- **Someone who is being healed has a light green ring around them, and green crosses that rise on both sides** (`crew_heal`).
- A see-through dark shadow under them keeps them apart from the machines. It is the only shadow of the game.
- **While someone is chosen, the pointer says what they will do** on the tile pointed at: a small brass arrow with a sign (boots, flame, torch, wrench, gear, flight stick), or a white cross on red when they cannot go there. A weapon in hand has a small red crosshair, the same as on its button.
- Shots and drones are large and slow enough to be followed with the eyes.

### Fire, breach, ionization

`fire`, `breached` and `ionized` are images of one tile, 128x128, to lay over the floor or over any machine. They have their own parts (flames, arcs). There is no damaged version of the objects. `rocket_burst` is what is seen of a missile that a drone shot down.

### Balance between family and tier

Both must be read at first sight, and neither may hide the other.

- **About 60% family paint**: the casing, the drums, the jackets of the guns.
- **About 25% tier metal**: always a continuous edge around the casing, plus one or two large parts (coil, barrel, ribs, claws, blades).
- **About 15% light and dark**: glowing glass, dark bays, gauges.
- When worn paint looks like the metal (orange and copper), change the paint: see `WORN_BODY` in the kit.
- Exceptions, where the tier dominates: command machines (metal body, violet edge, screens and leather), and storages, walls and doors (bare metal).

## 8. Open questions

1. Can the player sell or move a component, and at what price?
2. Can a component be upgraded from T1 to T2, or only replaced? An upgrade needs more tiles.
3. Does the price of a new tile rise with the size of the ship?
4. Do walls and closed doors stop effect tiles? Does rest need a component?
5. Do shots damage walls and doors too?
6. How does the player find legendary components?
7. Should some geometries change the rules, and not only the shape?
8. Can the parts of a component that are in space (tip of a weapon, exhaust) be hit, and do they have their own structure?
9. A battle can be lost by the storage alone: one rocket destroys all the scrap. Is it too harsh with a small ship?
10. What makes someone of the crew different from another? For now, only the name: to decide later.
11. Who flies the generated ships? The robots that drain the stars should not look like them (section 7), and their crew may not need oxygen.
