"""A radar antenna seen from above. A large round dish made of steel ribs and rings, with a small violet
receiver held over its center by three struts. It sits on a motor block at the bottom, with a
copper coil and a gear that makes it turn."""
from kit.shapes import *

TILES = (1, 1)


def draw():
    s = gear(24, 80, 13, 8) + rect(30, 72, 40, 21, 5, M1, OUT) + coil(50, 83, 26, 14, 5, 90) + lamp(76, 84, 5, FAMILY["nerve"][2])
    s += circle(48, 42, 39, M2, OUT) + circle(48, 42, 33, M3, 0)
    for _, _, a in around(0, 0, 1, 12):
        s += group(path("M0 -8V-37", w=1.4, stroke=M1), 48, 42, a)
    s += circle(48, 42, 26, "none", 1.6, M1) + circle(48, 42, 16, M2, 1.6, M1)
    s += circle(48, 42, 37, "none", 2.2, M4)
    for _, _, a in around(0, 0, 1, 3, 60):
        s += group(path("M0 0V-35", w=5.2) + path("M0 0V-35", w=2.4, stroke=K2) + bolt(0, -35, 2.6), 48, 42, a)
    return s + bottled_star(48, 42, 8.5, "nerve", 3)
