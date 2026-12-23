# Images

Every image of the game is a drawing written as code by Claude. Nothing to install apart from Python with Pillow (`python -m pip install pillow`), and Edge or Chrome.

## Change an object

1. Open [`index.html`](index.html) in a browser. Search or pick a component on the left, click an image to see it in place with its properties and its prompt. The arrow keys change tier and object.
2. Click **Copy the redraw prompt**, paste it into Claude Code, and write what you want to change.

You can also type it directly:

```text
/redraw power_reactor/v2_tokamak bigger cooling tanks, fewer bolts
/redraw power_battery a new geometry, a big flywheel
```

Claude changes the drawing, builds the four tiers again and shows the result.

## Make everything again

```powershell
python art/build.py
```

It takes a few seconds and writes the images and JSON in `output/`, and `index.html`.

## Folders

| Path | Content |
|---|---|
| `objects/` | One folder per component, one file per geometry (`weapon_laser/v2_lance.py`), and `shared/` for walls, doors, shots... In each file: its **prompt** at the top (general, then one line per tier), its shape in tiles, then the drawing of its four tiers |
| `kit/` | Shared parts (tanks, pipes, coils...), colors, and the metals of each tier |
| `output/` | Generated images and their JSON, in one flat folder. Do not edit it |
| `index.html` | Generated page to browse everything. Do not edit it: its template is `kit/page.html` |

In `output/`:

| File | Content |
|---|---|
| `<component>_<geometry>_t<tier>.png` | Image for the game, transparent, from T1 to T4 (legendary) |
| Same name, `.json` | Properties of this image: placement, price, energy, effects, slots |
| `ship.png` | Test ship |

## Change a property

Price, energy and effects are in `objects/<component>/properties.json`. A single value applies to every tier; a list of 4 values gives one value per tier. Any new field is copied as it is into the generated files. The placement comes from `SHAPE`, in the file of the drawing: `X` is a tile in the ship, `O` a tile in empty space, `.` a free tile.

In the game, a component is drawn 16 px inside the top-left tile of its square. A wall or door is centered on the side of a tile. The JSON gives the center of storage slots (`slots`) and landing pads (`pads`), in pixels of the image.

The style is described in [docs/tiles.md](../docs/tiles.md), section 5.
