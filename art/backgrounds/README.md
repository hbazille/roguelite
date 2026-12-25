# Space backgrounds

Panoramas of the places that the ship visits, in flat design, made with a local image generator (ComfyUI, with Flux.2 Klein 4B base or Z-Image Turbo). Trial: the game does not show them yet.

| File | Content |
|---|---|
| `prompts/<zone>.txt` | What is seen in a zone. A new file is a new zone, named `s<sector>_<place>` |
| `prompts/style.txt` | Style shared by every zone |
| `prompts/negative.txt` | What must not appear |
| `workflow.json`, `workflow_z_image.json` | ComfyUI workflows (Klein, Z-Image), API format |
| `generate.py`, `generate.bat` | Make the images |
| `publish.py`, `publish.bat` | Send the images to the game |
| `output/` | Images made, not in git |

Start ComfyUI, then:

```powershell
art\backgrounds\generate.bat s2_ringed_planet --model z_image --size 1920x544 --count 4 --out output/z_image
art\backgrounds\generate.bat --size 1920x544 --count 5       # quick drafts, one per zone
art\backgrounds\generate.bat s2_ringed_planet --count 4      # one zone, full size (3840x1088)
```

## Sending to the game

Delete from `output/` the images that you do not keep, then:

```powershell
art\backgrounds\publish.bat
```

They go to `game/public/backgrounds/<zone>/` as WebP, listed in `backgrounds.json`. These files are in git: do not edit them by hand. A zone with no image in `output/` stays as it is in the game, unless its prompt is deleted.

## Charter (proposal)

- **Cut paper collage**, not realistic: solid colored sheets stacked in planes, without ink outline.
- **One sky color per sector**, warm and lively at the start, cold and empty at the center: stars become rare.
- **One subject per image**, toward an edge. The middle stays calm: it is the place of the ships.
- **No cyan, bright red, green or gold**: they have a meaning in the game.
- Judge an image behind a screenshot of a battle before keeping it.
