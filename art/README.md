# Producing tile images

One script, `art.py`, drives ComfyUI and prepares the images for the game. Your part is choosing the best images.

```text
config/  -->  generate  -->  sheet  -->  pick  -->  export
 (text)      (ComfyUI)     (compare)   (choose)   (game files)
```

Run every command from the project root.

## Setup, once per computer

1. Install **Comfy Desktop**. In Templates, open "Flux.2 Klein 4B: Text to Image" and download the models it asks for. The script uses the **base** model, `flux-2-klein-base-4b.safetensors`.
2. Install **Python 3.11 or later**, then run `python -m pip install pillow`.
3. If the ComfyUI output folder is not `D:\COMFYUI\OUTPUT`, set the environment variable `COMFYUI_OUTPUT` to yours.
4. Check that ComfyUI is open at the address given in [config/style.toml](config/style.toml).

## Making a category, step by step

Example with weapons.

**1. Generate** 4 variants of each T1 weapon. ComfyUI must be open.

```powershell
python art/art.py generate --category weapon --variants 4
```

The command returns at once and ComfyUI works through the queue. Allow about 30 seconds per image on a laptop RTX 5070 Ti, so about 16 minutes here.

**2. Compare.** Once the queue is finished, build the contact sheets and open `art/sheets/weapon_t1.png`. The number under each image is its seed.

```powershell
python art/art.py sheet
```

**3. Pick** the best image of each tile, with its seed. Picking again replaces the previous choice.

```powershell
python art/art.py pick weapon_laser_t1 1002
```

**4. Export** the picked images: background removed, reduced to game size.

```powershell
python art/art.py export
```

**5. See what is left** to do:

```powershell
python art/art.py status
```

## Where to start

Validate the style before producing in volume.

1. Generate four very different tiles with the same seed:
   ```powershell
   python art/art.py generate power_reactor weapon_laser living_quarters storage_cargo
   ```
2. Compare them: same top-down view, same outline, same pixel size, same brightness.
3. If something drifts, change the template in `config/style.toml` and run the command again with `--force`.
4. Once they match, stop touching the template. Produce T1 one category at a time, and start T2 and T3 only when T1 is approved.

## What to edit

| I want to | Edit |
|---|---|
| Change the style of the whole game | `template` in [config/style.toml](config/style.toml) |
| Change the look of a tier | `[tiers]` in the same file |
| Change the size of the modules | `module_size` in the same file, then `export` |
| Change what one tile shows, or add a tile | [config/tiles.toml](config/tiles.toml) |
| Change the model or the number of steps | [config/workflow_api.json](config/workflow_api.json) |

After a text change, use `generate ... --force`: otherwise, images that already exist are skipped.

## Useful options of `generate`

| Option | Effect |
|---|---|
| `weapon_laser power_reactor` | Only these tiles |
| `--category weapon shield` | Whole categories |
| `--all` | Every tile |
| `--tier 1 2 3` | Tiers to generate (T1 by default) |
| `--variants 4` | Images per tile |
| `--seed 2000` | First seed, to get new variants |
| `--dry-run` | List without generating |

## Folders

| Folder | Content | Edit by hand? | In git |
|---|---|---|---|
| `config/` | Style, tiles, ComfyUI workflow | Yes | Yes |
| `selected/` | Picked images, full size | With `pick` | Yes |
| `modules/` | Game-ready images | No, made by `export` | Yes |
| `prompts/` | Prompts to paste into ComfyUI by hand | No, made by `prompts` | Yes |
| `sheets/` | Contact sheets | No, made by `sheet` | No |
| `D:\COMFYUI\OUTPUT\tiles` | All raw images | Delete freely | No |

The `prompts/` files are only for manual tests. `generate` does not read them. Refresh them with `python art/art.py prompts` after changing `config/`.

## Known limits

- **T2 and T3 do not keep the T1 silhouette yet.** They are generated from text alone. The fix is to start from the T1 image with the image edit workflow, which is not automated yet. The prompts to do it by hand are at the end of each file in `prompts/`.
- **Module size is not final.** It is 48 px, as in tiles.md. A test at 96 px kept much more detail.
- **T1 rust looks like the red of weapons.** To watch on the first weapon sheet.
- **Only modules are generated.** Floors, edges, connectors, doors, walls and icons need exact pixels and are drawn separately.
