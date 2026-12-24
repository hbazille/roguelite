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
| `src/data/` | Rules and content, in JSON: `components.json` (rules of each component: a list is one value per tier), `combat.json` (structure of the tiles, shield, fire, air, evasion, hacking, spoils, choices of the enemy), `crew.json` (number of people, what heals and hurts them, speed of their work), `cargo.json` (what a ship keeps, and how many in a slot), `building.json` (largest ship, machines needed to fly), `generation.json` (sizes and styles of the generated ships), `starterShip.json` and `testShip.json` (ships in the format of the save file; the second is behind the title) |
| `src/view/` | Drawing with PixiJS, with the same folders as `sim/`; canvas, camera and colors |
| `src/screens/` | Screens of the game, in HTML/CSS |
| `src/dev/` | Development modules, one folder each, and their menu |
| `src/router.ts` | Opens the screen of the address: `#/`, `#/dev`, `#/dev/<module>` |
| `src/ui.ts`, `src/style.css` | HTML helpers and style |
| `public/objects/` | Images, `catalog.json` and `prompts.json`, sent by `art/publish.py`. Never edited by hand |
| `tests/`, `e2e/` | Tests of the code, test in the browser |

To come, with the first need: `src/audio/` for sounds, started by the same triggers as the animations (`shoot`, `scan`...), and in `src/data/` the events, dialogues, enemies and sectors.

## Subjects and modules

| | Objects | Ship |
|---|---|---|
| Question | How is a machine put together from its images? | How is a ship built from tiles and machines? |
| Rules | `sim/objects/`: `catalog` (what an object is made of), `machine` (what it is doing, which parts are visible), `motion` (how they move) | `sim/ship/`: `grid` (tiles, sides, neighbors, groups), `ship` (format of a ship, tiles taken by a component), `save` (reads a ship from its file), `rules` (what is allowed), `build` (add and remove, each gives a new ship), `hull` (the plain hull), `posts` (pillars of the walls), `spec` (rules of a component at its tier), `effect` (effect tiles), `shield` (levels of the shield), `crew` (what the crew cannot reach on foot) |
| Drawing | `view/objects/`: `images` (loading), `objectView`, `tiles` (sizes) | `view/ship/`: `shipView`, `bubble` (the shield), `marks` (outlines and colors over the tiles) |
| To use it | `await loadImages(objects)`, `new ObjectView(object)`, then `update(state, seconds)` at each frame | `problems(ship, objects)`, `await openShip(ship, objects)`, then `update(stateOf, seconds)` |

- **The ship knows the objects, never the opposite.** An object can be drawn alone, in a shop for example.
- The `index.ts` of a module is its only door: other folders never import its inner files.
- `tests/architecture.test.ts` checks these limits. All the code rules are in [CLAUDE.md](../CLAUDE.md).
- `sim/generator/` makes whole ships: `generateShip({ seed, size, tier, style, shape }, objects)`. It knows the ship, never the opposite. `shapes` draws the floor, `machines` places the components, `rooms` adds walls and doors, `generate` runs them, checks the result with the building rules, and starts again when it is wrong.
- `sim/live/` makes a ship live, and `sim/battle/` makes two of them fight, see below. The battle knows the living ship, never the opposite.
- `sim/random.ts` is the only source of chance.
- A new subject (sectors...) is a new folder in `sim/`, and one in `view/` if it is drawn.

| To add | Where |
|---|---|
| An object, a version, a tier | Nothing to write in the game: it comes with the catalog |
| A type of animation | `Animation` in `sim/objects/catalog.ts`, then `pose()` in `motion.ts` |
| A building rule | One entry of `RULES` in `sim/ship/rules.ts` |
| A size or a style of generated ship | One entry in `data/generation.json` |
| A silhouette of generated ship | One entry of `SHAPES` in `sim/generator/shapes.ts` |
| A property of a component (price, energy...) | `data/components.json`, and its type in `sim/ship/spec.ts` |
| A weapon | Its properties in `data/components.json`: `reload`, `shots`, `ammo`, `shot`. No code |
| Something new that a shot does | A property of `Shot`, read in `hit()`, `sim/live/damage.ts` |
| Something that happens with time (boarders...) | One function in `SYSTEMS`, `sim/live/step.ts` |
| An order of the player | One entry of `Order` in `sim/live/step.ts` |
| A work of the crew | `work()` in `sim/live/crew.ts` |
| An item to keep | One entry in `data/cargo.json` |

## A ship that lives

| | Where | When it changes |
|---|---|---|
| Plan: what is built | `Ship`, the save file | In the shipyard only |
| Rules: what a machine can do | `data/components.json`, read by `specOf()` | When balancing |
| Life: structure, energy, reload, fire, air, crew, hold | `LiveShip`, made by `launch(ship, objects)` | All the time, only in its `state` |

