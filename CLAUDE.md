# CLAUDE.md

Last Hope (working title): a 2D steampunk cartoon space roguelite where you build your ship tile by tile. Team: Felix and Hugo. The game is made with TypeScript and PixiJS, without any graphic editor: everything is code. It is at its start: a title screen, a tutorial, an arcade mode and development modules.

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
| `art/objects/` | One folder per component, one file per machine: its prompt, the shapes of all its versions, then its drawing. `shared/` holds the plain hull, walls, doors, shots, crew, pointers... |
| `art/kit/` | Shared parts, colors, metals of each tier |
| `art/objects/<component>/properties.json` | Name and `trigger` of a component, copied into the catalog. Never rules |
| `art/output/` | Images just made by `build.py`, not in git |
| `game/public/objects/` | Images of the game, sent there by `publish.py`: `catalog.json` describes every object, `prompts.json` is for the Assets module |
| `game/src/data/` | Rules and content in JSON, file by file in `game/README.md` |
| `game/src/text/` | What the player reads, in English and in French |

Read the relevant document before working on its subject: see "Game and art rules".

## Working rules

- Talk to the user in French. Write project files in English. The game itself is in English and in French.
- Keep it simple: small team, small budget. No multiplayer, no 3D, no pure sandbox.
- Describe each thing in one place only. Data formats (JSON, types) are described by the code and its comments, never copied in a document.
- Keep documents short. When a rule changes, update every document that mentions it, and remove the old version.
- In the docs, mark anything the team has not decided with **(proposal)**. Put unanswered points under "Open questions".
- Game data must be easy to extend: adding a property should not require a rewrite.
- Commit only when asked.

## Code rules

`tests/architecture.test.ts` checks the rules marked **[test]**: `npm run check` fails when one is broken. Change the rule here and in the test, never go around it.

**Where code goes**

- **Python only makes the images, in `art/`.** The game never needs it, neither to run nor to be developed: any rule, tool or preview is written in TypeScript, in `game/`.
- Each part of `game/src/` only imports what is below it **[test]**:

| Part | Content | Can import |
|---|---|---|
| `dev/` | Development modules, their menu | Everything below |
| `screens/` | Screens of the game, in HTML/CSS. Never imports `dev/` | `view`, `sim`, `data`, `text`, `ui.ts` |
| `view/` | Drawing with PixiJS: ships, shots, effects | `sim`, `text` |
| `sim/` | Rules and calculations, no PixiJS nor HTML: the simulation decides, the view shows | `data`, `text` |
| `data/`, `text/`, `ui.ts` | JSON; sentences in each language; HTML helpers | Nothing |

- A subject (`objects`, `ship`, `generator`, `live`, `battle`, `run`...) is a folder in `sim/`, and one in `view/` if it is drawn. Others only import its `index.ts` **[test]**: any folder with an `index.ts` has this only door, also in `screens/`. `ship` knows `objects`; `generator` and `live` know `ship`; `battle` knows `live`; `run` knows them all; never the opposite **[test]**. No import loops **[test]**.
- What the game will need is never written in `dev/`: a development tool only calls the code of the game.
- A number to balance goes in `game/src/data/`, never in the code nor in `art/`.

**Before writing a helper, use the one that exists**

| Need | Use |
|---|---|
| Tiles: neighbors, sides, names in a Set, groups that hold together | `sim/ship/grid.ts`: `around`, `key`, `edgeKey`, `groupsOf`... Never compare or walk through tiles by hand |
| Tiers, id of an object in a tier | `TIERS`, `idOf(name, tier)` |
| What kind of object it is | `isShared`, `isStorage`, `isBridge`, `isShield`, `isExtinguisher`, `isInfirmary`, `actionOf` in `sim/objects`: a component name is compared in one place only |
| What a machine is doing | `Mode` and `stateIn(mode, level)` |
| The machine that stands on a tile, in a living ship | `machineAt()` in `sim/live`: a machine without any floor left is no longer there |
| Where someone of the crew is, what they would do on a tile | `placeOf()`, `memberAt()`, `jobAt()` in `sim/live`; the seat of a machine: `seatOf()` in `sim/ship` |
| Change, check, read a ship | `sim/ship/build.ts`, an entry of `RULES` in `rules.ts`, `readShip()` |
| Rules of a component at its tier: structure, energy, shot... | `specOf(object)`, from `components.json`. A weapon is a sum of properties, never code of its own |
| Make a ship live: energy, actions, damage | `sim/live`: `launch()`, then only `step()`, `give(order)`, `hit()`, `repair()`. The player, an enemy and a test give the same orders |
| What a ship keeps | `store`, `take`, `stockOf`, `slotsOf` in `sim/live`: never touch the slots by hand |
| Two ships that fight | `sim/battle`: `startBattle()`, then only `stepBattle()`, `giveIn()` |
| A component that is not on the ship | `setAside()` in `sim/run/hold.ts`: the reserve; its room: `isFull()`, `surplusOf()`. The storage only has missiles and drones |
| A window over the title | `titleDialog()` in `screens/dialog.ts` |
| A way back, at the top left | `brand()` in `screens/controls/`, or a link of class `.back` |
| A window over the shipyard | `dialogWindow()` in `screens/shipyard/trip/` |
| A run: spoils, prices, what can be built, the next enemy | `sim/run`: each function gives a new `Run`. `whyNotBuild()`, `whyNotBuy()`, `whyNotLeave()` say why it is refused |
| Keep a run and read it again | `pack()`, `unpack()` in `sim/run`; in the browser, `screens/run/backup.ts` |
| A mode where battles follow each other | `openRun()` in `screens/run/`: the ship, its enemies, where to go back |
| Screens that follow each other | `openSeries()` in `screens/screen.ts` |
| Draw an object, a ship | `ObjectView`, `openShip()`, `openLiveShip()` |
| Canvas, animation, colors | `openCanvas()`, `eachFrame()`, `view/colors.ts` (same values as `style.css` **[test]**) |
| Look of a page: colors, frame | The variables of `style.css`, `.panel` or `.plate`, `.trial` or `.button.next` (next step), `.plain` (other buttons). Style: `docs/tiles.md`, section 7 |
| Any text that the player reads | `t("English sentence with {count}", { count })`, and its line in `text/fr.json`, refused without it **[test]**. A name that comes from the data: `translate(name)`. Never glue pieces of a sentence together. French is longer: a word on a small button may stay in English, like On and Off. `dev/assets/`, the tool of the drawings, stays in English |
| The ships of the player | `Fleet` in `screens/fleet.ts` |
| Teach something to the player | A chapter in `screens/tutorial/chapters/`. When a rule or a button changes, its lesson follows |
| Explain a rule to the player | A page of `screens/wiki/pages/`, with its numbers from the data or from `sim/`, never written by hand. When a rule changes, its page follows |
| HTML | `el()`, `choice()`, `press()`, `replace()` in `ui.ts` |
| The tile under a point | `tileUnder()` |
| Draw a panel only when it changes, with images | `painter()` in `screens/controls/` |
| Buttons, gauges, icons, panels around a view | `screens/controls/`: `meters.ts` for bars, chips and machines as discs, `sign(id)` for a component or an item, the grid of `plates.css` for the places |
| Ship that flies and fights, in the game or in development | `openFlight()`. `Helm` decides, `stage.ts` and `panels/` show. What a battle adds is in `aiming/` and `battle/` |
| Ship editor, in the game or in development | `openShipyard()`. `Editor` decides, `board.ts` and `panels/` show. What a run adds is in `trip/`: `Depot` decides |

