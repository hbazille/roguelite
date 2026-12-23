# CLAUDE.md

Last Hope (working title): a 2D steampunk cartoon space roguelite where you build your ship tile by tile. Team: Felix and Hugo. The project is at the design and art stage; there is no game code yet, and the engine is not chosen.

## Where things are

| Path | Content |
|---|---|
| `docs/project.md` | Vision, story, scope, open questions |
| `docs/tiles.md` | Ship building, components, art direction, image sizes, JSON |
| `docs/weapons.md` | Combat rules |
| `art/README.md` | How images are made and changed |
| `art/objects/` | One folder per component, one file per geometry: its prompt, then its drawing. `shared/` holds walls, doors, shots... |
| `art/kit/` | Shared parts, colors, metals of each tier |
| `art/objects/<component>/properties.json` | Name of a component; any field added here goes into its JSON files (prices and effects later) |
| `art/output/` | Generated images, one JSON per image, `ship.png` |
| `art/index.html` | Generated page to browse everything |

Read the relevant document before working on its subject.

## Working rules

- Talk to the user in French. Write project files in English.
- Keep it simple: small team, small budget. No multiplayer, no 3D, no pure sandbox.
- Keep documents short. When a rule changes, update every document that mentions it, and remove the old version.
- In the docs, mark anything the team has not decided with **(proposal)**. Put unanswered points under "Open questions".
- Game data must be easy to extend: adding a property should not require a rewrite.
- Commit only when asked.

## Game rules not to break

- All tiles are identical and white. Corridors and living spaces are plain tiles, with no dedicated image.
- No matching puzzle between pieces. Only space and money limit construction.
- Shop offers change at each jump. Nothing can be reserved.
- Ordinary storage is generic: a slot holds any item. Only missiles and drones also have their own storage.
- Each component exists in several geometries (`v1`, `v2`...), **all with the same number of tiles**, for fairness; only the shape differs. Each geometry has a fixed shape cut out of a square of 3x3 tiles at most (cross, T, L, U...). The free tiles of the square stay usable.
- Weapons and engines have one tile inside the ship (the mount), the others in empty space. A reinforcement is drawn in its ship tile only; its `O` tile stays empty and forces it to face space. In `SHAPE`, `X` is a tile in the ship, `O` a tile in space, `.` a free tile.
- Damage is local: each tile has its own integrity, with no global hull.

## Art rules

- Style: "Bottled Starlight", steampunk and cartoon. See `docs/tiles.md`, section 5.
- Images are drawn as code by Claude, with `art/kit/`. No image generator.
- **To change or add an object, use the `redraw` skill.** The prompt at the top of the object's file is the reference: update it first, then the drawing.
- Draw real machines made of recognizable parts, never abstract symbols. Transparent background, no solid colored plate behind the object.
- Color gives the family; metal gives the tier: copper (T1), silver (T2), gold (T3), obsidian with a captured star (T4, legendary). The metal of a tier never appears in another one.
- A geometry must make sense for its machine, in a combat spaceship seen from above: a telescope is long, a dome is round.
- Guns and launchers end in a point toward the front, engines in a point toward the back (their mount can be wide). Weapons never look like storage.
- Each object file draws its own four tiers, with different parts and not only another metal. No central processing of tiers.
- Always look at the result before saying it is done.
- Do not edit `art/output/` or `art/index.html` by hand: change `art/objects/` and build again. They are generated and ignored by git: never commit images.

```powershell
python art/build.py    # makes every image and JSON, a few seconds
```
