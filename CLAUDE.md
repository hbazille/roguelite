# CLAUDE.md

Last Hope (working title): a 2D steampunk cartoon space roguelite where you build your ship tile by tile. Team: Felix and Hugo. The game is made with TypeScript and PixiJS, without any graphic editor: everything is code. It is at its start: a title screen and development modules.

## Where things are

| Path | Content |
|---|---|
| `docs/` | Design, for people: what the game must be. No code, no data |
| `game/` | The game, complete on its own: code, rules, data, images. Never needs Python |
| `art/` | The drawing workshop, in Python: only to change or add an image |
| `docs/project.md` | Vision, story, scope, open questions |
| `docs/tiles.md` | Ship building, components, art direction, image sizes, JSON |
| `docs/weapons.md` | Combat rules |
| `game/README.md` | Code of the game: commands, folders, how to add a module |
| `art/README.md` | How images are made and changed |
| `art/objects/` | One folder per component, one file per machine: its prompt, the shapes of all its versions, then its drawing. `shared/` holds the plain hull, walls, doors, shots... |
| `art/kit/` | Shared parts, colors, metals of each tier |
| `art/objects/<component>/properties.json` | Name and `trigger` of a component, copied into the catalog. Never rules |
| `art/output/` | Images just made by `build.py`, not in git |
| `game/public/objects/` | Images of the game, sent there by `publish.py`: `catalog.json` describes every object, `prompts.json` is for the Assets module |
| `game/src/data/` | Rules and content in JSON: `components.json` (effect; later prices, energy...), `building.json` (largest ship, machines needed to fly), `starterShip.json`, `testShip.json` |

Read the relevant document before working on its subject.

## Working rules

- Talk to the user in French. Write project files in English.
- Keep it simple: small team, small budget. No multiplayer, no 3D, no pure sandbox.
- Keep documents short. When a rule changes, update every document that mentions it, and remove the old version.
- In the docs, mark anything the team has not decided with **(proposal)**. Put unanswered points under "Open questions".
- Game data must be easy to extend: adding a property should not require a rewrite.
- Commit only when asked.

## Code rules

- **Python only makes the images, in `art/`.** The game never needs it, neither to run nor to be developed: any rule, tool or preview is written in TypeScript, in `game/`.
- `game/src/sim/` holds the rules and calculations. It only imports from `sim/` and `data/`, never PixiJS nor HTML (a test checks it): the simulation decides, the view shows.
- Screens and menus are HTML/CSS; ships, shots and effects are drawn by PixiJS.
- Two modules, each in `sim/` and `view/`: `objects` (how a machine is put together from its images) and `ship` (how a ship is built). `ship` knows `objects`, never the opposite, and a module is only imported by its `index.ts` (tests check both). A new subject is a new folder. See `game/README.md`.
- Draw any object with `ObjectView`, and a whole ship with `openShip()`. A building rule is an entry of `RULES` in `sim/ship/rules.ts`; a ship is changed only with the functions of `sim/ship/build.ts`.
- The ship editor is `openShipyard()` in `screens/shipyard/`, the same for the game and for development. `Editor` decides, `board.ts` and `panels.ts` show.
- A number to balance (price, energy, range...) goes in `game/src/data/components.json`, never in `art/`.
- A development tool is a module: a folder in `game/src/dev/` and one entry in `modules.ts`.
- Rules of combat and building need tests. After a change: `npm run check`, then `npm run e2e` in `game/`, and look at the screenshots in `game/e2e/output/`.
- Add a library only when it is needed.

## Game rules not to break

- All tiles are identical and white, so that machines stand out. Corridors and living spaces are plain tiles, with no dedicated image.
- No matching puzzle between pieces. Only space and money limit construction.
- Shop offers change at each jump. Nothing can be reserved.
- Ordinary storage is generic: a slot holds any item. Only missiles and drones also have their own storage. Each tile holds 4 slots, 2 missiles or 1 drone, all open: 1 tile in T1, 4 in T4.
- **A component gets larger with its tier: at least one more tile at each tier.** Never draw closed or unusable places in a low tier: make the object smaller.
- Each component exists in many geometries (`v1`, `v2`...): every sensible T4 shape once. **At the same tier, all have the same number of tiles**, slots and charges, for fairness; only the shape differs. A shape is cut out of a square of 3x3 tiles at most (cross, T, L, U...). The free tiles of the square stay usable. Only engines can be 4 tiles wide.
- Weapons and engines stand in the ship: only the tip of the weapon (one `O` tile) or the nozzles of the engine (one per `O` tile, 1 in T1 to 4 in T4) are in space. In `SHAPES`, `O` is a tile in space, `.` a free tile, any other letter a tile in the ship: the letter says which part is drawn on it.
- No absurd shape (`art/build.py` checks it): tiles in the ship hold together by their sides, the tip of a weapon is ahead of the whole machine, all nozzles point to the back with nothing behind them, no enclosed free tile.
- Effect tiles (`effect` in `game/src/data/components.json`) are where a component acts without taking the tile: infirmary, fire extinguisher. The area grows with the tier, and T4 covers the whole ship. The game computes them (`sim/ship/effect.ts`): they are not in the catalog.
- Damage is local: each tile has its own integrity, with no global hull.

