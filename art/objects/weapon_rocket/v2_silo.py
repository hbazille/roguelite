"""A round rocket silo with its loader, seen from above, like the cylinder of a giant revolver.
A thick bolted plate with round launch holes; in each hole, the red nose of a rocket seen from
above with its four fins. In the center, a hub with a red glass. Below on the left, a loading cradle on
rails holds a spare rocket, ready to go in.
T1: Six holes but only three rockets, the other holes are empty.
T2: Six rockets.
T3: Eight rockets, warning lamps on the rim.
T4: Four very large rockets with a star on the nose, constellations between them."""
from kit.shapes import *

SHAPE = ["XX", "XX", "X."]


def draw(tier):
    k = Kit(tier)
    dark, red, light = k.paint("weapon")
    c = 112
    # Loader.
    s = k.beam(16, 170, 11, 172) + k.beam(69, 170, 11, 172) + "".join(rect(6, y, 84, 11, 4, k.K2, IN) for y in (268, 328))
    s += k.rocket(48, 294, 92, {1: 24, 2: 28, 3: 32, 4: 40}[tier]) + rect(14, 298, 68, 10, 4, k.K2, IN) + k.bolts([(20, 303), (76, 303)], 2.8)
    s += "".join(group(rect(-13, -110, 26, 18, 4, k.K2, IN), c, c, a) for a in (45, 135, 225, 315)) + k.ring(c, c, 105, 24, 3.4, 7)
    s += circle(c, c, 88, k.M2, IN)
    count, r, at = {1: (6, 23, 60), 2: (6, 25, 60), 3: (8, 21, 62), 4: (4, 32, 57)}[tier]
    for i, (x, y, a) in enumerate(around(c, c, at, count)):
        s += circle(x, y, r + 4, k.K2, OUT * .85) + circle(x, y, r, k.M0, IN)
        if tier == 1 and i % 2:
            s += path(f"M{n(x-r*.6)} {n(y)}A{n(r*.6)} {n(r*.6)} 0 0 1 {n(x)} {n(y-r*.6)}", w=2, stroke=k.M3)
            continue
        s += "".join(group(rect(-2.6, -r + 1, 5.2, r, 1, dark, 1.4), x, y, a + t) for t in (45, 135, 225, 315))
        s += circle(x, y, r * .7, CREAM if tier < 4 else k.M2, IN) + circle(x, y, r * .5, red, IN)
        s += big_star(x, y, r * .5) if tier == 4 else circle(x - r * .14, y - r * .14, r * .16, light, 0)
    s += k.bottled_star(c, c, {1: 16, 2: 16, 3: 20, 4: 14}[tier], "weapon", 5)
    if tier == 1:
        s += k.patch(184, 184, 34, 22, -45)
    if tier == 3:
        s += "".join(k.lamp(x, y, 4, YELLOW) for x, y, _ in around(c, c, 84, 8, 22.5))
    if tier == 4:
        for a in (0, 90, 180, 270):
            s += group(k.constellation([(38, -72), (50, -52), (68, -44)], 5), c, c, a)
    return s
