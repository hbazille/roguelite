# Game

TypeScript, [PixiJS](https://pixijs.com) for the drawing, HTML/CSS for the screens, Vite to run and build. No graphic editor.

The game is complete here: code, rules, data and images. The [drawing workshop](../art/README.md), in Python, is only needed to change an image.

## Start

Install [Node](https://nodejs.org), then double-click `start.bat`, at the root of the project: the game opens in its own window of Edge, in full screen, with its own saved ships. **Quit** in the menu stops it. To work on the code:

```powershell
cd game
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Runs the game, updated at each change of the code |
| `npm run play` | What `start.bat` does: `play.mjs` builds the game and runs it in full screen, on its own address, and stops when its window closes. A change of the code is seen at the next start |
| `npm run check` | Types and tests, one second |
| `npm run e2e` | Builds the game and goes through it in Edge, even while `npm run dev` is open, and leaves screenshots in `e2e/output/` |
| `npm run build` | Makes the final version in `dist/` |

If every test fails with "Vitest failed to find...", the terminal is in `d:\` instead of `D:\`: type `cd D:\DEV\LAST_HOPE\game` (with your own path) and try again.

## Folders

| Path | Content |
|---|---|
| `src/sim/` | Rules and calculations, with no display, one folder per subject. Only imports from `data/` |
| `src/data/` | Rules and content, in JSON: `components.json` (rules of each component: a list is one value per tier), `combat.json` (structure of the tiles, shield, fire, air, evasion, hacking, spoils, ransom, choices of the enemy), `crew.json` (number of people, what heals and hurts them, speed of their work), `cargo.json` (what a ship keeps, and how many in a slot), `run.json` (enemies of a run in order, difficulties of the arcade mode, prices, shop, odds of a better machine on an enemy, size and tier of a generated first ship), `building.json` (largest ship, machines needed to fly), `generation.json` (sizes and styles of the generated ships), `starterShip.json`, `starterShipEasy.json`, `starterShipHard.json` and `testShip.json` (ships in the format of the save file; the first is also the one of the shipyard, the last is behind the title), `tutorial.json` (ships of the tutorial, and the places it shows) |
| `src/view/` | Drawing with PixiJS, with the same folders as `sim/`; canvas, camera and colors |
| `src/screens/` | Screens of the game, in HTML/CSS. `home.ts` is the title, `play.ts` its choice of a mode, `options.ts` its options: both are windows made by `titleDialog()`. `quit.ts` closes the game. `wiki/` is the rules for the player: one page for each component and each subject of the ship |
| `src/dev/` | Development modules, one folder each, and their menu. Shared by them: the choice of a saved ship (`shipPicker.ts`), the form of a generated ship (`recipe.ts`) |
| `src/router.ts` | Opens the screen of the address: `#/`, `#/arcade/<difficulty>`, `#/arcade/resume`, `#/tutorial`, `#/tutorial/<chapter>`, `#/rules`, `#/rules/<page>`, `#/dev`, `#/dev/<module>` |
| `src/text/` | Everything the player reads. The English sentence is written where it is used, in `t()`, and is the key of its French one in `fr.json`. The language is the one of the browser, or the one chosen in the options; changing it opens the page again |
| `src/ui.ts`, `src/style.css` | HTML helpers and style |
| `public/objects/` | Images, `catalog.json` and `prompts.json`, sent by `art/publish.py`. Never edited by hand |
| `tests/`, `e2e/` | Tests of the code, test in the browser |

To come, with the first need: `src/audio/` for sounds, started by the same triggers as the animations (`shoot`, `scan`...), and in `src/data/` the events, dialogues, enemies and sectors.

## Subjects and modules

| | Objects | Ship |
|---|---|---|
| Question | How is a machine put together from its images? | How is a ship built from tiles and machines? |
| Rules | `sim/objects/`: `catalog` (what an object is made of), `machine` (what it is doing, which parts are visible), `motion` (how they move) | `sim/ship/`: `grid` (tiles, sides, neighbors, groups), `ship` (format of a ship, tiles taken by a component), `save` (reads a ship from its file), `rules` (what is allowed), `build` (add and remove, each gives a new ship), `hull` (the plain hull), `posts` (pillars of the walls), `spec` (rules of a component at its tier), `seat` (where one sits on a machine), `effect` (effect tiles), `shield` (levels of the shield), `crew` (what the crew cannot reach on foot) |
| Drawing | `view/objects/`: `images` (loading), `objectView`, `tiles` (sizes), `picture` (a still picture, for the panels) | `view/ship/`: `shipView`, `bubble` (the shield) and `envelope` (its round shape, close around the ship), `marks` (outlines and colors over the tiles) |
| To use it | `await loadImages(objects)`, `new ObjectView(object)`, then `update(state, seconds)` at each frame | `problems(ship, objects)`, `await openShip(ship, objects)`, then `update(stateOf, seconds)` |

- **The ship knows the objects, never the opposite.** An object can be drawn alone, in a shop for example.
- The `index.ts` of a module is its only door: other folders never import its inner files.
- `tests/architecture.test.ts` checks these limits. All the code rules are in [CLAUDE.md](../CLAUDE.md).
- `sim/generator/` makes whole ships: `generateShip({ seed, size, tier, style, shape, prize }, objects)`. `prize`: the odds of one machine of the tier above. It knows the ship, never the opposite. `shapes` draws the floor, `machines` places the components, `rooms` adds walls and doors, `generate` runs them, checks the result with the building rules, and starts again when it is wrong.
- `sim/live/` makes a ship live, and `sim/battle/` makes two of them fight, see below. The battle knows the living ship, never the opposite. `sim/run/` puts battles one after the other, see below.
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
| Something new that a shot does | A property of `Shot`, read in `strike()`, `sim/live/damage.ts` |
| Something that happens with time (boarders...) | One function in `SYSTEMS`, `sim/live/step.ts` |
| An order of the player | One entry of `Order` in `sim/live/step.ts` |
| A work of the crew | One entry of `JOBS` in `sim/live/work.ts`, with its image in `view/live/people.ts` and its pointer in `screens/flight/pointer.ts` |
| An item to keep | One entry in `data/cargo.json` |
| A mode of the game | One line in `screens/play.ts`, its address in `router.ts` |
| A chapter of the tutorial | Its ships in `data/tutorial.json`, one file in `screens/tutorial/chapters/`, one line in `CHAPTERS`, and what the player does in `tests/tutorial.test.ts`. Its ships are checked in `tests/lessonShips.test.ts` |
| A page of the rules | One entry in a file of `screens/wiki/pages/`, its numbers read from the data or from `sim/`. A component without its page is refused by `tests/wiki.test.ts` |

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
- Inside `sim/live/`: `energy` (status and level of a machine), `gauge` (the energy of several machines of one kind), `action` (reload, shots), `defense` (a shot that comes closer: dodged, shot down, or taken), `damage`, `shield`, `drones`, `hazards` (fire, breach, air of each tile), `crew` (who is aboard, health), `work` (what they do, by urgency, and `jobAt()`: what they would do on a tile), `walk` (ways on foot), `place` (where they are seen), `hold` (storages), `hacking`, `sight`, `drive` (jump and evasion), `defeat`.
- **A battle is two living ships**: `startBattle(first, second)`, then `stepBattle(battle)` and `giveIn(battle, who, order)`. The `shot` events of one become the `hit()` of the other. `captain` commands the enemy, with the orders of the player and what its sensors show: `targets` chooses where to shoot, `truce` when to pay or flee. While `battle.offer` is there, an enemy waits for the answer and time stops. At the end, `battle.end` has the winner and the spoils (none when the reactor exploded), who jumped away, or who paid.
- **A run is plain data that never changes**: `startRun(ship, objects, seed)`, then `nextBattle(run)`, `afterBattle(run, battle)`, `claim(run, choice)` and `leave(run, ship)` each give a new one. `sim/run/build.ts` compares the ship of the run with the one being built: the difference is the price, so that undoing costs nothing. One file per thing the player does at a stop: `spoils`, `build`, `hold` (slots of the storage), `shop`, `jump`; `run.hold` has the items, `run.reserve` the components that are not on the ship, put there by `setAside()`, left behind by `abandon()`, and `isFull()` and `surplusOf()` say if there is room; `trip` goes from one battle to the next. `save` makes a run a small text, and reads it again.
- `screens/run/run.ts` shows it: `openRun()` starts it with a ship, then `openFlight()`, `openShipyard()` with its `trip`, and again. `arcade.ts` is the first mode of the game: a run with the ship and the goods of a difficulty (`DIFFICULTIES` in `sim/run/difficulty.ts`), kept in the browser by `backup.ts` so that the title can resume it. The development module Battle opens the same run, once the ship and its enemies are chosen.
- `view/live/` draws it and never decides: `openLiveShip(live)`, then `show(events, seconds)` and `update(seconds, now)`: the time of the ship, then the one of the player, which a pause does not stop. `people` puts the images of the crew together, and `people.chosen` cheers. `incoming` shows what arrives, `effects` what leaves and the impacts, `shotView` is one shot that flies, with its flame, `beam` draws the lasers, which stop at the shield when it blocks them. When a tile is lost, the ship is drawn again from `remainsOf(live)`.
- `screens/flight/` is the screen where it is commanded: `helm` (orders, selection, time, log, with no display), `news` (what an event tells), `pointing` (what is under the cursor), `pointer` (its image), `deck` (one ship in its own view: canvas, camera, marks, shots that arrive), `stage` (the ship of the player, and the enemy beside it during a battle), `panels/` (`topBar` with the `hold`, `crew`, `systems` at the bottom made of `system` (one sign) and `weapon` (one card), `inspector`, `log`). Two folders are only for a battle, each behind its `index.ts`: `aiming/` (the choice of a target: the choice, its marks on the ship, the arrows of the sides around it) and `battle/` (view of the enemy, the line that shares the screen, escape, ransom, end with its rewards). The game will use it as it is; the development module only adds its `tools`.
- What another ship does to it: `hit()` for a shot, `hack()` for its hacking station. What it sees of it: `sightOf(ship)`, then `sight` of `LiveShipView`.
- Not done yet: boarders, and the jump itself (`driveOf()` says if it is possible).

## The shipyard

`screens/shipyard/` is the screen where the player builds the ship. It is made for the game: `openShipyard()` receives the ship, the `parts` that can be taken for free, or the `trip` of a run, and `save`.

| File | Role |
|---|---|
| `editor.ts` | Tools, component in hand, selection, undo. No display. `intent()` says what a click would do and why it is refused: the preview and the click both use it |
| `target.ts` | What the player points at, and the ship without it |
| `keys.ts` | The keyboard |
| `board.ts` | The yard, the ship, what is in hand, and the gestures, with PixiJS |
| `scenery.ts` | What `board.ts` draws around the ship: the board, the sign on machines that nobody can use |
| `preview.ts` | What the machines are shown doing: the whole ship with Activate, or the selected one alone. No display |
| `panels/`, `shipyard.css` | One file per panel: `partsPanel` (every part), `partCard`, `dock` (tools), `inspector` (selection: commands and details), `topBar`, `checklist` (machines needed to fly), `generatorDock` |
| `trip/` | All that a run adds, behind its `index.ts`: `Depot` (an editor that pays with scrap and the reserve, with no display), `storagePanel` (made of `counters`), `reservePanel` and `shopPanel` (a `window` in the middle, opened by its button in the top bar) |
| `../controls/` | Shared with the other screens: buttons, tier choice, `icons` (commands), `signs` (one for each component and item, the same as those painted on the machines: a new one is a line there), `meters` (bars of cells, signs with a value, machines of one kind as a disc), facts of a component, `objectCard` (what a large card says about it, or two short lines, compared with the one aboard), `shape` (the tiles it takes), `painter` (draws a panel once its images are loaded), `plates.css` (the grid of the panels around a view: they never cover each other). The frame with its stars is in `src/style.css` |
| `shipyard.ts` | Puts them together |

Keys: `V` `F` `W` `D` `X` tools, `1` to `4` tier, `R` turn, `M` move, `C` copy, `O` open a door, `Del` remove, `P` activate the ship, `Home` center, `Ctrl+Z` / `Ctrl+Y`, `Esc`. Right drag always moves the view.

## The tutorial

`screens/tutorial/` teaches the game in the real screens: `openFlight()` and `openShipyard()` receive a `guide`, the panel that says what to do. A chapter is a list of steps (`Step` in `lesson.ts`): one short sentence, the rule behind it, `isDone()` that looks at the ship to check the player, and `show()` that says what is lit, on the ship or among the buttons, and what keeps the player from doing it. A step without `isDone()` is only read: "Understood" is lit, and the player clicks it. The end of a battle waits for the steps to read (`waits` of `Fight`).

| File | Role |
|---|---|
| `chapters/` | One file per chapter: its steps only. `flying.ts` has what the chapters in flight share |
| `plans.ts` | The ships of a chapter, from `data/tutorial.json` |
| `lesson.ts` | Goes from one step to the next. No display |
| `briefing.ts` | The windows in the middle of the screen: before the first step, what the chapter is about; after the last one, what it taught (`learned`) |
| `lights.ts` | A golden frame on what the step talks about, with an arrow on what to click |
| `coach.ts`, `scene.ts` | The panel over the ship; the chapter in its screen |
| `pages.ts`, `progress.ts` | The list of the chapters; the chapters done, kept in the browser |

## Add a screen or a development module

A screen is a function that fills an element, and returns what to clean when it closes (`Screen` in `src/screens/screen.ts`).

For a development module, make a folder in `src/dev/` and add an entry in `src/dev/modules.ts`: it appears in the menu. An entry without `load` is announced but closed.

| Module | What it does |
|---|---|
| Assets | Every version and tier of a component, animated. Click or use the arrow keys to select; wheel to scroll, Ctrl + wheel to zoom, drag to move. On the right: large view, state (off, running, in action), charges or stored items, separate parts (point at one to see its places), prompt to copy. Each object has its own address |
| Ship editor | The shipyard, with every part for free. The ships are kept in the browser (`screens/fleet.ts`): choose one at the top left. **Save** keeps the changes, **Save as new** keeps them under another name and leaves the first ship as it was, **Delete** forgets the ship. Changes that are not saved stay as a draft: Ship test uses it, Battle does not. **Generate a ship**, at the bottom right: choose its criteria, then **New ship**; changing a criterion keeps the seed. Menu: new ship, rename, back to the saved ship, export and import a file. **Test** opens the next module |
| Ship test | One of your ships, alive: choose it at the top left. Bottom: every machine, as a round sign (its color: what it does; its ring: its structure; the bars above: its energy). A click on the sign, or on **On** / **Off** below it, switches it; the pointer on it shows its details. Several machines of one kind, as the engines, share one sign: each click takes more energy, then starts again from none. Machines that act are on cards: **Shoot** (or **Launch**, **Hack**) acts once, now; **Auto** does it each time they are ready. Right: what an enemy of any tier can do: shoot with any weapon and from any side, hack a door or a machine, see the ship with its sensors; and repair. A click on a door opens it; a click on someone, then on a tile or a machine, sends them there; they stay chosen until a right click or `Esc`; a click on a counter of the hold adds some. `Space` pause, `R` start again, `Home` center, `Esc` |
| Battle | The arcade mode with any ship. On the first screen, choose your ship (saved in the shipyard, or generated) and your enemy (those of a run, from a chosen place, or generated); a generated ship is set by its size, tier, style, shape and seed. A chosen enemy seed gives the first enemy, the next ones follow from it. Then **Start**: the battle waits, paused. Your ship is on the left of the screen, the enemy on the right; drag the line between them to see one larger. Aim a weapon with the red target on its card, then a click on the enemy; for missiles, a second click chooses the side. It shoots by itself from there. **Launch** on a drone bay sends drones, **Jump away** at the top flees. An enemy that is losing may offer a ransom. After a victory, choose a reward: the scrap or one component, unless the reactor exploded. Then the shipyard: build, buy in the **Shop** (button at the top), then **Jump** |
