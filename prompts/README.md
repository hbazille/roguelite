# Module prompts (v1, to be tested)

For FLUX.2 klein 4B. Design rules: [tiles.md](../tiles.md).

## Template

Only the `{...}` slots change. Everything else stays identical, word for word. The prompt only describes what we want, because naming unwanted things tends to make them appear.

```text
Pixel art game sprite of {SUBJECT}.
Camera: seen from directly above at a 90 degree angle, flat orthographic blueprint view, only the top surfaces are visible.
Composition: one single compact machine centered in a square image, filling 75 percent of the width, with an even empty margin around it.
Pixel style: large crisp square pixels, as if drawn on a 48 by 48 grid and enlarged, hard edges, flat color areas, three shades per material, one dark outline 1 pixel thick around the object.
Lighting: soft even light from straight above, the same brightness on all four sides.
Materials: {TIER}.
Colors: dark slate base #2B303A, outline #12141A, accent color {ACCENT} on about one fifth of the object.
Background: one perfectly flat solid {BACKGROUND} color.
```

## Tiers

| Tier | `{TIER}` |
|---|---|
| T1 | salvaged scrap metal, mismatched patched panels, light rust, large visible bolts |
| T2 | clean brushed steel, straight regular panels, neat rivets |
| T3 | pale ceramic plating, precise beveled edges, thin glowing seams |

## Backgrounds

Magenta `#FF00FF` everywhere, except `nerve` tiles (violet accent): green `#00FF00`.

## Prompt files

One file per tile type, in one folder per category, for example [weapon/weapon_laser.md](weapon/weapon_laser.md). Each file holds the T1, T2 and T3 prompts, ready to copy.

These files are generated. To change the style, edit the template or the tier table above, then run `python prompts/build_prompts.py`. Subjects and accent colors are in that script.

## Fixed settings

Keep the same for every tile: 768x768, same model file, same sampler and step count (template values), seed noted for each kept image.

## How to validate the style

1. Generate `reactor`, `laser`, `quarters` and `cargo` with the same seed.
2. Look at them side by side, reduced to 48x48: same viewpoint, same outline, same pixel size, same brightness.
3. If something drifts, change **only the template**, then regenerate all four.
4. When they match, freeze the template and keep the best image as the **style reference** for the following tiles (image edit workflow).
