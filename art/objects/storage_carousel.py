"""A large round rotating store, like a revolver drum seen from above. Steel rim with a toothed edge, blue
painted turntable, copper crank in the center. 15 square storage slots: 10 in the outer ring, 5 in
the inner ring, all turned toward the center."""
from kit.shapes import *

TILES = (2, 2)
SLOTS = [*around(112, 112, 79, 10), *around(112, 112, 36.5, 5, 36)]


def draw():
    dark, base, light = FAMILY["storage"]
    s = "".join(group(rect(-7, -109, 14, 14, 3, K2, IN), 112, 112, a) for _, _, a in around(0, 0, 1, 20, 9))
    s += circle(112, 112, 104, M1, OUT) + circle(112, 112, 100, "none", 2, M3)
    s += circle(112, 112, 97.5, dark, IN) + circle(112, 112, 95, base, 0) + circle(112, 112, 57.5, "none", 5.5) + circle(112, 112, 57.5, "none", 2.6, M2)
    s += "".join(slot(*p) for p in SLOTS)
    s += dome(112, 112, 15, TRIM) + path("M112 112L122 104", w=8) + path("M112 112L122 104", w=4.8, stroke=M3) + circle(123, 103, 5, "#D8343A", IN)
    return s
