"""A small four-propeller combat drone: red armored body, glowing red eye, short barrel pointing up. Propellers are light, to stand out against space."""
from kit.shapes import *

PIXELS = (64, 64)


def draw():
    dark, red, light = FAMILY["weapon"]
    s = path("M13 15L51 49M51 15L13 49", w=9.5) + path("M13 15L51 49M51 15L13 49", w=6, stroke=M2)
    # Four propellers, light so that they stand out against space.
    for x in (13, 51):
        for y in (15, 49):
            s += circle(x, y, 11, M3, OUT * .8) + circle(x, y, 8.2, "none", 1.2, M1)
            s += group(path("M-7 0H7", w=4.6) + path("M-7 0H7", w=2.2, stroke=K3), x, y, 35 if x == y - 2 else -35) + circle(x, y, 2.6, K2, 1.3)
    s += rect(27, 2.5, 10, 18, 2.5, M2, OUT * .8) + rect(25.5, 2.5, 13, 6, 2, K2, IN)
    s += path("M32 13L44 20V42L38 52H26L20 42V20Z", red, OUT) + path("M26 47H38", w=2, stroke=dark)
    return s + bottled_star(32, 31, 7.5, "weapon", 2.4)
