"""A small square iron post with one big rivet, seen from above. It hides the corner where two edges without hull meet, next to the nozzles of an engine.
Centered on the corner of the tile.
T1: Dark steel.
T2: Silver.
T3: Gold.
T4: Amethyst lit by starlight, on an obsidian frame, with a white edge and a cyan stripe: plain obsidian could not be seen in space."""
from kit.shapes import *

PIXELS = (32, 32)


@hull_paint
def draw(tier):
    return hull_post(16, 16)
