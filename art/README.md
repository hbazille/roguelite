# Images

Every image of the game is a drawing written as code by Claude. Nothing to install apart from Python with Pillow (`python -m pip install pillow`), and Edge or Chrome.

## Change an object

1. Open [`catalogue.html`](catalogue.html) in a browser: it shows every object with its prompt.
2. Click **Copy the redraw prompt**, paste it into Claude Code, and write what you want to change.

You can also type it directly:

```text
/redraw power_reactor bigger cooling tanks, fewer bolts
/redraw storage_barrel a new 1x1 storage, a wooden barrel with 3 slots
```

Claude changes the drawing, makes the three tiers again and shows the result.

## Make everything again

```powershell
python art/build.py
```

It takes about 2 seconds.

## Folders

| Path | Content |
|---|---|
| `objects/` | One file per object: its **prompt** at the top, its size, then its drawing |
| `kit/` | Shared parts (tanks, pipes, coils...), colors, and `tiers.py`, which makes T1, T2 and T3 |
| `game/` | **The images to use in the game**: transparent PNG, `<object>_t<tier>.png` |
| `catalogue.html` | Every object and its prompt |
| `ship.png` | Test ship |

`game/`, `catalogue.html` and `ship.png` are generated: do not edit them.

In the game, a component is drawn 16 px inside its top-left tile. A wall or door is centered on the side of a tile. The files of storages give the position of their slots (`SLOTS`), and the drone bay gives its landing pads (`PADS`).

The style is described in [docs/tiles.md](../docs/tiles.md), section 5.
