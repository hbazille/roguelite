# Images

Every image of the game is a drawing written as code by Claude. Nothing to install apart from Python with Pillow (`python -m pip install pillow`), and Edge or Chrome.

## Change an object

1. Open [`index.html`](index.html) in a browser. Pick a component on the left, then click an image to see it larger, with its prompt. Each object is shown on its tiles: white floor in the ship, night in space. The small squares give the same shape: dark in the ship, blue in space. The arrow keys change tier and geometry.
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

It takes a few seconds and writes the images and JSON in `output/`, and `index.html`. These files are not in git: run this command after cloning or pulling.

## Folders

| Path | Content |
|---|---|
| `objects/` | One folder per component, one file per geometry (`weapon_laser/v2.py`), and `shared/` for walls, doors, shots... In each file: its **prompt** at the top (general, then one line per tier), its shape in tiles, then the drawing of its four tiers |
| `kit/` | Shared parts (tanks, pipes, coils...), colors, and the metals of each tier |
| `output/` | Generated images and their JSON, in one flat folder. Do not edit it |
| `index.html` | Generated page to browse everything. Do not edit it: its template is `kit/page.html` |

In `output/`:

| File | Content |
|---|---|
| `<component>_<geometry>_t<tier>.png` | Image for the game, transparent, from T1 to T4 (legendary) |
| Same name, `.json` | What the object is and the tiles it takes |
| `ship.png` | Test ship |

## Properties

The JSON files stay minimal for now. The tiles come from `SHAPE`, in the file of the drawing: `X` is a tile in the ship, `O` a tile in empty space, `.` a free tile. The name comes from `objects/<component>/properties.json`; any field added there is copied into the JSON files of the component.

In the game, a component is drawn 16 px inside the top-left tile of its square. A wall or door is centered on the side of a tile.

The style is described in [docs/tiles.md](../docs/tiles.md), section 5.
