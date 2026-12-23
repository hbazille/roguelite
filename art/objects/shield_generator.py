"""A shield projector filling a square of nine tiles. A big cyan glass dome in a bolted collar, in the
center. Tesla towers stand around it, each a thick flat copper coil topped by a cyan ball. Steel
arms wound with copper link the dome to the towers, and the floor stays visible between them.
T1: Three towers only, bare arms, one loose cable.
T2: Six towers in a hexagon, joined by pipes.
T3: Six large golden towers, a double ring of pipes, lightning between the dome and the towers.
T4: Eight star balls float on a golden orbit ring around a huge captured star; curved night metal arms."""
from kit.shapes import *

SHAPE = ["XXX", "XXX", "XXX"]


def draw(tier):
    k = Kit(tier)
    dark, base, light = FAMILY["shield"]
    c, count, r = 176, {1: 3, 2: 6, 3: 6, 4: 8}[tier], 134
    towers = list(around(c, c, r, count))
    p = lambda d, a: (c + d * sin(a * pi / 180), c - d * cos(a * pi / 180))
    s = ""
    if tier == 4:
        s += circle(c, c, r, "none", 17) + circle(c, c, r, "none", 12.5, k.K2) + circle(c, c, r + 2.5, "none", 2.6, k.K3)
        s += circle(c, c, r - 26, "none", 1.6, base, 'stroke-dasharray="3 9"')
        for i in range(4):
            arm = "M0 -60C26 -78 26 -108 0 -132"
            s += group(path(arm, w=20) + path(arm, w=15, stroke=k.M2) + path(arm, w=3, stroke=k.M3) + star(15, -84, 6) + star(17, -108, 5), c, c, i * 90)
    elif tier > 1:
        for (x, y, a), (x2, y2, _) in zip(towers, towers[1:] + towers[:1]):
            d = f"M{n(x)} {n(y)}L{n(x2)} {n(y2)}"
            s += k.pipe(d, 14)
            if tier == 3:
                (x3, y3), (x4, y4) = p(104, a), p(104, a + 60)
                s += k.pipe(f"M{n(x3)} {n(y3)}L{n(x4)} {n(y4)}", 9, (k.K2, k.K2, k.K3))
            s += group(rect(-10, -13, 20, 26, 4, base, IN) + k.bolt(0, 0, 4), (x + x2) / 2, (y + y2) / 2, a + 30)
    else:
        s += cable("M176 60Q290 60 268 176T292 243", LEATHER, 5)
    if tier < 4:
        for x, y, a in towers:
            s += k.pipe(f"M{c} {c}L{n(x)} {n(y)}", 13 + tier * 2)
            if tier > 1:
                s += group(k.coil(0, -86, 20 + tier * 2, 34, 3), c, c, a)
    s += k.ring(c, c, 70, 16, 4, 8)
    s += k.bottled_star(c, c, {1: 40, 2: 46, 3: 49, 4: 52}[tier], "shield", 6)
    if tier < 4:
        s += path(polygon([(x, y) for x, y, _ in around(c, c, 36 + tier * 3, 6)]), "none", 1.8, light)
    for i, (x, y, a) in enumerate(towers):
        if tier == 4:
            s += k.bottled_star(x, y, 24 if i % 2 == 0 else 17, "shield", 5)
            continue
        size = {1: 36, 2: 34, 3: 39}[tier]
        s += k.spiral(x, y, size, 2 + tier, 14) + k.dome(x, y, 15, FAMILY["shield"])
        if tier > 1:
            s += zigzag([p(100, a + 9), p(90, a + 14), p(84, a + 7), p(72, a + 11)], light, 1.4 + tier * .6)
    if tier == 1:
        s += k.patch(222, 218, 30, 22, -45)
    return s
