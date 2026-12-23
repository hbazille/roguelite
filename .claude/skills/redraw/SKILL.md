---
name: redraw
description: Redraw an existing game object, or create a new one, from a description. Use when the user wants to change, regenerate or add an image of the game (weapon, reactor, storage, door, shot...).
---

# Redraw a game object

Request: $ARGUMENTS

The first word is usually the object name, `<component>/v<number>`: a folder and a file in `art/objects/`. With only a component name, change every geometry of the folder. The rest says what to change. If the object does not exist, create it, using a file of the same folder as a model. A new geometry needs a reason linked to what the machine does, the next number (`v4`), and **at each tier, the same number of tiles, slots and charges as the others of its folder**, with a T4 shape they do not have (`build.py` checks it).

1. Read `art/objects/<component>/<geometry>.py`, `art/kit/shapes.py`, and section 5 of `docs/tiles.md` (art direction).
2. **Update the prompt first**: the text at the top of the file describes the finished object, in plain words, part by part. Keep it complete: it must be enough to redraw the object from nothing. A general description comes first, then one line per tier (`T1:` to `T4:`) saying what is special in it.
3. Change `draw(tier)` to match the prompt.
   - Build a real machine from nameable parts, using the kit. Add a part to the kit if several objects can use it.
   - `Kit(tier, family)` gives the materials: `M1` to `M4` for the body, painted in the color of the family, `K1` to `K3` for trims in the metal of the tier, `M0` for dark recesses, `C1` to `C3` for coils, `wood`, `paint(family)`. Do not write metal colors by hand.
   - Each tier has its own parts, not only its own metal. T1: small, few parts, worn paint and a repair plate, but nothing missing nor closed. T2 and T3: a new part on each new tile (for a weapon: a larger gun, never more guns; for a drone bay: one door per drone; for an engine: one more nozzle). T4, legendary: a captured star at work, constellations.
   - `SHAPE` gives one shape per tier, 3x3 at most (4 wide for engines and reinforcements), **with at least one more tile in the ship at each tier**: `O` in empty space, `.` free, any other letter in the ship. The letter says which part stands on the tile, and a comment above `SHAPE` lists them. Weapons have one `O`, their tip; engines have one nozzle per `O`, at the back, 1 in T1 to 4 in T4. The `O` tiles of a reinforcement stay empty: they only force it to face space. Free tiles stay transparent: the build prints a warning otherwise.
   - Place parts from the letters, never by hand: `spots(shape, "D")` gives the tile centers, `middle` the center of one big part on several tiles, `runs` the long parts on tiles in a line, `joints` the sides between two tiles. Storages also have `ITEM`, the image of what they hold, and `SLOTS = places(SHAPE, offsets)`. Shared elements use `PIXELS` instead.
   - Seen from straight above, front of the ship at the top, light from above, transparent background. A casing is a machine housing, with bays, vents and bolts: never an empty colored plate.
   - It must look like a part of a combat spaceship. Machines are massive and fill their tiles, like in Galaxy Trucker: start from `chassis(shape)`, which also braces the sides between tiles, then add one big part that says what the machine does. Keep about 60% family paint, 25% tier metal, 15% glass and dark bays. Guns end in a point toward the top, launchers are plain rectangular tubes with a flat collar and no hole, engines end in nozzles toward the bottom; the kit has `tesla`, `gun`, `blades`, `launcher`, `hub`, `hull` and `exhaust` for that, and `drum`, `cell`, `bay`, `fins`, `grille`, `hazard`, `claws`, `fan`, `hangar`, `radiator`, `turbine`, `cog`, `spring`, `dish`, `bed`, `monitor`, `plants`, `bottles`, `hose` and `sprinkler` for the rest. Storages, reinforcements, walls and doors use `Kit(tier)`, without family: their body is in bare metal. With `"nerve"`, the body is also in the metal of the tier and the edge is violet.
   - **Draw the object empty and still.** What fills, empties or moves is a separate image: call `separate(kind, x, y, w, h, svg)`, or a kit part that does it (`cell`, `exhaust`, `tesla`, and `bottled_star` with a `kind`). The build writes the image and its place in the JSON. Nothing of the object may hide a part: parts are drawn above. Never call it inside `group()`, nor in a dict or list from which only one entry is used: every call counts. The build also makes the levels `n0`, `n1`..., from empty to full: one more charge each time, never a percentage or an intensity. The kinds in `LIGHTS` (`build.py`) are on as soon as there is one charge. Only the components in `FILLED` have levels: never weapons nor engines, which have no charge. Those in `SWITCHED` (reactors) have two images, off and on: everything made with `separate()` lights up together. A weapon must not even suggest one (no cell, lit glass, gauge, slot, ammunition or drone): use solid mechanisms (drum, turbine, radiator, gears, spring, `hub`, `crystal`). Life support is drawn running, with no separate part (`cell(..., full=True)`, `bottled_star` without `kind`). Name the separate parts in the prompt.
   - Batteries, reactors, shields, extinguishers, infirmaries, oxygen generators and lasers carry their round sign, one per machine: `k.sign(name, x, y, r)`, names in `SIGNS`. Keep it large (r 20 to 28), on a solid part, away from separate parts and repair plates.
   - Stay inside the image size, ink outline included.
4. Run `python art/build.py`.
5. Look at the images in `art/output/` in all four tiers, enlarged, at each level (`_n0`, `_n1`...), and at `art/output/ship.png`. Fix what is unclear, cut or hard to recognize, then build again.
6. Only change the requested object. If a kit change affects others, check them too.
7. A new component needs a `properties.json` in its folder, with its `name`, and an `effect` (`does`, and `range` for each tier) if it acts on the tiles around it.
8. If the shape, the number of slots or the list of objects changed, update `docs/tiles.md`.

Finish with one or two sentences on what changed.
