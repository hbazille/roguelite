"""A closed sliding door: two riveted panels locked together by a zigzag seam, between two solid posts with a green lamp each."""
from kit.shapes import *

PIXELS = (128, 32)


def draw():
    s = ""
    for x, inner in ((22, 60), (64, 68)):
        s += rect(x, 7, 42, 18, 2, M1, OUT) + rect(x + 4, 10.5, 34, 6, 2, M2, 0)
        s += bolt(x + 12, 17, 3) + bolt(x + 30, 17, 3)
    s += path("M64 7L59 12L69 16L59 20L64 25", w=6.4) + path("M64 7L59 12L69 16L59 20L64 25", w=3.2, stroke=K2)
    return s + door_frame()
