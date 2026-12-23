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

## Folders

| Path | Content |
|---|---|
| `src/sim/` | Rules and calculations, with no display. Only imports from `data/` |
| `src/data/` | Rules and content, in JSON: `components.json` (rules of each component), `testShip.json` (ship behind the title, in the format of the save file) |
| `src/view/` | Drawing with PixiJS: images, objects and their animations, camera |
| `src/screens/` | Screens of the game, in HTML/CSS |
| `src/dev/` | Development modules, one folder each |
| `src/router.ts` | Opens the screen of the address: `#/`, `#/dev`, `#/dev/<module>` |
| `src/ui.ts`, `src/style.css` | HTML helpers and style |
| `public/objects/` | Images, `catalog.json` and `prompts.json`, sent by `art/publish.py`. Never edited by hand |
| `tests/`, `e2e/` | Tests of the code, test in the browser |

To come, with the first need: `src/audio/` for sounds, started by the same triggers as the animations (`shoot`, `thrust`...), and in `src/data/` the events, dialogues, enemies and sectors.

## Draw something

- `loadCatalog()` reads every object, `loadImages(objects)` loads the images of the ones to show.
- `new ObjectView(object)` puts one object together. Call its `update(state, seconds)` at each frame: `state` says if the machine is active and how many charges or items it has.
- `openShip(ship, objects)` loads and draws a whole ship: floor, hull, components, walls, doors and damage.

The rules of the ship are in `src/sim/`: `cellsOf()` gives the tiles of a turned component, `problems()` what breaks the building rules, `hullOf()` the plain hull, `tilesAround()` the effect tiles.

## Add a screen or a development module

A screen is a function that fills an element, and returns what to clean when it closes (`Screen` in `src/router.ts`).

For a development module, make a folder in `src/dev/` and add an entry in `src/dev/modules.ts`: it appears in the menu. An entry without `load` is announced but closed.

| Module | What it does |
|---|---|
| Assets | Every version and tier of a component, animated. Click or use the arrow keys to select; wheel to scroll, Ctrl + wheel to zoom, drag to move. On the right: large view, trigger, charges or stored items, separate parts (point at one to see its places), prompt to copy. Each object has its own address |
| Ship editor | To do |
