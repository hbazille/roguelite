"""A small square iron post with one big rivet, seen from above. It hides the corner where two edges without hull meet, next to the nozzles of an engine.
Centered on the corner of the tile."""
from kit.shapes import *

PIXELS = (32, 32)
TIERS = (1,)


def draw(tier):
    return rect(4.5, 4.5, 23, 23, 6, HULL[5], OUT * .85) + circle(16, 16, 5, HULL[6], IN)
