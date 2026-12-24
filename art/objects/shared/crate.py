"""A small cargo crate seen from above, that stands for any item kept in a storage slot, missiles and drones included: a square wooden box with three planks, dark
metal corners, and a violet strap with a white star in the middle. It is the same in every tier, so that it stands out on every storage."""
from kit.shapes import *

PIXELS = (32, 32)
TIERS = (1,)


def draw(tier):
    dark, base, light = FAMILY["nerve"]
    s = rect(2, 2, 28, 28, 4, "#D98F55", OUT * .75) + rect(4, 4, 24, 3, 1.5, "#FFC68A", 0) + path("M3 11.500H29M3 20.500H29", w=1.5)
    s += rect(11, 2, 10, 28, 1, base, 1.5) + rect(12.6, 4, 2, 24, 1, light, 0)
    s += "".join(rect(x, y, 7, 7, 2, "#5A6579", 1.4) for x in (2, 23) for y in (2, 23))
    return s + circle(16, 16, 6.2, dark, 1.5) + star(16, 16, 5.4)
