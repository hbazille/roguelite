"""A burst of cyan electricity with lightning in every direction."""
from kit.shapes import *

PIXELS = (96, 96)
TREATMENT = "size"


def draw():
    dark, base, light = FAMILY["shield"]
    s = ""
    for x, y, a in around(48, 48, 1, 6, 15):
        p = lambda d, e: (48 + d * sin((a + e) * pi / 180), 48 - d * cos((a + e) * pi / 180))
        s += zigzag([p(18, 0), p(26, 14), p(31, -8), p(44, 5)], light, 3)
    return s + burst(48, 48, 32, 17, 8, base, OUT) + burst(48, 48, 22, 13, 8, light, 0, 22) + star(48, 48, 19)
