# Images

Every image of the game is a drawing written as code by Claude. Nothing to install apart from Python with Pillow (`python -m pip install pillow`), and Edge or Chrome.

## Change an object

1. Open [`index.html`](index.html) in a browser. Pick a component on the left, then click an image to see it larger, with its prompt. Each object is shown on its tiles: white floor in the ship, night in space. The small squares give the shape of each tier: white in the ship, black in space. The arrow keys change tier and geometry. Objects are shown empty. For those that fill (batteries, shields, storages), the **Charges** or **Items stored** buttons on the right show each level, one item at a time, and the same count is kept on every tier; reactors have **Off** and **On**. The separate parts (charge, stored missiles, flames...) are listed below.
2. Click **Copy prompt**, paste it into Claude Code, and write what you want to change.

You can also type it directly:

```text
/redraw power_reactor/v2 bigger cooling tanks, fewer bolts
/redraw power_battery a new geometry, a big flywheel
```

Claude changes the drawing, builds the four tiers again and shows the result.

## Make everything again

```powershell
python art/build.py
```

It takes about 20 seconds and writes the images and JSON in `output/`, and `index.html`. These files are not in git: run this command after cloning or pulling.

## Folders

| Path | Content |
|---|---|
| `objects/` | One folder per component, one file per machine, named after its first version (`weapon_laser/v2.py`), and `shared/` for the plain hull, walls, doors, shots... In each file: its **prompt** at the top (general, then one line per tier), the shapes of all its versions (`SHAPES`: one line per version, one shape per tier, rows separated by `/`), then the drawing of its four tiers |
| `kit/` | Shared parts (tanks, pipes, coils...), colors, and the metals of each tier |
| `output/` | Generated images and their JSON, in one flat folder. Do not edit it |
| `index.html` | Generated page to browse everything. Do not edit it: its template is `kit/page.html` |

In `output/`:

| File | Content |
|---|---|
| `<component>_v<version>_t<tier>.png` | Image for the game, transparent, from T1 to T4 (legendary) |
| Same name, then `_n0`, `_n1`, `_n2`... | Batteries, shields and storages: the object at each filling level, from empty (`n0`) to full |
| Same name, then `_off`, `_on` | Reactors |
| Same name, `.json` | What the object is, the tiles it takes, its separate parts with their places, and its levels |
| Same name, then `_charge`, `_flame`... `.png` | A part that fills, empties or moves, drawn by the game on top of the object |
| `ship.png` | Test ship |

## Properties

The JSON files stay minimal for now. The tiles come from `SHAPES`, in the file of the drawing, where `O` is a tile in empty space, `.` a free tile, and any other letter a tile in the ship with the part drawn on it. The name comes from `objects/<component>/properties.json`; any field added there is copied into the JSON files of the component. `effect` is special: `range` has one value per tier, a distance in tiles or `"ship"`, from which the build makes the effect tiles and a sentence in the description. The page does not draw them.

In the game, a component is drawn 16 px inside the top-left tile of its shape. A wall, a door or a piece of plain hull is centered on the side of a tile (turn the hull so that the top of its image faces space), and a hull corner on each corner where the outline turns (`draw_hull()` in `build.py` shows how).

The style is described in [docs/tiles.md](../docs/tiles.md), section 5.
