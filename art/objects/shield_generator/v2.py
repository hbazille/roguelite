"""A heavy shield dome. A big cyan glass dome in a bolted collar, with small Tesla towers around it in a
hexagon, each a flat coil topped by a cyan ball. Below on the left, a control post joined to the dome
by a thick pipe wound with a coil, with a hand wheel.
T1: Three towers only, a repair plate.
T2: Six towers, joined by pipes.
T3: Six larger towers with lightning, a gauge on the control post.
T4: Eight star balls on an orbit ring around a huge captured star, another star in the control post."""
from kit.shapes import *

SHAPE = ["XX", "XX", "X."]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["shield"]
    c, r = 112, 80
    towers = list(around(c, c, r, {1: 3, 2: 6, 3: 6, 4: 8}[tier]))
    p = lambda d, a: (c + d * sin(a * pi / 180), c - d * cos(a * pi / 180))
    # Control post.
    s = k.pipe("M48 304V176", 20) + k.coil(48, 236, 34, 44, 4)
    s += k.ring(48, 304, 44, 12, 3)
    s += k.bottled_star(48, 304, 28, "shield", 5) if tier == 4 else k.gauge(48, 304, 23, 40) if tier == 3 else k.valve(48, 304, 20)
    if tier == 4:
        s += circle(c, c, r, "none", 14) + circle(c, c, r, "none", 9.6, k.K2) + circle(c, c, r + 2, "none", 2, k.K3)
    elif tier > 1:
        s += "".join(k.pipe(f"M{n(a[0])} {n(a[1])}L{n(b[0])} {n(b[1])}", 11) for a, b in zip(towers, towers[1:] + towers[:1]))
    s += "".join(k.pipe(f"M{c} {c}L{n(x)} {n(y)}", 13) for x, y, _ in towers)
    s += k.ring(c, c, 53, 14, 3, 5) + k.bottled_star(c, c, 34 + tier * 1.5, "shield", 5)
    if tier < 4:
        s += path(polygon([q[:2] for q in around(c, c, 29 + tier * 2, 6)]), "none", 1.8, light)
    for i, (x, y, a) in enumerate(towers):
        if tier == 4:
            s += k.bottled_star(x, y, 18 if i % 2 == 0 else 13, "shield", 4)
            continue
        s += k.spiral(x, y, 26 + tier, 1 + tier, 11) + k.dome(x, y, 11, FAMILY["shield"])
        if tier == 3:
            s += zigzag([p(66, a + 24), p(59, a + 31), p(55, a + 22), p(46, a + 28)], light, 2.4)
    return s + (k.patch(74, 146, 28, 20, 45) if tier == 1 else "")
