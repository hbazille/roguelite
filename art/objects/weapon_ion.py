"""A Tesla cannon on a round swivel mount. Short fat barrel wound with copper coil, pointing up,
ending in two ball electrodes with an electric arc between them. Glowing cyan bulb at the back,
one small red gas tank on each side."""
from kit.shapes import *

TILES = (1, 1)


def draw():
    dark, base, light = FAMILY["shield"]
    s = tank(13, 60, 17, 44, FAMILY["weapon"]) + tank(83, 60, 17, 44, FAMILY["weapon"])
    s += cable("M13 38Q16 28 32 34") + cable("M83 38Q80 28 64 34")
    s += circle(48, 62, 31, M1, OUT) + circle(48, 62, 27, M2, 1.3, M3)
    s += bolts([(x, y) for x, y, _ in around(48, 62, 27, 8, 22.5)], 2.6)
    s += rect(37, 16, 22, 42, 4, M2, OUT) + coil(48, 37, 24, 32, 4)
    # Muzzle: two electrodes and their arc.
    for x in (35, 61):
        s += path(f"M48 22L{x} 11", w=8) + path(f"M48 22L{x} 11", w=4.8, stroke=M2) + dome(x, 9, 6, TRIM)
    s += zigzag([(41, 8), (45, 3.5), (48, 11), (51, 4), (55, 8)], light, 2.2)
    return s + bottled_star(48, 68, 14, "shield", 4)
