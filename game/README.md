# Game

TypeScript, [PixiJS](https://pixijs.com) for the drawing, HTML/CSS for the screens, Vite to run and build. No graphic editor.

The game is complete here: code, rules, data and images. The [drawing workshop](../art/README.md), in Python, is only needed to change an image.

## Start

Install [Node](https://nodejs.org), then double-click `start.bat`, at the root of the project. Or:

```powershell
cd game
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Runs the game, updated at each change of the code |
| `npm run check` | Types and tests, one second |
| `npm run e2e` | Builds the game and goes through it in Edge, even while `npm run dev` is open, and leaves screenshots in `e2e/output/` |
| `npm run build` | Makes the final version in `dist/` |

If every test fails with "Vitest failed to find...", the terminal is in `d:\` instead of `D:\`: type `cd D:\DEV\LAST_HOPE\game` (with your own path) and try again.

## Folders

| Path | Content |
|---|---|
| `src/sim/` | Rules and calculations, with no display, one folder per subject. Only imports from `data/` |
| `src/data/` | Rules and content, in JSON: `components.json` (rules of each component), `building.json` (largest ship, machines needed to fly), `generation.json` (sizes and styles of the generated ships), `starterShip.json` and `testShip.json` (ships in the format of the save file; the second is behind the title) |
| `src/view/` | Drawing with PixiJS, with the same folders as `sim/`; canvas, camera and colors |
| `src/screens/` | Screens of the game, in HTML/CSS |
| `src/dev/` | Development modules, one folder each, and their menu |
| `src/router.ts` | Opens the screen of the address: `#/`, `#/dev`, `#/dev/<module>` |
| `src/ui.ts`, `src/style.css` | HTML helpers and style |
| `public/objects/` | Images, `catalog.json` and `prompts.json`, sent by `art/publish.py`. Never edited by hand |
| `tests/`, `e2e/` | Tests of the code, test in the browser |

To come, with the first need: `src/audio/` for sounds, started by the same triggers as the animations (`shoot`, `scan`...), and in `src/data/` the events, dialogues, enemies and sectors.

## Two subjects, two modules, and a generator

| | Objects | Ship |
|---|---|---|
| Question | How is a machine put together from its images? | How is a ship built from tiles and machines? |
| Rules | `sim/objects/`: `catalog` (what an object is made of), `machine` (what it is doing, which parts are visible), `motion` (how they move) | `sim/ship/`: `grid` (tiles, sides, neighbors, groups), `ship` (format of a ship, tiles taken by a component), `save` (reads a ship from its file), `rules` (what is allowed), `build` (add and remove, each gives a new ship), `hull` (the plain hull), `posts` (pillars of the walls), `effect` (effect tiles), `shield` (levels of the shield), `crew` (what the crew cannot reach on foot) |
| Drawing | `view/objects/`: `images` (loading), `objectView`, `tiles` (sizes) | `view/ship/`: `shipView`, `bubble` (the shield) |
| To use it | `await loadImages(objects)`, `new ObjectView(object)`, then `update(state, seconds)` at each frame | `problems(ship, objects)`, `await openShip(ship, objects)`, then `update(stateOf, seconds)` |

- **The ship knows the objects, never the opposite.** An object can be drawn alone, in a shop for example.
- The `index.ts` of a module is its only door: other folders never import its inner files.
- `tests/architecture.test.ts` checks these limits. All the code rules are in [CLAUDE.md](../CLAUDE.md).
- `sim/generator/` makes whole ships: `generateShip({ seed, size, tier, style, shape }, objects)`. It knows the ship, never the opposite. `shapes` draws the floor, `machines` places the components, `rooms` adds walls and doors, `generate` runs them, checks the result with the building rules, and starts again when it is wrong.
- A new subject (combat, crew...) is a new folder in `sim/`, and one in `view/` if it is drawn.

| To add | Where |
|---|---|
| An object, a version, a tier | Nothing to write in the game: it comes with the catalog |
| A type of animation | `Animation` in `sim/objects/catalog.ts`, then `pose()` in `motion.ts` |
| A building rule | One entry of `RULES` in `sim/ship/rules.ts` |
| A size or a style of generated ship | One entry in `data/generation.json` |
| A silhouette of generated ship | One entry of `SHAPES` in `sim/generator/shapes.ts` |
| A property of a component (price, energy...) | `data/components.json` |

## The shipyard

`screens/shipyard/` is the screen where the player builds the ship. It is made for the game: `openShipyard()` receives the ship, the `parts` that can be taken (all of them in the development module, the offers of the shop later) and `save`.

| File | Role |
|---|---|
| `editor.ts` | Tools, component in hand, selection, undo. No display. `intent()` says what a click would do and why it is refused: the preview and the click both use it |
| `board.ts` | The yard, the ship, what is in hand, and the gestures, with PixiJS |
| `marks.ts`, `scenery.ts` | What `board.ts` draws around the ship: outlines, crosses, free places; the board, the sky, the sign on machines out of reach of the crew |
| `preview.ts` | What the machines are shown doing: the whole ship with Activate, or the selected one alone. No display |
| `panels/`, `shipyard.css` | One file per panel: `partsPanel`, `dock` (tools), `inspector` (selection: commands and details), `topBar`, `generatorDock` |
| `controls.ts`, `icons.ts` | Buttons, tier choice and icons shared by the panels |
| `shipyard.ts` | Puts them together, keyboard |

Keys: `V` `F` `W` `D` `X` tools, `1` to `4` tier, `R` turn, `M` move, `C` copy, `O` open a door, `Del` remove, `P` activate the ship, `Home` center, `Ctrl+Z` / `Ctrl+Y`, `Esc`. Right drag always moves the view.

## Add a screen or a development module

A screen is a function that fills an element, and returns what to clean when it closes (`Screen` in `src/screens/screen.ts`).

For a development module, make a folder in `src/dev/` and add an entry in `src/dev/modules.ts`: it appears in the menu. An entry without `load` is announced but closed.

| Module | What it does |
|---|---|
| Assets | Every version and tier of a component, animated. Click or use the arrow keys to select; wheel to scroll, Ctrl + wheel to zoom, drag to move. On the right: large view, state (off, running, in action), charges or stored items, separate parts (point at one to see its places), prompt to copy. Each object has its own address |
| Ship editor | The shipyard, with every part for free. The ship is kept in the browser. **Generate a ship**, at the bottom right: choose its criteria, then **New ship**; changing a criterion keeps the seed. Menu: starter ship, test ship, empty yard, export and import a file |