```ts
const live = launch(ship, objects, { rocket: 2 }, seed, crewFor(ship));
step(live);                                       // 1/30 of a second, always the same
give(live, { do: "switch", machine: 3, on: false }); // returns why it is refused, or nothing
hit(live, shot, [12, 8], "south");                // a shot from another ship
takeEvents(live);                                 // what happened: shots, impacts, fires, tiles lost...
```

- **The same orders always give the same battle**: fixed steps, and chance comes from a seed kept in the ship. 
- Inside `sim/live/`: `energy` (status and level of a machine), `action` (reload, shots), `damage`, `shield`, `drones`, `hazards` (fire, breach, air of each tile), `crew` (health and work), `walk` (ways on foot), `hold` (storages), `hacking`, `sight`, `drive` (jump and evasion), `defeat`.
- **A battle is two living ships**: `startBattle(first, second)`, then `stepBattle(battle)` and `giveIn(battle, who, order)`. The `shot` events of one become the `hit()` of the other. `captain` commands the enemy, with the orders of the player and what its sensors show. At the end, `battle.end` has the winner and the spoils, then `claim(battle, choice)`.
- `view/live/` draws it and never decides: `openLiveShip(live)`, then `show(events, seconds)` and `update(seconds)`. When a tile is lost, the ship is drawn again from `remainsOf(live)`.
- `screens/flight/` is the screen where it is commanded: `helm` (orders, selection, time, log, with no display), `deck` (one ship on the screen), `stage` (one or two decks, the shots between them and the pointer), `panels/`. The game will use it as it is; the development module only adds its `tools`.
- What another ship does to it: `hit()` for a shot, `hack()` for its hacking station. What it sees of it: `sightOf(ship)`, then `sight` of `LiveShipView`.
- Not done yet: boarders, the jump itself (`driveOf()` says if it is possible), a use for the drones in storage, and what becomes of a component taken after a battle: nothing is kept between two battles. The crew is drawn by code in `view/live/people.ts` until it has images.

## The shipyard

`screens/shipyard/` is the screen where the player builds the ship. It is made for the game: `openShipyard()` receives the ship, the `parts` that can be taken (all of them in the development module, the offers of the shop later) and `save`.

| File | Role |
|---|---|
| `editor.ts` | Tools, component in hand, selection, undo. No display. `intent()` says what a click would do and why it is refused: the preview and the click both use it |
| `board.ts` | The yard, the ship, what is in hand, and the gestures, with PixiJS |
| `scenery.ts` | What `board.ts` draws around the ship: the board, the sign on machines out of reach of the crew |
| `preview.ts` | What the machines are shown doing: the whole ship with Activate, or the selected one alone. No display |
| `panels/`, `shipyard.css` | One file per panel: `partsPanel`, `dock` (tools), `inspector` (selection: commands and details), `topBar`, `generatorDock` |
| `../controls/` | Shared with the other screens: buttons, tier choice, gauges, icons, facts of a component, style of the plates |
| `shipyard.ts` | Puts them together, keyboard |

Keys: `V` `F` `W` `D` `X` tools, `1` to `4` tier, `R` turn, `M` move, `C` copy, `O` open a door, `Del` remove, `P` activate the ship, `Home` center, `Ctrl+Z` / `Ctrl+Y`, `Esc`. Right drag always moves the view.

## Add a screen or a development module

A screen is a function that fills an element, and returns what to clean when it closes (`Screen` in `src/screens/screen.ts`).

For a development module, make a folder in `src/dev/` and add an entry in `src/dev/modules.ts`: it appears in the menu. An entry without `load` is announced but closed.

| Module | What it does |
|---|---|
| Assets | Every version and tier of a component, animated. Click or use the arrow keys to select; wheel to scroll, Ctrl + wheel to zoom, drag to move. On the right: large view, state (off, running, in action), charges or stored items, separate parts (point at one to see its places), prompt to copy. Each object has its own address |
| Ship editor | The shipyard, with every part for free. The ship is kept in the browser. **Generate a ship**, at the bottom right: choose its criteria, then **New ship**; changing a criterion keeps the seed. Menu: starter ship, test ship, empty yard, export and import a file. **Test** opens the next module |
| Ship test | The ship of the editor, alive. Left: every machine, its switch and energy, its structure, its action (**Auto**: as soon as it is ready). Right: the selected tile. Bottom: what an enemy of any tier can do: shoot with any weapon and from any side, hack a door or a machine, see the ship with its sensors; and repair. A click on a door opens it; a click on someone, then on a tile or a machine, sends them there; a click on a counter of the hold adds some. `Space` pause, `R` start again, `Home` center, `Esc` |
| Battle | The ship of the editor against a generated one. Aim each weapon with its target button, then a click on the enemy; it shoots by itself from there. Bottom: size and tier of the enemy, **New enemy** |