**How code is written**

- Names say what it is, in plain English: a function is a verb or what it returns (`cellsOf`, `hullOf`), a yes/no starts with `is`, `has` or `can`. Constants are in `CAPITALS`, files in `camelCase.ts`.
- One file, one job, 300 lines at most; one line, 160 characters at most **[test]**. A function that needs titles inside to be read is cut into functions with these names.
- Plain functions and objects. A class only for what keeps a state (`Editor`, `Camera`) or extends PixiJS.
- What `sim/` exports changes nothing it receives: it returns a new value. Only `sim/live` changes the `state` of a living ship, and `sim/battle` its battle, as plain data; the plan of a ship never changes. Chance comes from a seed (`Random`), never from `Math.random()`.
- Types: no `any`; `as` only for JSON, positions, rotations and HTML elements; `!` only when the line before proves it.
- A comment says why, or what a name cannot say, in one or two sentences. Every exported function has one, unless its name is enough.
- What is opened is closed: a screen returns its cleanup, listeners use an `AbortController`, and an `await` is followed by a check that the screen is still open.
- An error that the player can meet is shown; the others are thrown, never hidden.
- Write twice, share the third time. No option, no parameter and no layer for a need that does not exist yet. Delete what is no longer used.
- Add a library only when it is needed.

**Before saying it is done**

- Rules of combat, building and generation need tests. A refactor changes no behavior: compare before and after.
- `npm run check`, then `npm run e2e` in `game/`, and look at the screenshots in `game/e2e/output/`.
- Update `game/README.md` when a file or a folder changes its role.

## Game and art rules

**The rules are not in this file. Before you change, design or answer anything on a subject below, read the files of its line, in this session, even if the task looks small.** They are rules not to break. Do not copy them here.

| Before working on | Read first |
|---|---|
| Ship, tiles, walls, doors, hull, components, storage, crew, effect tiles, energy | `docs/tiles.md`, sections 1 to 4 |
| Between two battles: scrap, storage, building, jump | `docs/tiles.md`, section 5, then `game/src/sim/run/` |
| Generated ships (enemies) | `docs/tiles.md`, section 6, then `game/src/sim/generator/` |
| Combat: weapons, shields, damage, fire, air, jump, hacking, sensors | `docs/weapons.md`, then `game/src/sim/live/` and `game/src/sim/battle/` |
| An image: style, colors, tiers, signs, moving parts | `docs/tiles.md`, section 7, then `art/README.md` and `art/kit/` |
| Shapes of the components | `art/build.py` (`check_composition`, `check_fairness`) |
| Building rules in the code | `game/src/sim/ship/rules.ts` |
| Save file, image catalog | `game/src/sim/ship/ship.ts` and `save.ts`, `game/src/sim/objects/catalog.ts` |

## Art rules

- Images are drawn as code by Claude, with `art/kit/`. No image generator.
- **To change or add an object, use the `redraw` skill.** The prompt at the top of the object's file is the reference: update it first, then the drawing.
- Always look at the result before saying it is done.
- Do not edit `game/public/objects/` by hand: change `art/objects/`, build, look, then publish. These files are in git, so that nobody needs Python to work on the game: commit them with the drawing that changed.

```powershell
.\start.bat            # runs the game, in full screen
python art/build.py    # only after a change in art/: makes the images again in art/output/ (or art\generate.bat)
python art/publish.py  # sends them to the game (or art\publish.bat)
```