## Art rules

- Style: "Bottled Starlight", steampunk and cartoon. See `docs/tiles.md`, section 5.
- Images are drawn as code by Claude, with `art/kit/`. No image generator.
- **To change or add an object, use the `redraw` skill.** The prompt at the top of the object's file is the reference: update it first, then the drawing.
- Draw real machines made of recognizable parts, never abstract symbols. Transparent background.
- Massive machines in the spirit of Galaxy Trucker, FTL, Space Haven and The Last Starship: a thick casing that follows the shape, with one big part that says what it does. No thin scattered parts, no row of identical circles.
- Keep the balance: about 60% family paint, 25% tier metal (a continuous edge and one or two large parts), 15% glass and dark bays. See `docs/tiles.md`, section 5.
- The body is painted in the color of the family (weapons red, power green, shields cyan, engines orange, life support pink, storage blue frame); the metal of the trims gives the tier: copper (T1), silver (T2), gold (T3), obsidian with a captured star (T4, legendary). The metal of a tier never appears in another one. Command machines are the exception: their body is in the metal of the tier, violet is only an accent (edge, screens, leather).
- A geometry must make sense for its machine, in a combat spaceship seen from above: a telescope is long, a dome is round. Everything is seen from straight above: a lying cylinder (gun, launcher, telescope) is a rectangle, never a circle at its end.
- Ion cannons and lasers end in a point toward the front. Missile launchers are lying tubes: seen from above, a plain rectangle with a flat collar, never a mouth nor a hole. Engines have large nozzles toward the back.
- The plain hull is a thick dark steel body with a bright edge around the ship (`shared/hull*.py`), drawn once: its tier, the same for the whole ship, only changes its color (`HULL_TIERS`: steel, silver, gold, amethyst, all visible on dark space), that gives it a silhouette: prow, flanks, stern, fins, slopes at 45°. All its pieces share the same outer line (`DEEP`), and each depends only on the tiles next to it (`sim/ship/hull.ts`). It takes no tile and gives no bonus. Never in front of the nozzles of an engine, and with a straight channel for each gun (`hull_*port`), nothing across its end. `DEEP` is also the side of this channel: never make the hull deeper.
- Draw objects empty and still. What fills, empties or moves (charges, fans, bubbles, flames, stored items) is a separate image, made with `separate()` in the kit and linked in the catalog (`parts`): its places, when it is `visible`, and its `animation` with the `trigger` that starts it. **The game puts the machine together**: the main image alone has no fan, no plant, no charge. How each kind of part moves is in `art/kit/motion.py`; the `trigger` of a component (`shoot`, `thrust`, `scan`... or `always`) is in its `properties.json`.
- **A moving part must do something real there**: a fan only blows air, so only oxygen generators have one. Weapons, engines and reactors have pistons (`k.pump`), rams, recoil sleeves, flames. No wheel or ring that turns only for show.
- Every machine has at least one moving part in each tier, taken from its family (the build checks it). Storages are the exception.
- `catalog.json` holds everything about the images, one line per object: never a second file for the animations.
- Prefer one image that the game turns, fades or stretches. Use several drawings (`frames`) only when the shape changes.
- Batteries and shields have `levels`: charges counted one by one, never per tile, a percentage or half a charge. Lit charges can pulse. Stored items are parts too: there is no image of a full storage. Reactors are off or on. Weapons and engines have no charges: a weapon is a solid machine that must not suggest any (no cell, lit glass, gauge, slot, visible ammunition or drone), but its pistons slide and its coil climbs when it shoots.
- Fire, breach and ionization are see-through images of one tile (`fire`, `breached`, `ionized` in `art/objects/shared/`), laid over the floor or over any machine. Never draw a damaged version of an object.
- File names: `v` version, `t` tier, as in `storage_v1_t2.png`; `part_...` is a part shared by several objects.
- Machines carry a round sign that says what they do, always the same (`k.sign()`): one for each component, storages included (list in `docs/tiles.md`, section 5; the build checks it). One per machine, on a solid part, hidden by nothing.
- Each new tile holds a new part of the machine. The gun of a weapon also gets longer and thicker, but there is always a single gun, never two heads: more damage, not more shots. Drone bays have one closed door per drone, 1 to 4. Walls and doors keep their size, and the game adds a pillar where they meet (`wall_post`, `sim/ship/posts.ts`).
- Each object file draws its own four tiers, with different parts and not only another metal.
- Always look at the result before saying it is done.
- Do not edit `game/public/objects/` by hand: change `art/objects/`, build, look, then publish. These files are in git, so that nobody needs Python to work on the game: commit them with the drawing that changed.

```powershell
.\start.bat            # runs the game
python art/build.py    # only after a change in art/: makes the images again in art/output/ (or art\generate.bat)
python art/publish.py  # sends them to the game (or art\publish.bat)
```
