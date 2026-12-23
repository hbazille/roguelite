"""A burst of cyan electricity with lightning around it, white in the center.
T1: A small burst with three short lightning bolts.
T2: A larger burst with five bolts.
T3: A full-size burst with seven thick bolts.
T4: A large white star with eight bolts and a ring of small violet stars."""
from kit.shapes import *

PIXELS = (96, 96)


def draw(tier):
    dark, base, light = FAMILY["shield"]
    size, bolts = {1: (.68, 3), 2: (.84, 5), 3: (1, 7), 4: (1, 8)}[tier]
    s = ""
    for x, y, a in around(48, 48, 1, bolts, 15):
        p = lambda d, e: (48 + size * d * sin((a + e) * pi / 180), 48 - size * d * cos((a + e) * pi / 180))
        s += zigzag([p(18, 0), p(26, 14), p(31, -8), p(43, 5)], light, 2 + tier * .4)
    s += burst(48, 48, 31 * size, 17 * size, 8, base, OUT) + burst(48, 48, 22 * size, 13 * size, 8, light, 0, 22)
    if tier == 4:
        return s + big_star(48, 48, 28) + "".join(star(x, y, 6, "#D2B8FF") for x, y, _ in around(48, 48, 39, 8, 40))
    return s + star(48, 48, 19 * size)
