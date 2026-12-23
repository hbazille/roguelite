"""A small square iron post with one big rivet, seen from above. It hides the corner where two edges without hull meet, next to the nozzles of an engine.
Centered on the corner of the tile."""
from kit.shapes import *

PIXELS = (32, 32)
TIERS = (1,)


def draw(tier):
    return hull_post(16, 16)
