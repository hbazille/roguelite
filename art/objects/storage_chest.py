"""A small wooden sea chest, open, seen from above. Blue painted planks, copper corners, the hinge and
the edge of the lid visible at the top. Inside: 4 square storage slots, 2 by 2."""
from kit.shapes import *

TILES = (1, 1)
SLOTS = [(28, 36, 0), (68, 36, 0), (28, 75, 0), (68, 75, 0)]


def draw():
    dark, base, light = FAMILY["storage"]
    s = rect(5, 2, 86, 14, 5, base, OUT) + path("M10 5.500H86", w=2, stroke=light)
    s += rect(2.5, 12, 91, 81.5, 6, dark, OUT) + rect(6, 15.5, 84, 74.5, 3, base, 0) + path("M48 14V92", w=IN)
    s += "".join(slot(*p) for p in SLOTS)
    for x in (24, 72):
        s += rect(x - 7, 6, 14, 11, 3, K2, IN)
    for px, py, t in ((1, 10.5, 0), (95, 10.5, 90), (95, 95, 180), (1, 95, 270)):
        s += group(path("M2 2H17L2 17Z", K2, IN), px, py, t)
    return s + rect(40, 85, 16, 9, 3, K2, IN)
