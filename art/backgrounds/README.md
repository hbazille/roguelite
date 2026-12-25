# Space backgrounds

Backgrounds of the game, one kind per zone, made with a local image generator (ComfyUI, Flux.2 Klein 4B base). Trial: the game does not show them yet.

| File | Content |
|---|---|
| `prompts/<zone>.txt` | What is seen in a zone. A new file is a new zone |
| `prompts/style.txt` | Style shared by every zone |
| `prompts/negative.txt` | What must not appear |
| `workflow.json` | ComfyUI workflow, API format |
| `generate.py`, `generate.bat` | Make the images |
| `publish.py`, `publish.bat` | Send the images to the game |
| `output/` | Images made, not in git |

Start ComfyUI, then:

```powershell
art\backgrounds\generate.bat                                  # 20 minutes, all zones
art\backgrounds\generate.bat black_hole gas_giant --count 4   # some zones only
art\backgrounds\generate.bat --size 1280x720                  # quick drafts
```

About 2 min 30 for a 2560x1440 image on an RTX 5070 Ti laptop.

## Sending to the game

Delete from `output/` the images that you do not keep, then:

```powershell
art\backgrounds\publish.bat
```

They go to `game/public/backgrounds/<zone>/` as WebP, listed in `backgrounds.json`. These files are in git: do not edit them by hand. A zone with no image in `output/` stays as it is in the game, unless its prompt is deleted.

## Readability

The ship must stay the most visible thing on screen:

- Dark sky, low contrast. The feature of a zone sits in a corner or along the edges, the middle stays open.
- No cyan (shields), no ships, nothing that looks like a part of the game.
- Judge an image behind a screenshot of a battle before keeping it.
