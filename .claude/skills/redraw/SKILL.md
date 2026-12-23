---
name: redraw
description: Redraw an existing game object, or create a new one, from a description. Use when the user wants to change, regenerate or add an image of the game (weapon, reactor, storage, door, shot...).
---

# Redraw a game object

Request: $ARGUMENTS

The first word is usually the object name, `<component>/v<number>`: a folder and a file in `art/objects/`. With only a component name, change every geometry of the folder. The rest says what to change. If the object does not exist, create it, using a file of the same folder as a model. A new geometry needs a reason linked to what the machine does, the next number (`v4`), and **the same number of tiles as the others of its folder in a shape they do not have** (`build.py` checks it). With 3 tiles only two shapes exist: say so if a third is asked.

1. Read `art/objects/<component>/<geometry>.py`, `art/kit/shapes.py`, and section 5 of `docs/tiles.md` (art direction).
2. **Update the prompt first**: the text at the top of the file describes the finished object, in plain words, part by part. Keep it complete: it must be enough to redraw the object from nothing. A general description comes first, then one line per tier (`T1:` to `T4:`) saying what is special in it.
3. Change `draw(tier)` to match the prompt.
   - Build a real machine from nameable parts, using the kit. Add a part to the kit if several objects can use it.
   - `Kit(tier)` gives the materials: `M0` to `M4` for metal, `K1` to `K3` for trim, `C1` to `C3` for coils, `wood`, `paint(family)`. Do not write metal colors by hand.
   - Each tier has its own parts, not only its own metal. T1: few parts, broken or patched. T2: the complete machine. T3: more and larger parts. T4, legendary: a captured star at work, constellations.
   - `SHAPE` lists the tiles of a component, 3x3 at most: `X` in the ship, `O` in empty space, `.` free. Weapons and engines have one `X`, their mount, which must touch the ship. The `O` of a reinforcement stays empty: it only forces it to face space. All geometries of a component have as many `X` and as many `O`. `SHAPE` is the same in every tier, and its empty tiles stay transparent: the build prints a warning otherwise. Shared elements use `PIXELS` instead.
   - Seen from straight above, front of the ship at the top, light from above, transparent background, no solid colored plate behind the object.
   - It must look like a part of a combat spaceship. Guns and launchers end in a point toward the top, engines in a point toward the bottom; the kit has `barrel`, `cone_coil`, `hull`, `nozzle` and `nacelle` for that.
   - Stay inside the image size, ink outline included.
4. Run `python art/build.py`.
5. Look at the images in `art/output/` in all four tiers, enlarged, and at `art/output/ship.png`. Fix what is unclear, cut or hard to recognize, then build again.
6. Only change the requested object. If a kit change affects others, check them too.
7. A new component needs a `properties.json` in its folder, with its `name`.
8. If the shape, the number of slots or the list of objects changed, update `docs/tiles.md`.

Finish with one or two sentences on what changed.
