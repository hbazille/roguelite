# Drawing workshop

Every image of the game is a drawing written as code by Claude. This folder is only needed to change or add one: the game has its own copy of the images, in `game/public/objects/`, and never uses Python.

It needs Python with Pillow (`python -m pip install pillow`), and Edge or Chrome.

## Change an object

1. Start the game (`start.bat`), then open **Development**, **Assets**. Pick a component on the left, then click an object. The arrow keys change tier and version. On the right: its state (off, running, in action), its charges or stored items, and its separate parts. Point at a part to see where it goes.
2. Click **Copy prompt**, paste it into Claude Code, and write what you want to change.

You can also type it directly:

```text
/redraw power_reactor/v2 bigger cooling tanks, fewer bolts
/redraw nerve_sensors a new geometry, two small dishes
```

Claude changes the drawing, builds the images again, sends them to the game and shows the result. The prompt of each object, which describes the finished drawing, is at the top of its file. Reload the page of the game to see the new images, then commit them with the drawing.

## Make the images, then send them to the game

Two steps, so that you can look at the images before the game changes. Double-click the file, or run the command:

| Step | File | Command | What it does |
|---|---|---|---|
| 1 | `generate.bat` | `python art/build.py` | Makes every image again in `art/output/`, in about 15 seconds. The game does not change |
| 2 | `publish.bat` | `python art/publish.py` | Copies what changed to `game/public/objects/`, removes what no longer exists, and lists it |

`art/output/` is not in git; `game/public/objects/` is.

## Folders

| Path | Content |
|---|---|
| `objects/` | One folder per component, one file per machine, named after its first version (`weapon_laser/v2.py`), and `shared/` for the plain hull, walls, doors, shots, crew, pointers... In each file: its **prompt** at the top (general, then one line per tier), the shapes of all its versions (`SHAPES`: one line per version, one shape per tier, rows separated by `/`), then the drawing of its four tiers |
| `kit/` | `shapes.py`: shared parts (tanks, pipes, coils...), colors, and the metals of each tier. `motion.py`: how each kind of separate part moves, and the triggers. `crew.py`: the person that every `crew_` image shows. `cursor.py`: the arrow of every `cursor_` image |
| `build.py` | Checks the shapes, then makes the images and the catalog |
| `publish.py` | Sends them to the game. Refuses a build with missing images |
| `output/` | Result of the last build. Do not edit it |

In `output/`, and once sent in `game/public/objects/`:

| File | Content |
|---|---|
| `<component>_v<version>_t<tier>.png` | Image of the object without its separate parts, transparent, from T1 to T4 (legendary) |
| Same name, then `_charge`, `_flame`... `.png` | A part that fills, empties or moves, drawn by the game on top of the object |
| `part_<kind>_t<tier>.png` | The same, shared by several objects |
| `fire`, `breached`, `ionized` | To lay over a tile, with or without a machine |
| `catalog.json` | One line per object: the tiles it takes, its separate parts with their places, when they are visible and how they move, its levels, and its seat |
| `prompts.json` | The prompt of each drawing, shown by the Assets module |

## Properties

The tiles come from `SHAPES`, in the file of the drawing, where `O` is a tile in empty space, `.` a free tile, and any other letter a tile in the ship with the part drawn on it. `objects/<component>/properties.json` gives the `name`, and the `trigger`: what the machine does at one moment (`shoot`, `scan`...), or `powered` when it only runs. `kit/motion.py` says which parts move as long as it is running, and which ones only during this action.

`"unused": true` keeps the drawings of a component in `objects/` but out of the build, so out of the game. Batteries (`power_battery`) are in this case: the game no longer has them.

The rules of a component (effect, and later price, energy...) are not here but in `game/src/data/components.json`.

A component is drawn 16 px inside the top-left tile of its shape. The game places everything else: see `game/src/sim/ship/hull.ts` and `game/src/view/ship/shipView.ts`.

The style is described in [docs/tiles.md](../docs/tiles.md), section 7.
