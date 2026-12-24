# CLAUDE.md

Last Hope (working title): a 2D steampunk cartoon space roguelite where you build your ship tile by tile. Team: Felix and Hugo. The game is made with TypeScript and PixiJS, without any graphic editor: everything is code. It is at its start: a title screen and development modules.

## Where things are

| Path | Content |
|---|---|
| `docs/` | Design, for people: what the game must be. No code, no data |
| `game/` | The game, complete on its own: code, rules, data, images. Never needs Python |
| `art/` | The drawing workshop, in Python: only to change or add an image |
| `docs/project.md` | Vision, story, scope, open questions |
| `docs/tiles.md` | Ship building, components, art direction |
| `docs/weapons.md` | Combat rules |
| `game/README.md` | Code of the game: commands, folders, how to add a module |
| `art/README.md` | How images are made and changed |
| `art/objects/` | One folder per component, one file per machine: its prompt, the shapes of all its versions, then its drawing. `shared/` holds the plain hull, walls, doors, shots... |
| `art/kit/` | Shared parts, colors, metals of each tier |
| `art/objects/<component>/properties.json` | Name and `trigger` of a component, copied into the catalog. Never rules |
| `art/output/` | Images just made by `build.py`, not in git |
| `game/public/objects/` | Images of the game, sent there by `publish.py`: `catalog.json` describes every object, `prompts.json` is for the Assets module |
| `game/src/data/` | Rules and content in JSON: `components.json` (effect; later prices, energy...), `building.json` (largest ship, machines needed to fly), `generation.json` (sizes and styles of the generated ships), `starterShip.json`, `testShip.json` |

Read the relevant document before working on its subject: see "Game and art rules".

## Working rules

- Talk to the user in French. Write project files in English.
- Keep it simple: small team, small budget. No multiplayer, no 3D, no pure sandbox.
- Describe each thing in one place only. Data formats (JSON, types) are described by the code and its comments, never copied in a document.
- Keep documents short. When a rule changes, update every document that mentions it, and remove the old version.
- In the docs, mark anything the team has not decided with **(proposal)**. Put unanswered points under "Open questions".
- Game data must be easy to extend: adding a property should not require a rewrite.
- Commit only when asked.

## Code rules

- **Python only makes the images, in `art/`.** The game never needs it, neither to run nor to be developed: any rule, tool or preview is written in TypeScript, in `game/`.
- `game/src/sim/` holds the rules and calculations. It only imports from `sim/` and `data/`, never PixiJS nor HTML (a test checks it): the simulation decides, the view shows.
- Screens and menus are HTML/CSS; ships, shots and effects are drawn by PixiJS.
- Two modules, each in `sim/` and `view/`: `objects` (how a machine is put together from its images) and `ship` (how a ship is built). `ship` knows `objects`, never the opposite, and a module is only imported by its `index.ts` (tests check both). `sim/generator` makes whole ships by chance and uses both. A new subject is a new folder. See `game/README.md`.
- Draw any object with `ObjectView`, and a whole ship with `openShip()`. A building rule is an entry of `RULES` in `sim/ship/rules.ts`; a ship is changed only with the functions of `sim/ship/build.ts`.
- The ship editor is `openShipyard()` in `screens/shipyard/`, the same for the game and for development. `Editor` decides, `board.ts` and `panels.ts` show.
- A number to balance (price, energy, range...) goes in `game/src/data/components.json`, never in `art/`.
- A development tool is a module: a folder in `game/src/dev/` and one entry in `modules.ts`.
- Rules of combat and building need tests. After a change: `npm run check`, then `npm run e2e` in `game/`, and look at the screenshots in `game/e2e/output/`.
- Add a library only when it is needed.

## Game and art rules

**The rules are not in this file. Before you change, design or answer anything on a subject below, read the files of its line, in this session, even if the task looks small.** They are rules not to break. Do not copy them here.

| Before working on | Read first |
|---|---|
| Ship, tiles, walls, doors, hull, components, storage, effect tiles, energy | `docs/tiles.md`, sections 1 to 4 |
| Generated ships (enemies) | `docs/tiles.md`, section 5, then `game/src/sim/generator/` |
| Combat: weapons, shields, damage | `docs/weapons.md` |
| An image: style, colors, tiers, signs, moving parts | `docs/tiles.md`, section 6, then `art/README.md` and `art/kit/` |
| Shapes of the components | `art/build.py` (`check_composition`, `check_fairness`) |
| Building rules in the code | `game/src/sim/ship/rules.ts` |
| Save file, image catalog | `game/src/sim/ship/ship.ts`, `game/src/sim/objects/catalog.ts` |

## Art rules

- Images are drawn as code by Claude, with `art/kit/`. No image generator.
- **To change or add an object, use the `redraw` skill.** The prompt at the top of the object's file is the reference: update it first, then the drawing.
- Always look at the result before saying it is done.
- Do not edit `game/public/objects/` by hand: change `art/objects/`, build, look, then publish. These files are in git, so that nobody needs Python to work on the game: commit them with the drawing that changed.

```powershell
.\start.bat            # runs the game
python art/build.py    # only after a change in art/: makes the images again in art/output/ (or art\generate.bat)
python art/publish.py  # sends them to the game (or art\publish.bat)
```
