---
name: redraw
description: Redraw an existing game object, or create a new one, from a description. Use when the user wants to change, regenerate or add an image of the game (weapon, reactor, storage, door, shot...).
---

# Redraw a game object

Request: $ARGUMENTS

The first word is usually the object name, a file in `art/objects/`. The rest says what to change. If the object does not exist, create it, using a file of the same family as a model.

1. Read `art/objects/<name>.py`, `art/kit/shapes.py`, and section 5 of `docs/tiles.md` (art direction).
2. **Update the prompt first**: the text at the top of the file describes the finished object, in plain words, part by part. Keep it complete: it must be enough to redraw the object from nothing.
3. Change `draw()` to match the prompt.
   - Build a real machine from nameable parts, using the kit. Add a part to the kit if several objects can use it.
   - Use the neutral greys (`M0` to `M4`) for metal and `K1` to `K3` for copper. Never write a tier color: `tiers.py` does it.
   - Seen from straight above, front of the ship at the top, light from above, transparent background, no solid colored plate behind the object.
   - Stay inside the image size, ink outline included.
4. Run `python art/build.py`.
5. Look at the images in `art/game/` in all three tiers, enlarged, and at `art/ship.png`. Fix what is unclear, cut or hard to recognize, then build again.
6. Only change the requested object. If a kit change affects others, check them too.
7. If the size, the number of slots or the list of objects changed, update `docs/tiles.md`.

Finish with one or two sentences on what changed.
