---
name: redraw
description: Redraw an existing game object, or create a new one, from a description. Use when the user wants to change, regenerate or add an image of the game (weapon, reactor, storage, door, shot...).
---

# Redraw a game object

Request: $ARGUMENTS

The first word is usually the object name, `<component>/v<number>`. A file of `art/objects/<component>/` draws one machine in several versions: find the one whose `SHAPES` holds this number. Changing its drawing changes all its versions. With only a component name, change every geometry of the folder. The rest says what to change. If the object does not exist, create it, using a file of the same folder as a model. A new version is a line in `SHAPES`; a new machine is a new file. It needs the next free number, and **at each tier, the same number of tiles, slots and charges as the others of its folder**, with a T4 shape they do not have (`build.py` checks it).

1. Read the file of the machine, `art/kit/shapes.py`, and section 7 of `docs/tiles.md`: the style, silhouettes, signs, tiers and moving parts. Every rule there applies; this file only says how to use the kit.
2. **Update the prompt first**: the text at the top of the file describes the finished object, in plain words, part by part. Keep it complete: it must be enough to redraw the object from nothing. A general description comes first, then one line per tier (`T1:` to `T4:`) saying what is special in it.
3. Change `draw(tier, shape)` to match the prompt.
   - Build a real machine from nameable parts, using the kit. Add a part to the kit if several objects can use it.
   - `Kit(tier, family)` gives the materials: `M1` to `M4` for the body, painted in the color of the family, `K1` to `K3` for trims in the metal of the tier, `M0` for dark recesses, `C1` to `C3` for coils, `wood`, `paint(family)`. Do not write metal colors by hand.
   - `SHAPES` gives, for each version, one shape per tier as text, rows separated by `/`, 3x3 at most (4 wide for engines), **with at least one more tile at each tier**: `O` in empty space, `.` free, any other letter in the ship. The letter says which part stands on the tile, and a comment above `SHAPES` lists them. Weapons have one `O`, their tip; engines have one nozzle per `O`, at the back, 1 in T1 to 4 in T4. Free tiles stay transparent: the build prints a warning otherwise.
   - Place parts from the letters, never by hand: `spots(shape, "D")` gives the tile centers, `middle` the center of one big part on several tiles, `runs` the long parts on tiles in a line, `joints` the sides between two tiles, `between(shape, "T", "B")` the side between two parts, `heart` the middle of the machine. The drawing must work with every shape of the file, so never write a fixed place. Storages also have `ITEM`, the image of what they hold, and `SLOTS`, the places on one tile. Shared elements use `PIXELS` instead.
   - The front of the ship is at the top.
   - It must look like a part of a combat spaceship. Start from `chassis(shape)`, which also braces the sides between tiles, then add one big part that says what the machine does. The kit has `tesla`, `gun`, `blades`, `launcher`, `hub`, `hull` and `exhaust` for that, and `drum`, `cell`, `bay`, `fins`, `grille`, `hazard`, `claws`, `fan`, `hangar`, `radiator`, `turbine`, `cog`, `spring`, `dish`, `bed`, `monitor`, `plants`, `bottles`, `hose` and `sprinkler` for the rest. The storage, walls and doors use `Kit(tier)`, without family: their body is in bare metal, and the storage has a violet edge. With `"nerve"`, the body is also in the metal of the tier and the edge is violet.
   - **Draw the object empty and still.** What fills, empties or moves is a separate image: add `separate(kind, x, y, w, h, svg)` to the drawing, or a kit part that does it (`turbine`, `pump`, `ram`, `cog`, `radar`, `dish`, `reels`, `monitor`, `plants`, `sprinkler`, `joystick`, `ramp`, `cell`, `exhaust`, `tesla`, and `bottled_star` with a `kind`). It works inside `group()`. Never drop what it returns, and call it once per place. The kinds, when they are visible and how they move are in `kit/motion.py`: use one of them, or add a line. Each kind follows one condition: `powered` (as long as the machine is running: pumps, rams, fans) or `action`, the `trigger` of the component in its `properties.json` (shoot, scan...: recoil, sparks, flames). Use `frames=[...]` only when the shape changes; otherwise the game turns, fades or stretches one image.
   - Parts are drawn above the whole object. Something that must stay above a part (sign, collar, repair plate) goes through `cover(x, y, w, h, svg)`, after it.
   - Charges are drawn with `charge` or `emitter`. Name the separate parts in the prompt.
   - Every component except the bridge carries its round sign, one per machine: `k.sign(name, x, y, r)`, names in `SIGNS` (`k.label` for storages). The build checks it. Keep it large (r 20 to 28), away from separate parts and repair plates.
   - Stay inside the image size, ink outline included.
4. Run `python art/build.py`: it writes in `art/output/`, not yet in the game.
5. Look at the images in `art/output/` in all four tiers, enlarged. When they are right, run `python art/publish.py` to send them to the game. The main image has no separate part, so look at the object put together too, off, running and in action: in `game/`, the module `#/dev/assets/<component>_v<number>_t<tier>` shows it (`npm run dev`, or a screenshot with Playwright). Look at the test ship on the title screen as well. Fix what is unclear, cut or hard to recognize, then build and publish again. Finish with `npm run check` in `game/`.
6. Only change the requested object. If a kit change affects others, check them too.
7. A new component needs a `properties.json` in its folder, with its `name` and its `trigger` (`powered` if it only runs). If it acts on the tiles around it, add its `effect` (`does`, and `range` for each tier) in `game/src/data/components.json`.
8. If a component is added, or what it does changed, update `docs/tiles.md`.

Finish with one or two sentences on what changed.
