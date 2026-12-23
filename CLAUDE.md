# CLAUDE.md

Last Hope (working title): a 2D steampunk cartoon space roguelite where you build your ship tile by tile. Team: Felix and Hugo. The project is at the design and art stage; there is no game code yet, and the engine is not chosen.

## Where things are

| Path | Content |
|---|---|
| `docs/project.md` | Vision, story, scope, open questions |
| `docs/tiles.md` | Ship building, components, art direction, image sizes, JSON |
| `docs/weapons.md` | Combat rules |
| `art/README.md` | How images are made and changed |
| `art/objects/` | One file per object: its prompt, then its drawing |
| `art/kit/` | Shared parts, colors, metals of each tier |
| `art/game/` | Images for the game (generated) |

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
- Storage is generic: a slot holds any item. No storage dedicated to weapons.
- Components have a fixed shape cut out of a square of 3x3 tiles at most (cross, T, L, U...). The free tiles of the square stay usable.
- Damage is local: each tile has its own integrity, with no global hull.

## Art rules

- Style: "Bottled Starlight", steampunk and cartoon. See `docs/tiles.md`, section 5.
- Images are drawn as code by Claude, with `art/kit/`. No image generator.
- **To change or add an object, use the `redraw` skill.** The prompt at the top of the object's file is the reference: update it first, then the drawing.
- Draw real machines made of recognizable parts, never abstract symbols. Transparent background, no solid colored plate behind the object.
- Color gives the family; metal gives the tier: rusty iron (T1), steel (T2), gold (T3), night-blue metal with a captured star (T4, legendary).
- Each object file draws its own four tiers, with different parts and not only another metal. No central processing of tiers.
- Always look at the result before saying it is done.
- Do not edit `art/game/`, `art/catalogue.html` or `art/ship.png` by hand.

```powershell
python art/build.py    # makes every image, about 2 seconds
```
